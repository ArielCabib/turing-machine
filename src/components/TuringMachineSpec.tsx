import React, { useState, useEffect, useMemo, useRef } from "react";
import { type TuringMachineSpec } from "../lib/tm";
import {
  saveTuringMachineSpec,
  getStoredMachine,
  getBuilderDraft,
  saveBuilderDraft,
  clearBuilderDraft,
  type BuilderDraft,
} from "../lib/tm-local-storage";
import {
  MAX_MACHINE_FILE_BYTES,
  formToSpec,
  parseMachineText,
  specToForm,
  specToJson,
  validateMachine,
  type MachineForm,
  type ParsedMachine,
} from "../lib/tm-spec-io";
import PromotionSection from "./PromotionSection";
import { Clause, Icon, RemoveButton, TopBar, type View } from "./Chrome";

export interface MachineMeta {
  name: string;
  description: string;
}

interface TuringMachineSpecProps {
  // notice: a problem to surface in the Simulator (e.g. storage refused);
  // name: the machine's name, for the Simulator's heading.
  onBuildMachine: (spec: TuringMachineSpec, notice?: string, metadata?: MachineMeta) => void;
  // The machine the Simulator holds now, if any.
  builtSpec: TuringMachineSpec | null;
  onShowSimulator: (metadata: MachineMeta) => void;
}

const DEFAULT_FORM: MachineForm = {
  states: ["q0", "q1", "qAccept", "qReject"],
  inputAlphabet: ["0", "1"],
  tapeAlphabet: ["0", "1", "□"],
  blankSymbol: "□",
  startState: "q0",
  acceptState: "qAccept",
  rejectState: "qReject",
  transitions: [],
};

const DEFAULT_METADATA = {
  name: "Turing Machine Specification",
  description: "Exported from Turing Machine Builder",
};

// States and symbols are case-sensitive formal names: keep phone keyboards
// from capitalising "q0" or autocorrecting it.
const FORMAL_TEXT_PROPS = {
  autoCapitalize: "off",
  autoCorrect: "off",
  autoComplete: "off",
  spellCheck: false,
} as const;

// The last built machine, or the starter machine if nothing was built yet.
function loadBuilt(): { form: MachineForm; metadata: typeof DEFAULT_METADATA } {
  const saved = getStoredMachine();
  if (!saved) return { form: DEFAULT_FORM, metadata: DEFAULT_METADATA };
  const metadata = {
    name: saved.metadata?.name || DEFAULT_METADATA.name,
    description: saved.metadata?.description || DEFAULT_METADATA.description,
  };
  try {
    return { form: specToForm(saved.spec), metadata };
  } catch {
    return { form: DEFAULT_FORM, metadata: DEFAULT_METADATA };
  }
}

// A draft identical to the built machine (and default export details)
// isn't unsaved work, so it isn't kept or restored.
function isUnchanged(draft: BuilderDraft, baseline: BuilderDraft) {
  return (
    JSON.stringify(draft.form) === JSON.stringify(baseline.form) &&
    draft.metadata.name === baseline.metadata.name &&
    draft.metadata.description === baseline.metadata.description
  );
}

// Open the Builder on unsaved edits if there are any, else the built machine.
function loadInitialState() {
  const baseline = loadBuilt();
  const draft = getBuilderDraft();
  if (draft && !isUnchanged(draft, baseline)) {
    return { baseline, form: draft.form, metadata: draft.metadata, restored: true };
  }
  return { baseline, form: baseline.form, metadata: baseline.metadata, restored: false };
}

// A select whose value is no longer among its options (a renamed state, a
// removed symbol) shows that value, flagged, instead of silently displaying
// the first option.
function optionList(options: string[], value: string, setName: string) {
  const list = options.map((option, i) => (
    <option key={i} value={option}>
      {option === "" ? "(empty)" : option}
    </option>
  ));
  if (!options.includes(value)) {
    list.unshift(
      <option key="missing" value={value}>
        {value === "" ? "(none)" : `${value} (not in ${setName})`}
      </option>
    );
  }
  return list;
}

