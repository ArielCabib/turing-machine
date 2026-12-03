import { useState, useRef, useEffect, useLayoutEffect } from "react";
import {
  createRuntime,
  step,
  type TuringMachineSpec,
  type TMRuntime,
} from "./lib/tm";
import TuringMachineSpecComponent from "./components/TuringMachineSpec";
import PromotionSection from "./components/PromotionSection";

const MIN_SPEED = 50;
const MAX_SPEED = 2000;

const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : String(error);

const isHalted = (rt: TMRuntime) =>
  rt.state === rt.spec.qAccept || rt.state === rt.spec.qReject;

function haltMessage(rt: TMRuntime) {
  if (rt.state === rt.spec.qAccept) return `✅ Machine accepted! Final state: ${rt.state}`;
  if (rt.state === rt.spec.qReject) return `❌ Machine rejected! Final state: ${rt.state}`;
  return `🛑 Machine halted in state: ${rt.state}`;
}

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
  const [currentView, setCurrentView] = useState<"spec" | "simulator">("spec");
  const [tmSpec, setTmSpec] = useState<TuringMachineSpec | null>(null);
  const [runtime, setRuntime] = useState<TMRuntime | null>(null);
  const [input, setInput] = useState("");
  const [inputError, setInputError] = useState("");
  const [statusMessage, setStatusMessage] = useState<string>("");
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
      setStatusMessage("Simulation stopped.");
    }
  };

  // Start a fresh run of `spec` on `value`; an input outside Σ is reported
  // next to the field and leaves no stale tape behind.
  const loadInput = (spec: TuringMachineSpec, value: string, status: string) => {
    try {
      setRuntime(createRuntime(spec, value));
      setInputError("");
      setStatusMessage(status);
    } catch (error) {
      setRuntime(null);
      setInputError(errorMessage(error));
      setStatusMessage("");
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
          ? "Empty input: the tape starts blank. Use Step or Run to execute."
          : "Input changed. Simulation restarted."
      );
    }
  };

  const handleBuildMachine = (spec: TuringMachineSpec, notice?: string) => {
    cancelRunTimer();
    setIsRunning(false);
    setTmSpec(spec);
    setCurrentView("simulator");

    const inputs = randomInputsFor(spec);
    setRandomInputs(inputs);
    const first = inputs[0] ?? "";
    setInput(first);
    const ready = first
      ? `Simulation ready with random input: "${first}". Use Step or Run to execute.`
      : "Simulation ready. Use Step or Run to execute.";
    loadInput(spec, first, notice ? `💾 ${notice} ${ready}` : ready);
  };

  const editMachine = () => {
    cancelRunTimer();
    setIsRunning(false);
    setCurrentView("spec");
  };

  const resetSimulation = () => {
    if (tmSpec) {
      handleInputChange(input);
      setStatusMessage("Reset to the start. Use Step or Run to execute.");
    }
  };

  const stepSimulation = () => {
    if (!runtime || isHalted(runtime)) return;

    const canContinue = step(runtime);

    // Force re-render by creating a new runtime object
    setRuntime({ ...runtime });

    if (!canContinue) setStatusMessage(haltMessage(runtime));
  };

  const runSimulation = () => {
    if (!runtime || isHalted(runtime)) return;
    cancelRunTimer();

    setIsRunning(true);
    setStatusMessage("Running simulation...");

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
        setStatusMessage(haltMessage(rt));
      }
    };

    runStep();
  };

  if (currentView === "spec") {
    return <TuringMachineSpecComponent onBuildMachine={handleBuildMachine} />;
  }

  const halted = runtime ? isHalted(runtime) : false;
  const speedPercent = ((runSpeed - MIN_SPEED) / (MAX_SPEED - MIN_SPEED)) * 100;

  return (
    <div className="min-h-screen flex items-center justify-center p-3 sm:p-4 bg-gray-50 dark:bg-gray-900">
      <div className="w-full max-w-3xl shadow-xl rounded-2xl p-5 sm:p-8 space-y-6 bg-white dark:bg-gray-800">
        <div className="flex flex-wrap justify-between items-center gap-3">
          <h1 className="text-2xl sm:text-3xl font-bold text-indigo-600 dark:text-indigo-400">
            🧮 Turing Machine Simulator
          </h1>
          <button
            type="button"
            onClick={editMachine}
            className="px-4 py-2 text-white rounded-lg text-sm cursor-pointer bg-indigo-600 hover:bg-indigo-700 transition-colors"
          >
            Edit Machine
          </button>
        </div>

        {/* Input */}
        <div className="flex flex-col items-center gap-4">
          <div className="flex flex-col items-center gap-2 w-full">
            <input
              type="text"
              value={input}
              onChange={(e) => handleInputChange(e.target.value)}
              aria-label="Input string"
              aria-invalid={inputError ? true : undefined}
              aria-describedby={inputError ? "input-error" : undefined}
              autoCapitalize="off"
              autoCorrect="off"
              autoComplete="off"
              spellCheck={false}
              className={`px-4 py-2 border rounded-lg w-full max-w-64 text-center focus:outline-none focus:ring-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 ${
                inputError
                  ? "border-red-500 focus:ring-red-500"
                  : "border-gray-500 focus:ring-indigo-500"
              }`}
              placeholder="Enter input (e.g., 101)"
            />
            {inputError && (
              <p
                id="input-error"
                role="alert"
                className="max-w-md text-center text-sm break-words text-red-700 dark:text-red-300"
              >
                ❌ {inputError}. Remove it or pick a test input.
              </p>
            )}
          </div>

          {/* Random Test Inputs */}
          {randomInputs.length > 0 && (
            <div className="w-full max-w-2xl">
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-2 text-center">
                Test inputs (click to use):
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {randomInputs.map((testInput, index) => (
                  <button
                    type="button"
                    key={index}
                    onClick={() => handleInputChange(testInput)}
                    className="px-3 py-1 text-sm border rounded cursor-pointer border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600"
                  >
                    {testInput}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Tape */}
        {runtime && (
          // Outer strip scrolls; the inner row is centred only while it fits
          // (w-max + mx-auto), so a long tape starts at its first cell
          // instead of being clipped on the left.
          <div
            ref={tapeRef}
            className="relative overflow-x-auto pt-12 pb-4"
            role="group"
            aria-label={`Tape: ${runtime.tape.length} cells, head at cell ${runtime.head + 1} in state ${runtime.state}`}
            style={{ "--head-glide": `${Math.min(180, Math.round(runSpeed * 0.6))}ms` } as React.CSSProperties}
          >
            {/* The read/write head, drawn as in the textbook: a flag
                naming the current state, pointing down at the cell. */}
            <div
              ref={headFlagRef}
              aria-hidden="true"
              className="head-glide absolute top-2 left-0 px-2.5 h-7 flex items-center rounded-sm text-base font-bold whitespace-pre"
              style={{ backgroundColor: "var(--head-flag)", color: "var(--head-ink)" }}
            >
              {runtime.state}
            </div>
            <div
              ref={headPointerRef}
              aria-hidden="true"
              className="head-glide absolute top-9 left-0 size-0 border-x-[7px] border-x-transparent border-t-[7px]"
              style={{ borderTopColor: "var(--head-flag)" }}
            />
            <div className="flex gap-1 w-max mx-auto px-1">
              {runtime.tape.map((c, i) => (
                <div
                  key={i}
                  data-head={i === runtime.head ? "" : undefined}
                  // min-w, not w: a multi-character symbol widens its cell
                  // instead of spilling into the neighbours.
                  className="min-w-12 h-12 px-1 shrink-0 border-2 flex items-center justify-center font-bold text-xl whitespace-pre"
                  style={
                    {
                      backgroundColor:
                        i === runtime.head
                          ? "var(--tape-active)"
                          : "var(--tape-bg)",
                      borderColor:
                        i === runtime.head
                          ? "var(--tape-border)"
                          : "var(--border-color)",
                      color: "var(--text-primary)",
                      // Head cell: a 4px amber edge (border + outline, so
                      // the cell keeps its size and the row never shifts).
                      outline:
                        i === runtime.head
                          ? "2px solid var(--tape-border)"
                          : undefined,
                    } as React.CSSProperties
                  }
                >
                  {c}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Speed Control */}
        <div className="flex flex-col items-center gap-3">
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
            <label
              htmlFor="run-speed"
              className="text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Speed:
            </label>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500 dark:text-gray-400" aria-hidden="true">
                Fast
              </span>
              <input
                id="run-speed"
                type="range"
                min={MIN_SPEED}
                max={MAX_SPEED}
                step="50"
                value={runSpeed}
                onChange={(e) => setRunSpeed(Number(e.target.value))}
                aria-valuetext={`${runSpeed} milliseconds per step`}
                className="w-32 h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
                style={{
                  background: `linear-gradient(to right, var(--run-color) 0%, var(--run-color) ${speedPercent}%, var(--border-color) ${speedPercent}%, var(--border-color) 100%)`,
                }}
              />
              <span className="text-xs text-gray-500 dark:text-gray-400" aria-hidden="true">
                Slow
              </span>
            </div>
            <span className="text-sm text-gray-600 dark:text-gray-400 min-w-[60px] tabular-nums">
              {runSpeed}ms
            </span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            className="px-4 py-2 text-white rounded-lg cursor-pointer bg-green-700 enabled:hover:bg-green-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={stepSimulation}
            disabled={!runtime || isRunning || halted}
          >
            Step
          </button>
          <button
            type="button"
            className="px-4 py-2 text-white rounded-lg cursor-pointer bg-blue-600 enabled:hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={runSimulation}
            disabled={!runtime || isRunning || halted}
          >
            Run
          </button>
          {isRunning && (
            <button
              type="button"
              className="px-4 py-2 text-white rounded-lg cursor-pointer bg-red-600 hover:bg-red-700 transition-colors"
              onClick={stopSimulation}
            >
              Stop
            </button>
          )}
          {runtime && !isRunning && (
            <button
              type="button"
              className="px-4 py-2 rounded-lg cursor-pointer border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 enabled:hover:bg-gray-50 dark:enabled:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={resetSimulation}
              disabled={runtime.steps === 0}
            >
              Reset
            </button>
          )}
        </div>

        {/* State info */}
        {runtime && (
          <div
            className="text-center font-medium break-words"
            style={{ color: "var(--text-secondary)" }}
          >
            Current State:{" "}
            <span
              className="font-bold"
              style={{ color: "var(--text-primary)" }}
            >
              {runtime.state}
            </span>{" "}
            • Steps:{" "}
            <span
              className="font-bold tabular-nums"
              style={{ color: "var(--text-primary)" }}
            >
              {runtime.steps.toLocaleString()}
            </span>
          </div>
        )}

        {/* Status Message: always mounted so updates are announced */}
        <div role="status" aria-live="polite">
          {statusMessage && (
            <div
              className="text-center p-3 rounded-lg border break-words"
              style={{
                backgroundColor: "var(--bg-secondary)",
                borderColor: "var(--border-color)",
                color: "var(--text-primary)",
              }}
            >
              {statusMessage}
            </div>
          )}
        </div>

        <PromotionSection />
      </div>
    </div>
  );
}
