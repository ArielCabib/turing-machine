import { useState, useRef, useEffect, useLayoutEffect } from "react";
import {
  createRuntime,
  read,
  step,
  type TuringMachineSpec,
  type TMRuntime,
} from "./lib/tm";
import { getStoredMachine } from "./lib/tm-local-storage";
import TuringMachineSpecComponent, { type MachineMeta } from "./components/TuringMachineSpec";
import PromotionSection from "./components/PromotionSection";
import { StateName, StateSet, TopBar, type View } from "./components/Chrome";

const MIN_SPEED = 50;
const MAX_SPEED = 2000;

const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : String(error);

const isHalted = (rt: TMRuntime) =>
  rt.state === rt.spec.qAccept || rt.state === rt.spec.qReject;

type Tone = "neutral" | "accepted" | "rejected";
type Status = { text: string; tone: Tone };

const steps = (n: number) => `${n.toLocaleString()} ${n === 1 ? "step" : "steps"}`;

function haltStatus(rt: TMRuntime): Status {
  if (rt.state === rt.spec.qAccept)
    return { text: `Accepted: halted in ${rt.state} after ${steps(rt.steps)}.`, tone: "accepted" };
  if (rt.state === rt.spec.qReject)
    return { text: `Rejected: halted in ${rt.state} after ${steps(rt.steps)}.`, tone: "rejected" };
  return { text: `Halted in ${rt.state} after ${steps(rt.steps)}.`, tone: "neutral" };
}

const say = (text: string): Status => ({ text, tone: "neutral" });

// Sets as the textbook writes them: {q0, q1, …}.
const setOf = (s: Set<string>) => `{${Array.from(s).join(", ")}}`;

// Up to 10 random inputs of 1–10 symbols drawn from Σ.
function randomInputsFor(spec: TuringMachineSpec): string[] {
  const alphabet = Array.from(spec.Sigma).filter((s) => s.trim() !== "");
  if (alphabet.length === 0) return [];
  return Array.from({ length: 10 }, () => {
    const length = Math.floor(Math.random() * 10) + 1;
    let s = "";
    for (let j = 0; j < length; j++) {
      s += alphabet[Math.floor(Math.random() * alphabet.length)];
    }
    return s;
  });
}