// Modal focus: move focus in on open, keep Tab inside, give it back on close.
function useDialogFocus(
  open: boolean,
  ref: React.RefObject<HTMLDivElement | null>
) {
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const dialog = ref.current;
    const focusables = () =>
      Array.from(
        dialog?.querySelectorAll<HTMLElement>(
          "button, input, select, textarea, [href], [tabindex]:not([tabindex='-1'])"
        ) ?? []
      ).filter((el) => !el.hasAttribute("disabled") && el.offsetParent !== null);

    if (dialog && !dialog.contains(document.activeElement)) {
      (dialog.querySelector<HTMLElement>("[data-autofocus]") ?? focusables()[0])?.focus();
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      const els = focusables();
      if (els.length === 0) return;
      const first = els[0];
      const last = els[els.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      previous?.focus?.();
    };
  }, [open, ref]);
}

const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : String(error);

// One set of the tuple (Q, Σ or Γ) as a row of blanks, each removable, with
// a quiet "Add" at the end. States are set italic, like math; symbols upright.
function SetBlanks({
  items,
  onChange,
  noun,
  addLabel,
  symbols,
}: {
  items: string[];
  onChange: (items: string[]) => void;
  noun: string;
  addLabel: string;
  symbols?: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-1.5 gap-y-2">
      {items.map((item, index) => (
        <span key={index} className="inline-flex items-center">
          <input
            type="text"
            value={item}
            onChange={(e) => onChange(items.map((v, i) => (i === index ? e.target.value : v)))}
            aria-label={`${noun} ${index + 1}`}
            {...FORMAL_TEXT_PROPS}
            className={
              symbols
                ? "field field-upright w-12 text-center"
                : "field w-[5.25rem] sm:w-[6.5rem]"
            }
          />
          <RemoveButton
            label={`Remove ${noun.toLowerCase()} ${item || index + 1}`}
            onClick={() => onChange(items.filter((_, i) => i !== index))}
          />
        </span>
      ))}
      <button type="button" className="btn-quiet ms-1" onClick={() => onChange([...items, ""])}>
        <Icon name="plus" />
        {addLabel}
      </button>
    </div>
  );
}

type Toast = {
  message: string;
  type: "success" | "error";
  undo?: () => void;
} | null;

