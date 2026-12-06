import { type TuringMachineSpec } from "./tm";
import {
  formToSpec,
  parseMachineJson,
  specToJson,
  type MachineForm,
} from "./tm-spec-io";

export const STORAGE_KEY = "turingMachineSpec";

// localStorage can be missing or throw (storage disabled, private modes,
// quota exceeded), so every call here is guarded and reports instead of
// throwing.

export interface StoredMetadata {
  name: string;
  description: string;
}

/**
 * Returns false when the browser refused to store the machine. The name and
 * description ride along in the file format's optional metadata.
 */
export function saveTuringMachineSpec(spec: TuringMachineSpec, metadata?: StoredMetadata): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...specToJson(spec), metadata }));
    return true;
  } catch (error) {
    console.error("Failed to save Turing Machine spec:", error);
    return false;
  }
}

/** The last built machine with its name and description, if stored. */
export function getStoredMachine(): {
  spec: TuringMachineSpec;
  metadata: Partial<StoredMetadata> | null;
} | null {
  let stored: string | null;
  try {
    stored = localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
  if (!stored) return null;

  try {
    const parsed = parseMachineJson(JSON.parse(stored));
    return { spec: formToSpec(parsed.form), metadata: parsed.metadata };
  } catch (error) {
    console.error("Ignoring unreadable stored Turing Machine spec:", error);
    return null;
  }
}

export function getTuringMachineSpec(): TuringMachineSpec | null {
  return getStoredMachine()?.spec ?? null;
}

export function clearTuringMachineSpec() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing stored that we can reach; nothing to clear.
  }
}

// ---------------------------------------------------------------------------
// Builder draft: in-progress edits, autosaved as you type. Kept apart from
// the built machine above so a half-finished machine never replaces a
// working one. Stored as Builder form data, not machine JSON, because a
// draft may hold things JSON δ can't (two rows for the same state/symbol).

export const DRAFT_KEY = "turingMachineDraft";

export interface BuilderDraft {
  form: MachineForm;
  metadata: { name: string; description: string };
}

const isStringList = (v: unknown): v is string[] =>
  Array.isArray(v) && v.every((x) => typeof x === "string");

function isMachineForm(v: unknown): v is MachineForm {
  if (typeof v !== "object" || v === null) return false;
  const f = v as Record<string, unknown>;
  return (
    isStringList(f.states) &&
    isStringList(f.inputAlphabet) &&
    isStringList(f.tapeAlphabet) &&
    ["blankSymbol", "startState", "acceptState", "rejectState"].every(
      (k) => typeof f[k] === "string"
    ) &&
    Array.isArray(f.transitions) &&
    f.transitions.every((t) => {
      if (typeof t !== "object" || t === null) return false;
      const r = t as Record<string, unknown>;
      return (
        ["fromState", "readSymbol", "toState", "writeSymbol"].every(
          (k) => typeof r[k] === "string"
        ) && ["L", "R", "S"].includes(r.direction as string)
      );
    })
  );
}

export function saveBuilderDraft(draft: BuilderDraft): boolean {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    return true;
  } catch {
    return false;
  }
}

export function getBuilderDraft(): BuilderDraft | null {
  try {
    const stored = localStorage.getItem(DRAFT_KEY);
    if (!stored) return null;
    const data = JSON.parse(stored) as Record<string, unknown>;
    const meta = data?.metadata as Record<string, unknown> | undefined;
    if (!isMachineForm(data?.form)) return null;
    return {
      form: data.form,
      metadata: {
        name: typeof meta?.name === "string" ? meta.name : "",
        description: typeof meta?.description === "string" ? meta.description : "",
      },
    };
  } catch {
    return null;
  }
}

export function clearBuilderDraft() {
  try {
    localStorage.removeItem(DRAFT_KEY);
  } catch {
    // Storage unreachable; nothing to clear.
  }
}