export default function App() {
  const [currentView, setCurrentView] = useState<View>("builder");
  // The last built machine, so the Simulator tab works after a reload.
  const [stored] = useState(getStoredMachine);
  const [tmSpec, setTmSpec] = useState<TuringMachineSpec | null>(stored?.spec ?? null);
  const [machineMeta, setMachineMeta] = useState<Partial<MachineMeta> | null>(
    stored?.metadata ?? null
  );
  const [runtime, setRuntime] = useState<TMRuntime | null>(null);
  const [input, setInput] = useState("");
  const [inputError, setInputError] = useState("");
  const [status, setStatus] = useState<Status | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [randomInputs, setRandomInputs] = useState<string[]>([]);
  const [runSpeed, setRunSpeed] = useState(500); // Speed in milliseconds between steps
  const runSpeedRef = useRef(500);
  // The pending run step lives in a ref so Stop, Edit, a new input or
  // unmounting can always cancel it, whichever render scheduled it.
  const runTimerRef = useRef<number | null>(null);

  // Update ref when runSpeed changes
  runSpeedRef.current = runSpeed;

  const cancelRunTimer = () => {
    if (runTimerRef.current !== null) {
      clearTimeout(runTimerRef.current);
      runTimerRef.current = null;
    }
  };

  // Never leave a run ticking after the app unmounts.
  useEffect(() => cancelRunTimer, []);

  // Keep the read-head in view: when the head nears either edge of the
  // scrollable tape, recentre it.
  const tapeRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const strip = tapeRef.current;
    if (!strip || !runtime) return;
    const cell = strip.querySelector<HTMLElement>("[data-head]");
    if (!cell) return;
    const margin = cell.offsetWidth * 1.5;
    const left = cell.offsetLeft; // strip is the offsetParent (relative)
    const right = left + cell.offsetWidth;
    const outOfView =
      left - margin < strip.scrollLeft ||
      right + margin > strip.scrollLeft + strip.clientWidth;
    if (outOfView) {
      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      strip.scrollTo({
        left: left + cell.offsetWidth / 2 - strip.clientWidth / 2,
        behavior: reduceMotion || runSpeedRef.current < 200 ? "auto" : "smooth",
      });
    }
  }, [runtime, runtime?.head, runtime?.tape.length]);

  // The head flag sits above the tape, labelled with the current state, and
  // slides to the head cell. Its pointer always aims at the cell's centre;
  // the label is kept within the tape so a long state name never clips.
  const headFlagRef = useRef<HTMLDivElement>(null);
  const headPointerRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const strip = tapeRef.current;
    const flag = headFlagRef.current;
    const pointer = headPointerRef.current;
    const cell = strip?.querySelector<HTMLElement>("[data-head]");
    const row = cell?.parentElement;
    if (!strip || !flag || !pointer || !cell || !row) return;

    const center = cell.offsetLeft + cell.offsetWidth / 2;
    const width = flag.offsetWidth;
    const rowLeft = row.offsetLeft;
    const rowRight = rowLeft + row.offsetWidth;
    const x =
      width >= row.offsetWidth
        ? center - width / 2
        : Math.min(Math.max(center - width / 2, rowLeft), rowRight - width);

    // First placement jumps; after that the flag glides between cells.
    const first = flag.dataset.placed !== "true";
    if (first) {
      flag.style.transition = pointer.style.transition = "none";
    }
    flag.style.transform = `translateX(${x}px)`;
    pointer.style.transform = `translateX(${center - pointer.offsetWidth / 2}px)`;
    if (first) {
      void flag.offsetWidth; // commit the jump before re-enabling transitions
      flag.style.transition = pointer.style.transition = "";
      flag.dataset.placed = "true";
    }
  }, [runtime, runtime?.head, runtime?.tape.length, runtime?.state]);

  // Stop any running simulation
  const stopSimulation = () => {
    cancelRunTimer();
    if (isRunning) {
      setIsRunning(false);
      setStatus(say(`Stopped after ${steps(runtime?.steps ?? 0)}. Step or Run to continue.`));
    }
  };

  // Start a fresh run of `spec` on `value`; an input outside Σ is reported
  // next to the field and leaves no stale tape behind.
  const loadInput = (spec: TuringMachineSpec, value: string, text: string) => {
    try {
      setRuntime(createRuntime(spec, value));
      setInputError("");
      setStatus(say(text));
    } catch (error) {
      setRuntime(null);
      setInputError(errorMessage(error));
      setStatus(null);
    }
  };

  // Auto-restart simulation when input changes
  const handleInputChange = (newInput: string) => {
    setInput(newInput);
    cancelRunTimer();
    setIsRunning(false);
    if (tmSpec) {
      loadInput(
        tmSpec,
        newInput,
        newInput === ""
          ? "Empty input: the tape starts blank. Step or Run to begin."
          : "New input on the tape. Step or Run to begin."
      );
    }
  };

  const handleBuildMachine = (spec: TuringMachineSpec, notice?: string, metadata?: MachineMeta) => {
    cancelRunTimer();
    setIsRunning(false);
    setTmSpec(spec);
    if (metadata) setMachineMeta(metadata);
    setCurrentView("simulator");

    const inputs = randomInputsFor(spec);
    setRandomInputs(inputs);
    const first = inputs[0] ?? "";
    setInput(first);
    const ready = first
      ? `Built. The tape holds a random input, ${first}. Step or Run to begin.`
      : "Built. Step or Run to begin.";
    loadInput(spec, first, notice ? `${notice} ${ready}` : ready);
  };

  // The Simulator tab from the Builder, when the definition is unchanged:
  // pick up the run where it was, or start one on the stored machine.
  const showSimulator = (metadata: MachineMeta) => {
    setMachineMeta(metadata);
    if (runtime) setCurrentView("simulator");
    else if (tmSpec) handleBuildMachine(tmSpec);
  };

  const editMachine = () => {
    cancelRunTimer();
    setIsRunning(false);
    setCurrentView("builder");
  };

  const resetSimulation = () => {
    if (tmSpec) {
      handleInputChange(input);
      setStatus(say("Back to the start. Step or Run to begin."));
    }
  };

  const stepSimulation = () => {
    if (!runtime || isHalted(runtime)) return;

    const canContinue = step(runtime);

    // Force re-render by creating a new runtime object
    setRuntime({ ...runtime });

    // The caption narrates each step; the status line speaks only at a halt.
    setStatus(canContinue ? null : haltStatus(runtime));
  };

  const runSimulation = () => {
    if (!runtime || isHalted(runtime)) return;
    cancelRunTimer();

    setIsRunning(true);
    setStatus(say("Running…"));

    const rt = runtime;
    const runStep = () => {
      runTimerRef.current = null;
      const canContinue = step(rt);
      setRuntime({ ...rt });

      if (canContinue) {
        // Continue running after the configured delay - use ref for real-time updates
        runTimerRef.current = window.setTimeout(runStep, runSpeedRef.current);
      } else {
        setIsRunning(false);
        setStatus(haltStatus(rt));
      }
    };

    runStep();
  };

  if (currentView === "builder") {
    return (
      <TuringMachineSpecComponent
        onBuildMachine={handleBuildMachine}
        builtSpec={tmSpec}
        onShowSimulator={showSimulator}
      />
    );
  }

  const halted = runtime ? isHalted(runtime) : false;
  // The Builder's defaults name nothing, so they aren't shown.
  const name = machineMeta?.name;
  const title = name && name !== "Turing Machine Specification" ? name : "Your machine";
  const description = machineMeta?.description;
  const lede =
    description && description !== "Exported from Turing Machine Builder" ? description : null;

  // The caption states the configuration and the move about to be made.
  let caption: React.ReactNode = null;
  if (runtime) {
    const symbol = read(runtime);
    const move = runtime.spec.delta[runtime.state]?.[symbol];
    const after = (
      <>
        <span className="font-semibold text-[var(--ink)]">Figure 1.</span> After{" "}
        <b className="tabular text-[var(--ink)]">{steps(runtime.steps)}</b>
      </>
    );
    caption = halted ? (
      <>
        {after}, the machine has halted in <StateName name={runtime.state} className="text-[var(--ink)]" />
        {runtime.state === runtime.spec.qAccept
          ? " and accepts the input."
          : runtime.state === runtime.spec.qReject
            ? " and rejects the input."
            : "."}
      </>
    ) : (
      <>
        {after}: in state <StateName name={runtime.state} className="font-semibold text-[var(--ink)]" />, reading{" "}
        <b className="text-[var(--ink)]">{symbol}</b>.{" "}
        {move ? (
          <>
            Next,{" "}
            <span className="whitespace-nowrap">
              δ(<StateName name={runtime.state} />, {symbol}) = (<StateName name={move.nextState} />,{" "}
              {move.write}, {move.move}).
            </span>
          </>
        ) : (
          <>
            <span className="whitespace-nowrap">
              δ(<StateName name={runtime.state} />, {symbol})
            </span>{" "}
            is undefined, so the next step rejects.
          </>
        )}
      </>
    );
  }

  return (
    <div className="min-h-dvh">
      <TopBar view="simulator" onSelect={(v: View) => v === "builder" && editMachine()} />

      <main className="measure pt-10 sm:pt-14">
        <h1 className="text-[1.85rem] sm:text-[2.15rem] leading-tight font-semibold text-balance break-words">
          {title}
        </h1>
        {lede && <p className="mt-2 max-w-[62ch] text-[var(--ink-soft)] text-pretty">{lede}</p>}
        {tmSpec && (
          <p className="mt-3 text-pretty">
            <i>M</i> = (<i>Q</i>, Σ, Γ, δ, <i>q</i>
            <sub>0</sub>, <i>q</i>
            <sub>accept</sub>, <i>q</i>
            <sub>reject</sub>), where{" "}
            <span className="inline-block">
              <i>Q</i> = <StateSet names={tmSpec.Q} />,
            </span>{" "}
            <span className="inline-block">Σ = {setOf(tmSpec.Sigma)},</span>{" "}
            <span className="inline-block">Γ = {setOf(tmSpec.Gamma)}.</span>
          </p>
        )}

        {/* Input */}
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          <label className="flex items-center gap-3">
            <span>
              Input <i>w</i> =
            </span>
            <input
              type="text"
              value={input}
              onChange={(e) => handleInputChange(e.target.value)}
              aria-invalid={inputError ? true : undefined}
              aria-describedby={inputError ? "input-error" : undefined}
              autoCapitalize="off"
              autoCorrect="off"
              autoComplete="off"
              spellCheck={false}
              className="field field-upright w-56 max-w-[60vw] text-[1.25rem] tracking-wide"
              placeholder="e.g. 1011"
            />
          </label>
          {randomInputs.length > 0 && (
            <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-[var(--ink-soft)]">
              <span>Try</span>
              {randomInputs.map((testInput, index) => (
                <button
                  type="button"
                  key={index}
                  onClick={() => handleInputChange(testInput)}
                  className="link tabular"
                >
                  {testInput}
                </button>
              ))}
            </p>
          )}
        </div>
        {inputError && (
          <p id="input-error" role="alert" className="mt-2 break-words text-[var(--pencil)]">
            {inputError}. Remove it, or pick one of the inputs to try.
          </p>
        )}

        {/* The tape, as a figure */}
        <figure className="rule-top rule-bottom mt-8 pb-5">
          {runtime ? (
            // Outer strip scrolls; the inner row is centred only while it
            // fits (w-max + mx-auto), so a long tape starts at its first cell.
            <div
              ref={tapeRef}
              className="tape-strip relative overflow-x-auto pt-14 pb-3"
              role="group"
              aria-label={`Tape: ${runtime.tape.length} cells, head at cell ${runtime.head + 1} in state ${runtime.state}`}
              style={{ "--head-glide": `${Math.min(180, Math.round(runSpeed * 0.6))}ms` } as React.CSSProperties}
            >
              {/* The head, as the book draws it: the state above a caret. */}
              <div
                ref={headFlagRef}
                aria-hidden="true"
                className="head-glide absolute top-3 left-0 text-[1.25rem] leading-none italic font-semibold whitespace-pre text-[var(--pencil)]"
              >
                <StateName name={runtime.state} />
              </div>
              <div
                ref={headPointerRef}
                aria-hidden="true"
                className="head-glide absolute top-[2.6rem] left-0 size-0 border-x-[7px] border-x-transparent border-t-[8px] border-t-[var(--pencil)]"
              />
              <div className="flex w-max mx-auto px-1">
                {runtime.tape.map((c, i) => (
                  <div
                    key={i}
                    data-head={i === runtime.head ? "" : undefined}
                    data-blank={c === runtime.spec.blank ? "" : undefined}
                    className="tape-cell"
                  >
                    {c}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="py-12 text-center text-[var(--ink-soft)]">
              No tape yet. Enter an input made of symbols from Σ.
            </p>
          )}
          {caption && (
            <figcaption className="mx-auto max-w-[80ch] text-center text-[var(--ink-soft)] text-pretty break-words">
              {caption}
            </figcaption>
          )}
        </figure>

        {/* Controls */}
        <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-4">
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              className="btn"
              onClick={stepSimulation}
              disabled={!runtime || isRunning || halted}
            >
              Step
            </button>
            {isRunning ? (
              <button type="button" className="btn btn-stop min-w-[5.5rem]" onClick={stopSimulation}>
                Stop
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-primary min-w-[5.5rem]"
                onClick={runSimulation}
                disabled={!runtime || halted}
              >
                Run
              </button>
            )}
            <button
              type="button"
              className="btn"
              onClick={resetSimulation}
              disabled={!runtime || isRunning || runtime.steps === 0}
            >
              Reset
            </button>
          </div>
          <div className="flex items-center gap-3 sm:ms-auto">
            <label htmlFor="run-speed">Speed</label>
            <span className="caption" aria-hidden="true">fast</span>
            <input
              id="run-speed"
              type="range"
              min={MIN_SPEED}
              max={MAX_SPEED}
              step="50"
              value={runSpeed}
              onChange={(e) => setRunSpeed(Number(e.target.value))}
              aria-valuetext={`${runSpeed} milliseconds per step`}
              className="speed w-32"
            />
            <span className="caption" aria-hidden="true">slow</span>
            <span className="tabular w-16 text-[var(--ink-soft)]">{runSpeed} ms</span>
          </div>
        </div>

        {/* Status: always mounted so updates are announced */}
        <p
          role="status"
          aria-live="polite"
          className={`mt-5 min-h-[1.55em] break-words ${
            status?.tone === "accepted"
              ? "font-semibold text-[var(--accepted)]"
              : status?.tone === "rejected"
                ? "font-semibold text-[var(--pencil)]"
                : "text-[var(--ink-soft)]"
          }`}
        >
          {status?.text}
        </p>

        <PromotionSection />
      </main>
    </div>
  );
}
