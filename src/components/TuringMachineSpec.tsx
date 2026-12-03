import React, { useState, useEffect, useMemo, useRef } from "react";
import { type TuringMachineSpec } from "../lib/tm";
import {
  saveTuringMachineSpec,
  getTuringMachineSpec,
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

interface TuringMachineSpecProps {
  // notice: a problem to surface in the Simulator (e.g. storage refused).
  onBuildMachine: (spec: TuringMachineSpec, notice?: string) => void;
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

// Every editable field: Card White fill, Ink text, Field Edge outline.
const FIELD_COLORS =
  "bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 border-gray-500";

// States and symbols are case-sensitive formal names: keep phone keyboards
// from capitalising "q0" or autocorrecting it.
const FORMAL_TEXT_PROPS = {
  autoCapitalize: "off",
  autoCorrect: "off",
  autoComplete: "off",
  spellCheck: false,
} as const;

// The last built machine, or the starter machine if nothing was built yet.
function loadBuiltForm(): MachineForm {
  const saved = getTuringMachineSpec();
  if (!saved) return DEFAULT_FORM;
  try {
    return specToForm(saved);
  } catch {
    return DEFAULT_FORM;
  }
}

// A draft identical to the built machine (and default export details)
// isn't unsaved work, so it isn't kept or restored.
function isUnchanged(draft: BuilderDraft, baseline: MachineForm) {
  return (
    JSON.stringify(draft.form) === JSON.stringify(baseline) &&
    draft.metadata.name === DEFAULT_METADATA.name &&
    draft.metadata.description === DEFAULT_METADATA.description
  );
}

// Open the Builder on unsaved edits if there are any, else the built machine.
function loadInitialState() {
  const baseline = loadBuiltForm();
  const draft = getBuilderDraft();
  if (draft && !isUnchanged(draft, baseline)) {
    return { baseline, form: draft.form, metadata: draft.metadata, restored: true };
  }
  return { baseline, form: baseline, metadata: DEFAULT_METADATA, restored: false };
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
        {value === "" ? "(none)" : `❌ ${value} (not in ${setName})`}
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

// Remove control: the × glyph stays small, the hit area grows to 44px on touch.
function RemoveButton({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="inline-flex shrink-0 items-center justify-center size-8 pointer-coarse:size-11 rounded-lg text-lg leading-none cursor-pointer text-red-600 hover:text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:text-red-300 dark:hover:bg-red-900/20 transition-colors"
    >
      ×
    </button>
  );
}

type Toast = {
  message: string;
  type: "success" | "error";
  undo?: () => void;
} | null;

export default function TuringMachineSpecComponent({
  onBuildMachine,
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
  const persistDraftRef = useRef(() => {});
  persistDraftRef.current = () => {
    const draft = draftRef.current;
    if (isUnchanged(draft, initial.baseline)) {
      clearBuilderDraft();
    } else if (!saveBuilderDraft(draft) && !draftWarned.current) {
      draftWarned.current = true;
      showToast(
        "This browser blocked saving, so edits won't survive a reload. Use 💾 Save Machine to keep a copy.",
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
    };
  }, []);

  // Say so when edits were restored, with a way back to the built machine.
  useEffect(() => {
    if (!initial.restored) return;
    setToast({
      message: "Restored the edits you hadn't built yet.",
      type: "success",
      undo: () => {
        setFormData(initial.baseline);
        setExportMetadata(DEFAULT_METADATA);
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
    const saved = saveTuringMachineSpec(spec);
    // Built and stored: the draft is no longer unsaved work. If storing
    // failed, keep the draft so the edits still survive a reload.
    if (saved) clearBuilderDraft();
    onBuildMachine(
      spec,
      saved
        ? undefined
        : "This browser blocked saving, so the machine won't be here after a reload. Use 💾 Save Machine in the Builder to keep a copy."
    );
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

  return (
    <div className="min-h-screen flex items-center justify-center p-3 sm:p-4 bg-gray-50 dark:bg-gray-900">
      <div className="w-full max-w-4xl shadow-xl rounded-2xl p-5 sm:p-8 space-y-6 bg-white dark:bg-gray-800">
        <div className="text-center space-y-4">
          <h1 className="text-2xl sm:text-3xl font-bold text-indigo-600 dark:text-indigo-400">
            🧮 Turing Machine Builder
          </h1>

          {/* Example Presets */}
          <div className="space-y-2">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Try these examples:
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => loadExample("binary-increment", "Binary Increment")}
                className="px-3 py-1 text-sm border rounded cursor-pointer border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                Binary Increment +1 (e.g., "101" → "110")
              </button>
              <button
                type="button"
                onClick={() => loadExample("infinite-loop", "Infinite Loop")}
                className="px-3 py-1 text-sm border rounded cursor-pointer border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                Infinite Loop (use Stop button!)
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* States */}
          <div className="space-y-3" role="group" aria-labelledby="states-label">
            <span id="states-label" className="block text-sm font-medium text-gray-900 dark:text-gray-100">
              States (Q)
            </span>
            <div className="flex flex-wrap gap-2">
              {formData.states.map((state, index) => (
                <div key={index} className="flex items-center">
                  <input
                    type="text"
                    value={state}
                    onChange={(e) => {
                      const newStates = [...formData.states];
                      newStates[index] = e.target.value;
                      setFormData((prev) => ({ ...prev, states: newStates }));
                    }}
                    aria-label={`State ${index + 1}`}
                    {...FORMAL_TEXT_PROPS}
                    className={`px-3 py-1 border rounded text-sm ${FIELD_COLORS}`}
                  />
                  <RemoveButton
                    label={`Remove state ${state || index + 1}`}
                    onClick={() => {
                      const newStates = formData.states.filter(
                        (_, i) => i !== index
                      );
                      setFormData((prev) => ({ ...prev, states: newStates }));
                    }}
                  />
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  setFormData((prev) => ({
                    ...prev,
                    states: [...prev.states, ""],
                  }))
                }
                className="px-3 py-1 border border-dashed rounded text-sm cursor-pointer border-gray-300 dark:border-gray-600 text-gray-500 dark:text-gray-400"
              >
                + Add State
              </button>
            </div>
          </div>

          {/* Input Alphabet */}
          <div className="space-y-3" role="group" aria-labelledby="sigma-label">
            <span id="sigma-label" className="block text-sm font-medium text-gray-900 dark:text-gray-100">
              Input Alphabet (Σ)
            </span>
            <div className="flex flex-wrap gap-2">
              {formData.inputAlphabet.map((symbol, index) => (
                <div key={index} className="flex items-center">
                  <input
                    type="text"
                    value={symbol}
                    onChange={(e) => {
                      const newAlphabet = [...formData.inputAlphabet];
                      newAlphabet[index] = e.target.value;
                      setFormData((prev) => ({
                        ...prev,
                        inputAlphabet: newAlphabet,
                      }));
                    }}
                    aria-label={`Input symbol ${index + 1}`}
                    {...FORMAL_TEXT_PROPS}
                    className={`px-3 py-1 border rounded text-sm w-12 text-center ${FIELD_COLORS}`}
                  />
                  <RemoveButton
                    label={`Remove input symbol ${symbol || index + 1}`}
                    onClick={() => {
                      const newAlphabet = formData.inputAlphabet.filter(
                        (_, i) => i !== index
                      );
                      setFormData((prev) => ({
                        ...prev,
                        inputAlphabet: newAlphabet,
                      }));
                    }}
                  />
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  setFormData((prev) => ({
                    ...prev,
                    inputAlphabet: [...prev.inputAlphabet, ""],
                  }))
                }
                className="px-3 py-1 border border-dashed rounded text-sm cursor-pointer border-gray-300 dark:border-gray-600 text-gray-500 dark:text-gray-400"
              >
                + Add Symbol
              </button>
            </div>
          </div>

          {/* Tape Alphabet */}
          <div className="space-y-3" role="group" aria-labelledby="gamma-label">
            <span id="gamma-label" className="block text-sm font-medium text-gray-900 dark:text-gray-100">
              Tape Alphabet (Γ)
            </span>
            <div className="flex flex-wrap gap-2">
              {formData.tapeAlphabet.map((symbol, index) => (
                <div key={index} className="flex items-center">
                  <input
                    type="text"
                    value={symbol}
                    onChange={(e) => {
                      const newAlphabet = [...formData.tapeAlphabet];
                      newAlphabet[index] = e.target.value;
                      setFormData((prev) => ({
                        ...prev,
                        tapeAlphabet: newAlphabet,
                      }));
                    }}
                    aria-label={`Tape symbol ${index + 1}`}
                    {...FORMAL_TEXT_PROPS}
                    className={`px-3 py-1 border rounded text-sm w-12 text-center ${FIELD_COLORS}`}
                  />
                  <RemoveButton
                    label={`Remove tape symbol ${symbol || index + 1}`}
                    onClick={() => {
                      const newAlphabet = formData.tapeAlphabet.filter(
                        (_, i) => i !== index
                      );
                      setFormData((prev) => ({
                        ...prev,
                        tapeAlphabet: newAlphabet,
                      }));
                    }}
                  />
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  setFormData((prev) => ({
                    ...prev,
                    tapeAlphabet: [...prev.tapeAlphabet, ""],
                  }))
                }
                className="px-3 py-1 border border-dashed rounded text-sm cursor-pointer border-gray-300 dark:border-gray-600 text-gray-500 dark:text-gray-400"
              >
                + Add Symbol
              </button>
            </div>
          </div>

          {/* Special States */}
          <div className="space-y-3" role="group" aria-labelledby="special-label">
            <span id="special-label" className="block text-sm font-medium text-gray-900 dark:text-gray-100">
              Special States
            </span>
            <div className="space-y-2">
              <div>
                <label htmlFor="start-state" className="block text-xs text-gray-500 dark:text-gray-400">
                  Start State
                </label>
                <select
                  id="start-state"
                  value={formData.startState}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      startState: e.target.value,
                    }))
                  }
                  className={`w-full px-3 py-1 border rounded text-sm ${FIELD_COLORS}`}
                >
                  {optionList(formData.states, formData.startState, "Q")}
                </select>
              </div>
              <div>
                <label htmlFor="accept-state" className="block text-xs text-gray-500 dark:text-gray-400">
                  Accept State
                </label>
                <input
                  id="accept-state"
                  type="text"
                  value={formData.acceptState}
                  {...FORMAL_TEXT_PROPS}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      acceptState: e.target.value,
                    }))
                  }
                  className={`w-full px-3 py-1 border rounded text-sm ${FIELD_COLORS}`}
                />
              </div>
              <div>
                <label htmlFor="reject-state" className="block text-xs text-gray-500 dark:text-gray-400">
                  Reject State
                </label>
                <input
                  id="reject-state"
                  type="text"
                  value={formData.rejectState}
                  {...FORMAL_TEXT_PROPS}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      rejectState: e.target.value,
                    }))
                  }
                  className={`w-full px-3 py-1 border rounded text-sm ${FIELD_COLORS}`}
                />
              </div>
              <div>
                <label htmlFor="blank-symbol" className="block text-xs text-gray-500 dark:text-gray-400">
                  Blank Symbol
                </label>
                <input
                  id="blank-symbol"
                  type="text"
                  value={formData.blankSymbol}
                  {...FORMAL_TEXT_PROPS}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      blankSymbol: e.target.value,
                    }))
                  }
                  className={`w-full px-3 py-1 border rounded text-sm ${FIELD_COLORS}`}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Transitions */}
        <div className="space-y-3" role="group" aria-labelledby="delta-label">
          <div className="flex flex-wrap justify-between items-center gap-3">
            <span id="delta-label" className="block text-sm font-medium text-gray-900 dark:text-gray-100">
              Transitions (δ)
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={addTransition}
                className="px-4 py-2 text-white rounded-lg text-sm cursor-pointer bg-indigo-600 hover:bg-indigo-700 transition-colors"
              >
                + Add Transition
              </button>
              {formData.transitions.length > 0 && (
                <button
                  type="button"
                  onClick={clearAllTransitions}
                  className="px-4 py-2 text-white rounded-lg text-sm cursor-pointer bg-red-600 hover:bg-red-700 transition-colors"
                >
                  Clear All Transitions
                </button>
              )}
            </div>
          </div>

          {/* Phones: two lines, (state × read) over → (next, write, move).
              sm and up: the original single line. */}
          {formData.transitions.length === 0 && (
            <p className="text-sm text-gray-500 dark:text-gray-400">
              No transitions yet. Add one for each state and symbol the machine
              should react to. A state and symbol with no transition rejects.
            </p>
          )}
          <div className="space-y-2 sm:max-h-60 sm:overflow-y-auto">
            {formData.transitions.map((transition, index) => (
              <div
                key={index}
                className="flex flex-col gap-2 p-3 border rounded sm:flex-row sm:items-center"
                style={{ borderColor: "var(--border-color)" }}
              >
                <div className="flex items-center gap-2 sm:contents">
                  <select
                    value={transition.fromState}
                    onChange={(e) =>
                      updateTransition(index, "fromState", e.target.value)
                    }
                    aria-label={`Transition ${index + 1}: current state`}
                    className={`min-w-0 flex-1 sm:flex-none px-2 py-1 border rounded text-sm ${FIELD_COLORS}`}
                  >
                    {optionList(formData.states, transition.fromState, "Q")}
                  </select>

                  <span className="w-4 shrink-0 text-center text-gray-500" aria-hidden="true">×</span>

                  <select
                    value={transition.readSymbol}
                    onChange={(e) =>
                      updateTransition(index, "readSymbol", e.target.value)
                    }
                    aria-label={`Transition ${index + 1}: read symbol`}
                    className={`w-16 shrink-0 px-2 py-1 border rounded text-sm text-center ${FIELD_COLORS}`}
                  >
                    {optionList(formData.tapeAlphabet, transition.readSymbol, "Γ")}
                  </select>

                  <div className="flex w-16 shrink-0 justify-end sm:w-auto sm:order-last">
                    <RemoveButton
                      label={`Remove transition ${index + 1}`}
                      onClick={() => removeTransition(index)}
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2 sm:contents">
                  <span className="w-4 shrink-0 text-center text-gray-500" aria-hidden="true">→</span>

                  <select
                    value={transition.toState}
                    onChange={(e) =>
                      updateTransition(index, "toState", e.target.value)
                    }
                    aria-label={`Transition ${index + 1}: next state`}
                    className={`min-w-0 flex-1 sm:flex-none px-2 py-1 border rounded text-sm ${FIELD_COLORS}`}
                  >
                    {optionList(formData.states, transition.toState, "Q")}
                  </select>

                  <select
                    value={transition.writeSymbol}
                    onChange={(e) =>
                      updateTransition(index, "writeSymbol", e.target.value)
                    }
                    aria-label={`Transition ${index + 1}: write symbol`}
                    className={`w-16 shrink-0 px-2 py-1 border rounded text-sm text-center ${FIELD_COLORS}`}
                  >
                    {optionList(formData.tapeAlphabet, transition.writeSymbol, "Γ")}
                  </select>

                  <select
                    value={transition.direction}
                    onChange={(e) =>
                      updateTransition(index, "direction", e.target.value)
                    }
                    aria-label={`Transition ${index + 1}: move direction`}
                    className={`w-16 shrink-0 px-2 py-1 border rounded text-sm text-center ${FIELD_COLORS}`}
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

        {/* Load Modal */}
        {showLoadModal && (
          <div
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={cancelLoad}
          >
            <div
              ref={loadDialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="load-dialog-title"
              className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-md max-h-full overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3
                    id="load-dialog-title"
                    className="text-lg font-semibold text-gray-900 dark:text-gray-100"
                  >
                    Load Turing Machine
                  </h3>
                  <button
                    type="button"
                    onClick={cancelLoad}
                    aria-label="Close"
                    className="inline-flex items-center justify-center size-8 pointer-coarse:size-11 rounded-lg cursor-pointer text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:text-gray-300 dark:hover:bg-gray-700"
                  >
                    ✕
                  </button>
                </div>

                <div
                  className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                    isDragOver
                      ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                      : "border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500"
                  }`}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                >
                  <div className="text-6xl mb-4" aria-hidden="true">📁</div>
                  <p className="text-gray-600 dark:text-gray-400 mb-4">
                    {isDragOver
                      ? "Drop your JSON file here..."
                      : "Drag and drop a JSON file here, or click to browse"}
                  </p>
                  <button
                    type="button"
                    data-autofocus
                    onClick={triggerFileLoad}
                    className="px-6 py-3 text-white rounded-lg font-medium cursor-pointer bg-blue-600 hover:bg-blue-700 transition-colors"
                  >
                    Choose JSON File
                  </button>
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <button
                    type="button"
                    onClick={cancelLoad}
                    className="px-4 py-2 text-gray-600 dark:text-gray-400 rounded-lg text-sm cursor-pointer border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  >
                    Cancel
                  </button>
                </div>

                {/* Hidden file input */}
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
          </div>
        )}

        {/* Save Modal */}
        {showSaveModal && (
          <div
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={cancelSave}
          >
            <div
              ref={saveDialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="save-dialog-title"
              className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-md max-h-full overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* A form, so Enter in either field saves */}
              <form
                className="space-y-4"
                onSubmit={(e) => {
                  e.preventDefault();
                  performDownload();
                }}
              >
                <div className="flex justify-between items-center">
                  <h3
                    id="save-dialog-title"
                    className="text-lg font-semibold text-gray-900 dark:text-gray-100"
                  >
                    Save Turing Machine
                  </h3>
                  <button
                    type="button"
                    onClick={cancelSave}
                    aria-label="Close"
                    className="inline-flex items-center justify-center size-8 pointer-coarse:size-11 rounded-lg cursor-pointer text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:text-gray-300 dark:hover:bg-gray-700"
                  >
                    ✕
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <label
                      htmlFor="export-name"
                      className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
                    >
                      Machine Name
                    </label>
                    <input
                      id="export-name"
                      type="text"
                      value={exportMetadata.name}
                      maxLength={200}
                      onChange={(e) =>
                        setExportMetadata((prev) => ({
                          ...prev,
                          name: e.target.value,
                        }))
                      }
                      className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${FIELD_COLORS}`}
                      placeholder="Enter machine name"
                      autoFocus
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="export-description"
                      className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
                    >
                      Description
                    </label>
                    <input
                      id="export-description"
                      type="text"
                      value={exportMetadata.description}
                      maxLength={1000}
                      onChange={(e) =>
                        setExportMetadata((prev) => ({
                          ...prev,
                          description: e.target.value,
                        }))
                      }
                      className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${FIELD_COLORS}`}
                      placeholder="Enter description"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <button
                    type="button"
                    onClick={cancelSave}
                    className="px-4 py-2 text-gray-600 dark:text-gray-400 rounded-lg text-sm cursor-pointer border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-white rounded-lg text-sm cursor-pointer bg-green-700 hover:bg-green-800 transition-colors"
                  >
                    💾 Save JSON
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Build blockers: shown after a Build attempt, updated live as fixed */}
        {showErrors && errors.length > 0 && (
          <div
            ref={errorsRef}
            tabIndex={-1}
            role="alert"
            aria-labelledby="build-errors-title"
            className="rounded-lg border p-4 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 border-red-200 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200"
          >
            <p id="build-errors-title" className="font-semibold mb-2">
              ❌ Fix {errors.length === 1 ? "this" : `these ${errors.length} problems`} before building:
            </p>
            <ul className="list-disc ps-5 space-y-1 break-words">
              {errors.slice(0, 12).map((error, i) => (
                <li key={i}>{error}</li>
              ))}
            </ul>
            {errors.length > 12 && (
              <p className="mt-2">…and {errors.length - 12} more.</p>
            )}
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:justify-center gap-3 sm:gap-4">
          <button
            type="button"
            onClick={buildTuringMachine}
            className="px-6 py-3 text-white rounded-lg font-medium cursor-pointer bg-indigo-600 hover:bg-indigo-700 transition-colors"
          >
            Build Turing Machine
          </button>
          <button
            type="button"
            onClick={openLoadModal}
            className="px-6 py-3 text-white rounded-lg font-medium cursor-pointer bg-blue-600 hover:bg-blue-700 transition-colors"
          >
            📁 Load Machine
          </button>
          <button
            type="button"
            onClick={openSaveModal}
            className="px-6 py-3 text-white rounded-lg font-medium cursor-pointer bg-green-700 hover:bg-green-800 transition-colors"
          >
            💾 Save Machine
          </button>
        </div>

        <PromotionSection />

        {/* Toast Notification: the live region stays mounted so screen
            readers announce each new message. */}
        <div
          aria-live="polite"
          className="pointer-events-none fixed top-4 inset-x-4 sm:left-auto sm:right-4 z-50 flex justify-end"
        >
          {toast && (
            <div
              role={toast.type === "error" ? "alert" : "status"}
              className={`pointer-events-auto px-5 py-4 rounded-lg shadow-lg flex items-center gap-3 w-full sm:w-auto sm:min-w-80 max-w-md text-white ${
                toast.type === "success" ? "bg-green-700" : "bg-red-600"
              }`}
            >
              <div className="text-xl" aria-hidden="true">
                {toast.type === "success" ? "✅" : "❌"}
              </div>
              <p className="flex-1 min-w-0 font-medium break-words">
                {toast.message}
              </p>
              {toast.undo && (
                <button
                  type="button"
                  onClick={toast.undo}
                  className="shrink-0 px-3 py-1 rounded-md font-semibold cursor-pointer bg-white/15 hover:bg-white/25"
                >
                  Undo
                </button>
              )}
              <button
                type="button"
                onClick={hideToast}
                aria-label="Dismiss"
                className="shrink-0 inline-flex items-center justify-center size-8 rounded-md cursor-pointer text-white/90 hover:text-white hover:bg-white/15"
              >
                ✕
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