export default function TuringMachineSpecComponent({
  onBuildMachine,
  builtSpec,
  onShowSimulator,
}: TuringMachineSpecProps) {
  // Form state for TM specification: unsaved edits if this browser has
  // them, otherwise the last built machine.
  const [initial] = useState(loadInitialState);
  const [formData, setFormData] = useState<MachineForm>(initial.form);
  const formRef = useRef(formData);
  formRef.current = formData;

  // Metadata for JSON export
  const [exportMetadata, setExportMetadata] = useState(initial.metadata);

  // Formal validation, shown once the user tries to build
  const errors = useMemo(() => validateMachine(formData), [formData]);
  const [showErrors, setShowErrors] = useState(false);
  const [errorFocusRequest, setErrorFocusRequest] = useState(0);
  const errorsRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (errorFocusRequest > 0) errorsRef.current?.focus();
  }, [errorFocusRequest]);

  // Control visibility of modals
  const [showLoadModal, setShowLoadModal] = useState(false);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const loadDialogRef = useRef<HTMLDivElement>(null);
  const saveDialogRef = useRef<HTMLDivElement>(null);
  useDialogFocus(showLoadModal, loadDialogRef);
  useDialogFocus(showSaveModal, saveDialogRef);

  // Drag and drop state
  const [isDragOver, setIsDragOver] = useState(false);

  // Toast notification state
  const [toast, setToast] = useState<Toast>(null);

  // File input ref for loading JSON files
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Handle ESC key to close modals
  useEffect(() => {
    if (!showLoadModal && !showSaveModal) return;
    const handleEscKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setShowLoadModal(false);
        setShowSaveModal(false);
      }
    };
    document.addEventListener("keydown", handleEscKey);
    return () => document.removeEventListener("keydown", handleEscKey);
  }, [showLoadModal, showSaveModal]);

  // Auto-hide the toast; errors and undoable actions stay up longer.
  useEffect(() => {
    if (!toast) return;
    const delay = toast.undo || toast.type === "error" ? 6000 : 3000;
    const timer = setTimeout(() => setToast(null), delay);
    return () => clearTimeout(timer);
  }, [toast]);

  const showToast = (
    message: string,
    type: "success" | "error" = "success",
    undo?: () => void
  ) => {
    setToast({ message, type, undo });
  };

  const hideToast = () => setToast(null);

  // Autosave: keep in-progress edits as a draft so a refresh or a closed
  // tab doesn't lose them. Written 400ms after the last change, and at once
  // when the page is hidden or closed.
  const draftRef = useRef<BuilderDraft>({ form: formData, metadata: exportMetadata });
  draftRef.current = { form: formData, metadata: exportMetadata };
  const draftWarned = useRef(false);
  // Set once a build stored the machine, so leaving the Builder doesn't
  // write the just-built edits back as an unbuilt draft.
  const built = useRef(false);
  const persistDraftRef = useRef(() => {});
  persistDraftRef.current = () => {
    if (built.current) return;
    const draft = draftRef.current;
    if (isUnchanged(draft, initial.baseline)) {
      clearBuilderDraft();
    } else if (!saveBuilderDraft(draft) && !draftWarned.current) {
      draftWarned.current = true;
      showToast(
        "This browser blocked saving, so edits won't survive a reload. Use Save to keep a copy.",
        "error"
      );
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => persistDraftRef.current(), 400);
    return () => clearTimeout(timer);
  }, [formData, exportMetadata]);

  useEffect(() => {
    const flush = () => persistDraftRef.current();
    const onVisibility = () => {
      if (document.visibilityState === "hidden") flush();
    };
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", onVisibility);
      flush(); // switching to the Simulator mustn't drop the last 400ms
    };
  }, []);

  // Say so when edits were restored, with a way back to the built machine.
  useEffect(() => {
    if (!initial.restored) return;
    setToast({
      message: "Restored the edits you hadn't built yet.",
      type: "success",
      undo: () => {
        setFormData(initial.baseline.form);
        setExportMetadata(initial.baseline.metadata);
        setToast(null);
      },
    });
  }, [initial]);

  const addTransition = () => {
    setFormData((prev) => ({
      ...prev,
      transitions: [
        ...prev.transitions,
        {
          fromState: prev.states[0] ?? "",
          readSymbol: prev.inputAlphabet[0] ?? prev.tapeAlphabet[0] ?? "",
          toState: prev.states[0] ?? "",
          writeSymbol: prev.inputAlphabet[0] ?? prev.tapeAlphabet[0] ?? "",
          direction: "R",
        },
      ],
    }));
  };

  const removeTransition = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      transitions: prev.transitions.filter((_, i) => i !== index),
    }));
  };

  const clearAllTransitions = () => {
    const previous = formRef.current.transitions;
    setFormData((prev) => ({ ...prev, transitions: [] }));
    showToast(
      `Cleared ${previous.length} ${previous.length === 1 ? "transition" : "transitions"}.`,
      "success",
      () => {
        setFormData((prev) => ({ ...prev, transitions: previous }));
        setToast(null);
      }
    );
  };

  const updateTransition = (index: number, field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      transitions: prev.transitions.map((t, i) =>
        i === index ? { ...t, [field]: value } : t
      ),
    }));
  };

  const buildTuringMachine = () => {
    if (errors.length > 0) {
      setShowErrors(true);
      setErrorFocusRequest((n) => n + 1);
      return;
    }
    const spec = formToSpec(formData);
    const saved = saveTuringMachineSpec(spec, exportMetadata);
    // Built and stored: the draft is no longer unsaved work. If storing
    // failed, keep the draft so the edits still survive a reload.
    if (saved) {
      clearBuilderDraft();
      built.current = true;
    }
    onBuildMachine(
      spec,
      saved
        ? undefined
        : "This browser blocked saving, so the machine won't be here after a reload. Use Save in the Builder to keep a copy.",
      exportMetadata
    );
  };

  // The Simulator tab shows the built machine when the definition still
  // matches it, and builds the definition first when it doesn't.
  const showSimulator = () => {
    const same =
      builtSpec !== null &&
      errors.length === 0 &&
      JSON.stringify(specToJson(formToSpec(formData))) ===
        JSON.stringify(specToJson(builtSpec));
    if (same) onShowSimulator(exportMetadata);
    else buildTuringMachine();
  };

  const openLoadModal = () => setShowLoadModal(true);
  const openSaveModal = () => setShowSaveModal(true);
  const cancelLoad = () => setShowLoadModal(false);
  const cancelSave = () => setShowSaveModal(false);

  const performDownload = () => {
    try {
      const jsonSpec = {
        ...specToJson(formToSpec(formData)),
        metadata: {
          name: exportMetadata.name,
          description: exportMetadata.description,
          exportedAt: new Date().toISOString(),
        },
      };

      // Keep letters and digits in any script; drop characters that file
      // systems reject; hyphenate spaces.
      const sanitizedName = exportMetadata.name
        .normalize("NFC")
        .replace(/[^\p{L}\p{N}\s_-]/gu, "")
        .trim()
        .replace(/\s+/g, "-")
        .toLowerCase()
        .slice(0, 80);
      const date = new Date().toISOString().split("T")[0];
      const filename = `${sanitizedName || "turing-machine"}-${date}.json`;

      const blob = new Blob([JSON.stringify(jsonSpec, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      // Revoking synchronously can cancel the download in some browsers.
      setTimeout(() => URL.revokeObjectURL(url), 1000);

      setShowSaveModal(false);
      showToast(`Downloading ${filename}`);
    } catch (error) {
      console.error("Error downloading JSON:", error);
      showToast("The file couldn't be created. Please try again.", "error");
    }
  };

  // Replace the machine with a loaded one, keeping the old one for Undo.
  const applyLoaded = ({ form, metadata }: ParsedMachine, label: string) => {
    const previousForm = formRef.current;
    const previousMetadata = exportMetadata;
    setFormData(form);
    setExportMetadata({
      name: metadata?.name || DEFAULT_METADATA.name,
      description: metadata?.description || DEFAULT_METADATA.description,
    });
    setShowErrors(false);
    setShowLoadModal(false);
    showToast(`Loaded “${label}”.`, "success", () => {
      setFormData(previousForm);
      setExportMetadata(previousMetadata);
      setToast(null);
    });
  };

  const loadFile = (file: File) => {
    if (file.size > MAX_MACHINE_FILE_BYTES) {
      showToast(
        `“${file.name}” is ${(file.size / 1024 / 1024).toFixed(1)} MB. Machine files are under 1 MB; is this the right file?`,
        "error"
      );
      return;
    }
    file
      .text()
      .then(
        (text) => {
          const parsed = parseMachineText(text);
          applyLoaded(parsed, parsed.metadata?.name || file.name);
        },
        () => {
          throw new Error("The browser couldn't read the file.");
        }
      )
      .catch((error) => {
        showToast(`Couldn't load “${file.name}”. ${errorMessage(error)}`, "error");
      });
  };

  const handleFileLoad = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Reset first so choosing the same file again still fires a change.
    event.target.value = "";
    if (file) loadFile(file);
  };

  const triggerFileLoad = () => {
    fileInputRef.current?.click();
  };

  const loadDroppedFiles = (files: FileList) => {
    const file = files[0];
    if (!file) return;
    if (file.type === "application/json" || file.name.toLowerCase().endsWith(".json")) {
      loadFile(file);
    } else {
      showToast(`“${file.name}” isn't a JSON file. Drop a machine's .json file.`, "error");
    }
  };

  // A file dropped anywhere on the Builder loads too, instead of the
  // browser navigating away to show the file (and losing unsaved work).
  const dropRef = useRef(loadDroppedFiles);
  dropRef.current = loadDroppedFiles;
  useEffect(() => {
    const isFileDrag = (e: DragEvent) =>
      Array.from(e.dataTransfer?.types ?? []).includes("Files");
    const onDragOver = (e: DragEvent) => {
      if (isFileDrag(e)) e.preventDefault();
    };
    const onDrop = (e: DragEvent) => {
      if (!isFileDrag(e) || !e.dataTransfer) return;
      e.preventDefault();
      dropRef.current(e.dataTransfer.files);
    };
    window.addEventListener("dragover", onDragOver);
    window.addEventListener("drop", onDrop);
    return () => {
      window.removeEventListener("dragover", onDragOver);
      window.removeEventListener("drop", onDrop);
    };
  }, []);

  // Drag and drop handlers for the drop zone in the Load dialog
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "copy";
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    // dragleave also fires when moving onto a child; only reset on real exit.
    if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation(); // handled here; skip the window-level fallback
    setIsDragOver(false);
    loadDroppedFiles(e.dataTransfer.files);
  };

  // Only the latest example click wins if responses arrive out of order.
  const exampleRequest = useRef(0);
  const loadExample = async (exampleName: string, label: string) => {
    const request = ++exampleRequest.current;
    try {
      const response = await fetch(`${import.meta.env.BASE_URL}${exampleName}.json`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const parsed = parseMachineText(await response.text());
      if (request !== exampleRequest.current) return;
      applyLoaded(parsed, parsed.metadata?.name || label);
    } catch (error) {
      if (request !== exampleRequest.current) return;
      console.error("Error loading example:", error);
      showToast(
        navigator.onLine === false
          ? "You're offline, so the example couldn't load. Reconnect and try again."
          : "The example couldn't load. Please try again in a moment.",
        "error"
      );
    }
  };

  const set = <K extends keyof MachineForm>(key: K) => (value: MachineForm[K]) =>
    setFormData((prev) => ({ ...prev, [key]: value }));

  const title =
    exportMetadata.name && exportMetadata.name !== DEFAULT_METADATA.name
      ? exportMetadata.name
      : "New machine";

  // Column widths shared by the δ table's head and rows.
  const COL = {
    state: "min-w-0 flex-1",
    read: "w-14 sm:w-[4.5rem] shrink-0",
    sign: "w-5 shrink-0 text-center text-[var(--ink-soft)]",
    remove: "w-11 sm:w-8 shrink-0 flex justify-end",
  };

  return (
    <div className="min-h-dvh">
      <TopBar
        view="builder"
        onSelect={(v: View) => v === "simulator" && showSimulator()}
        actions={
          <>
            <button type="button" className="btn-quiet" onClick={openLoadModal}>
              Load
            </button>
            <button type="button" className="btn-quiet" onClick={openSaveModal}>
              Save
            </button>
            <button
              type="button"
              onClick={buildTuringMachine}
              className="btn btn-primary hidden min-h-9 px-4 sm:inline-flex"
            >
              Build
            </button>
          </>
        }
      />

      <main className="measure pt-10 sm:pt-14">
        <h1 className="text-[1.85rem] sm:text-[2.15rem] leading-tight font-semibold text-balance break-words">
          {title}
        </h1>
        <p className="mt-2 max-w-[62ch] text-[var(--ink-soft)] text-pretty">
          Fill in the definition, then build the machine to run it on a tape.
          To start from a worked example, load{" "}
          <button
            type="button"
            className="link"
            onClick={() => loadExample("binary-increment", "Binary Increment")}
          >
            Binary Increment +1
          </button>{" "}
          or{" "}
          <button
            type="button"
            className="link"
            onClick={() => loadExample("infinite-loop", "Infinite Loop")}
          >
            Infinite Loop
          </button>
          , which never halts.
        </p>

        <section aria-labelledby="definition-title" className="mt-10">
          <p id="definition-title" className="text-pretty">
            <span className="font-semibold">Definition.</span> A Turing machine
            is a 7-tuple (<i>Q</i>, Σ, Γ, δ, <i>q</i>
            <sub>0</sub>, <i>q</i>
            <sub>accept</sub>, <i>q</i>
            <sub>reject</sub>), where
          </p>

          <ol className="rule-top rule-bottom mt-4 py-3">
            <Clause n={1} labelId="clause-q" statement={<><i>Q</i> is a finite set of <em>states</em>;</>}>
              <SetBlanks items={formData.states} onChange={set("states")} noun="State" addLabel="Add state" />
            </Clause>

            <Clause
              n={2}
              labelId="clause-sigma"
              statement={<>Σ is the <em>input alphabet</em>, not containing the blank symbol;</>}
            >
              <SetBlanks
                items={formData.inputAlphabet}
                onChange={set("inputAlphabet")}
                noun="Input symbol"
                addLabel="Add symbol"
                symbols
              />
            </Clause>

            <Clause
              n={3}
              labelId="clause-gamma"
              statement={<>Γ is the <em>tape alphabet</em>, where Σ ⊆ Γ and the <em>blank</em> is in Γ;</>}
            >
              <SetBlanks
                items={formData.tapeAlphabet}
                onChange={set("tapeAlphabet")}
                noun="Tape symbol"
                addLabel="Add symbol"
                symbols
              />
              <label className="mt-2.5 flex items-center gap-2.5 text-[var(--ink-soft)]">
                Blank symbol
                <input
                  type="text"
                  value={formData.blankSymbol}
                  onChange={(e) => set("blankSymbol")(e.target.value)}
                  {...FORMAL_TEXT_PROPS}
                  className="field field-upright w-12 text-center text-[var(--ink)]"
                />
              </label>
            </Clause>

            <Clause
              n={4}
              wide
              labelId="clause-delta"
              statement={
                <>
                  δ : <i>Q</i> × Γ → <i>Q</i> × Γ × {"{"}L, R, S{"}"} is the{" "}
                  <em>transition function</em>, given in Table 1;
                </>
              }
            >
              <p id="delta-caption" className="caption mt-1 mb-2 text-pretty">
                <span className="font-semibold text-[var(--ink)]">Table 1.</span>{" "}
                δ(<i>q</i>, <i>a</i>) = (<i>r</i>, <i>b</i>, <i>D</i>): in state{" "}
                <i>q</i> reading <i>a</i>, write <i>b</i>, move <i>D</i> and go to{" "}
                <i>r</i>. A pair with no row rejects.
              </p>
              <div role="group" aria-labelledby="delta-caption" className="rule-top rule-bottom">
                <div
                  aria-hidden="true"
                  className="rule-mid hidden sm:flex items-center gap-2 py-1.5 text-[0.94rem] text-[var(--ink-soft)]"
                >
                  <span className={COL.state}>State <i>q</i></span>
                  <span className={COL.sign} />
                  <span className={COL.read}>Read <i>a</i></span>
                  <span className={COL.sign} />
                  <span className={COL.state}>Next <i>r</i></span>
                  <span className={COL.read}>Write <i>b</i></span>
                  <span className={COL.read}>Move <i>D</i></span>
                  <span className={COL.remove} />
                </div>

                {formData.transitions.length === 0 && (
                  <p className="py-4 text-[var(--ink-soft)] text-pretty">
                    No transitions yet. Add a row for each state and symbol the
                    machine should react to.
                  </p>
                )}

                <div className="divide-y divide-[var(--rule-faint)] sm:max-h-[26rem] sm:overflow-y-auto">
                  {formData.transitions.map((t, index) => (
                    // Phones: two lines, (q × a) over → (r, b, D).
                    <div key={index} className="flex flex-col gap-2 py-2.5 sm:flex-row sm:items-center">
                      <div className="flex items-center gap-2 sm:contents">
                        <select
                          value={t.fromState}
                          onChange={(e) => updateTransition(index, "fromState", e.target.value)}
                          aria-label={`Transition ${index + 1}: current state`}
                          className={`field ${COL.state}`}
                        >
                          {optionList(formData.states, t.fromState, "Q")}
                        </select>
                        <span className={COL.sign} aria-hidden="true">×</span>
                        <select
                          value={t.readSymbol}
                          onChange={(e) => updateTransition(index, "readSymbol", e.target.value)}
                          aria-label={`Transition ${index + 1}: read symbol`}
                          className={`field field-upright ${COL.read}`}
                        >
                          {optionList(formData.tapeAlphabet, t.readSymbol, "Γ")}
                        </select>
                        <div className={`${COL.remove} sm:order-last`}>
                          <RemoveButton
                            label={`Remove transition ${index + 1}`}
                            onClick={() => removeTransition(index)}
                          />
                        </div>
                      </div>
                      <div className="flex items-center gap-2 sm:contents">
                        <span className={COL.sign} aria-hidden="true">→</span>
                        <select
                          value={t.toState}
                          onChange={(e) => updateTransition(index, "toState", e.target.value)}
                          aria-label={`Transition ${index + 1}: next state`}
                          className={`field ${COL.state}`}
                        >
                          {optionList(formData.states, t.toState, "Q")}
                        </select>
                        <select
                          value={t.writeSymbol}
                          onChange={(e) => updateTransition(index, "writeSymbol", e.target.value)}
                          aria-label={`Transition ${index + 1}: write symbol`}
                          className={`field field-upright ${COL.read}`}
                        >
                          {optionList(formData.tapeAlphabet, t.writeSymbol, "Γ")}
                        </select>
                        <select
                          value={t.direction}
                          onChange={(e) => updateTransition(index, "direction", e.target.value)}
                          aria-label={`Transition ${index + 1}: move direction`}
                          className={`field field-upright ${COL.read}`}
                        >
                          <option value="L">L</option>
                          <option value="R">R</option>
                          <option value="S">S</option>
                        </select>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-x-6">
                <button type="button" className="btn-quiet" onClick={addTransition}>
                  <Icon name="plus" />
                  Add transition
                </button>
                {formData.transitions.length > 0 && (
                  <button
                    type="button"
                    className="btn-quiet !text-[var(--ink-soft)] hover:!text-[var(--pencil)]"
                    onClick={clearAllTransitions}
                  >
                    Clear all
                  </button>
                )}
              </div>
            </Clause>

            <Clause
              n={5}
              labelId="clause-start"
              statement={<><i>q</i><sub>0</sub> ∈ <i>Q</i> is the <em>start state</em>;</>}
            >
              <select
                id="start-state"
                aria-labelledby="clause-start"
                value={formData.startState}
                onChange={(e) => set("startState")(e.target.value)}
                className="field w-full max-w-[13rem]"
              >
                {optionList(formData.states, formData.startState, "Q")}
              </select>
            </Clause>

            <Clause
              n={6}
              labelId="clause-accept"
              statement={<><i>q</i><sub>accept</sub> ∈ <i>Q</i> is the <em>accept state</em>; and</>}
            >
              <input
                id="accept-state"
                type="text"
                aria-labelledby="clause-accept"
                value={formData.acceptState}
                {...FORMAL_TEXT_PROPS}
                onChange={(e) => set("acceptState")(e.target.value)}
                className="field w-full max-w-[13rem]"
              />
            </Clause>

            <Clause
              n={7}
              labelId="clause-reject"
              statement={
                <>
                  <i>q</i><sub>reject</sub> ∈ <i>Q</i> is the <em>reject state</em>, where{" "}
                  <span className="whitespace-nowrap">
                    <i>q</i><sub>reject</sub> ≠ <i>q</i><sub>accept</sub>.
                  </span>
                </>
              }
            >
              <input
                id="reject-state"
                type="text"
                aria-labelledby="clause-reject"
                value={formData.rejectState}
                {...FORMAL_TEXT_PROPS}
                onChange={(e) => set("rejectState")(e.target.value)}
                className="field w-full max-w-[13rem]"
              />
            </Clause>
          </ol>
        </section>

        {/* Build blockers: shown after a Build attempt, updated live as fixed */}
        {showErrors && errors.length > 0 && (
          <div
            ref={errorsRef}
            tabIndex={-1}
            role="alert"
            aria-labelledby="build-errors-title"
            className="mt-8 border border-[var(--pencil)] rounded-[2px] px-5 py-4 focus:outline-none focus-visible:outline-2 focus-visible:outline-[var(--pencil)]"
          >
            <p id="build-errors-title" className="font-semibold text-[var(--pencil)]">
              Fix {errors.length === 1 ? "this" : `these ${errors.length} problems`} before building:
            </p>
            <ul className="mt-2 list-disc space-y-1 ps-5 break-words marker:text-[var(--pencil)]">
              {errors.slice(0, 12).map((error, i) => (
                <li key={i}>{error}</li>
              ))}
            </ul>
            {errors.length > 12 && <p className="mt-2">…and {errors.length - 12} more.</p>}
          </div>
        )}

        <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
          <button type="button" onClick={buildTuringMachine} className="btn btn-primary min-h-11 px-6">
            Build machine
          </button>
          <p className="caption">Building saves it in this browser and opens the Simulator.</p>
        </div>

        <PromotionSection />
      </main>

      {/* Load dialog */}
      {showLoadModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={cancelLoad}
        >
          <div
            ref={loadDialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="load-dialog-title"
            className="float w-full max-w-md max-h-full overflow-y-auto p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <h2 id="load-dialog-title" className="text-[1.25rem] font-semibold">
                Load a machine
              </h2>
              <button
                type="button"
                onClick={cancelLoad}
                aria-label="Close"
                className="inline-flex size-8 pointer-coarse:size-11 items-center justify-center rounded-[2px] cursor-pointer text-[var(--ink-soft)] hover:text-[var(--ink)]"
              >
                <Icon name="x" className="text-lg" />
              </button>
            </div>
            <div
              className={`mt-4 border-[1.5px] border-dashed rounded-[2px] px-6 py-8 text-center transition-colors ${
                isDragOver
                  ? "border-[var(--link)] bg-[var(--selection)]/40"
                  : "border-[var(--field-edge)]"
              }`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <p className="text-[var(--ink-soft)] text-pretty">
                {isDragOver
                  ? "Drop the file to load it."
                  : "Drop a machine's .json file here, or choose one."}
              </p>
              <button type="button" data-autofocus onClick={triggerFileLoad} className="btn mt-4">
                Choose file…
              </button>
            </div>
            <div className="mt-5 flex justify-end">
              <button type="button" onClick={cancelLoad} className="btn">
                Cancel
              </button>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileLoad}
              className="hidden"
              tabIndex={-1}
              aria-hidden="true"
            />
          </div>
        </div>
      )}

      {/* Save dialog */}
      {showSaveModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={cancelSave}
        >
          <div
            ref={saveDialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="save-dialog-title"
            className="float w-full max-w-md max-h-full overflow-y-auto p-6"
            onClick={(e) => e.stopPropagation()}
          >
            {/* A form, so Enter in either field saves */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                performDownload();
              }}
            >
              <div className="flex items-start justify-between gap-4">
                <h2 id="save-dialog-title" className="text-[1.25rem] font-semibold">
                  Save this machine
                </h2>
                <button
                  type="button"
                  onClick={cancelSave}
                  aria-label="Close"
                  className="inline-flex size-8 pointer-coarse:size-11 items-center justify-center rounded-[2px] cursor-pointer text-[var(--ink-soft)] hover:text-[var(--ink)]"
                >
                  <Icon name="x" className="text-lg" />
                </button>
              </div>
              <p className="caption mt-1">Downloads the machine as a JSON file you can load again or share.</p>
              <label htmlFor="export-name" className="mt-5 block text-[0.94rem] text-[var(--ink-soft)]">
                Name
              </label>
              <input
                id="export-name"
                type="text"
                value={exportMetadata.name}
                maxLength={200}
                onChange={(e) => setExportMetadata((prev) => ({ ...prev, name: e.target.value }))}
                className="field field-upright mt-1 w-full"
                placeholder="Name this machine"
                autoFocus
              />
              <label htmlFor="export-description" className="mt-4 block text-[0.94rem] text-[var(--ink-soft)]">
                Description
              </label>
              <input
                id="export-description"
                type="text"
                value={exportMetadata.description}
                maxLength={1000}
                onChange={(e) => setExportMetadata((prev) => ({ ...prev, description: e.target.value }))}
                className="field field-upright mt-1 w-full"
                placeholder="What does it compute?"
              />
              <div className="mt-6 flex justify-end gap-3">
                <button type="button" onClick={cancelSave} className="btn">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save .json
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toast: the live region stays mounted so each message is announced. */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-4 bottom-5 z-50 flex justify-center"
      >
        {toast && (
          <div
            role={toast.type === "error" ? "alert" : "status"}
            className={`pointer-events-auto flex w-full max-w-lg items-center gap-4 rounded-[2px] px-5 py-3 text-[var(--paper)] shadow-[0_12px_32px_-8px_rgb(0_0_0/0.35)] ${
              toast.type === "success" ? "bg-[var(--ink)]" : "bg-[var(--pencil)]"
            }`}
          >
            <p className="min-w-0 flex-1 break-words">{toast.message}</p>
            {toast.undo && (
              <button
                type="button"
                onClick={toast.undo}
                className="shrink-0 cursor-pointer font-semibold underline underline-offset-4 decoration-1 hover:decoration-2"
              >
                Undo
              </button>
            )}
            <button
              type="button"
              onClick={hideToast}
              aria-label="Dismiss"
              className="inline-flex size-8 shrink-0 items-center justify-center rounded-[2px] cursor-pointer opacity-80 hover:opacity-100"
            >
              <Icon name="x" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
