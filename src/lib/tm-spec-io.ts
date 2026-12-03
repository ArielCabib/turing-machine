import {
  splitSymbols,
  type Direction,
  type Transition,
  type TuringMachineSpec,
} from "./tm";

// The Builder edits a machine as flat lists; this is that shape.
export interface TransitionRow {
  fromState: string;
  readSymbol: string;
  toState: string;
  writeSymbol: string;
  direction: Direction;
}

export interface MachineForm {
  states: string[];
  inputAlphabet: string[];
  tapeAlphabet: string[];
  blankSymbol: string;
  startState: string;
  acceptState: string;
  rejectState: string;
  transitions: TransitionRow[];
}

export interface MachineMetadata {
  name?: string;
  description?: string;
}

export interface ParsedMachine {
  form: MachineForm;
  metadata: MachineMetadata | null;
}

// Machine files are small; anything bigger is almost certainly the wrong file.
export const MAX_MACHINE_FILE_BYTES = 1024 * 1024;

const DIRECTIONS: readonly Direction[] = ["L", "R", "S"];

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

// Hand-written files sometimes use numbers for symbols ([0, 1]); accept them as text.
function asSymbol(v: unknown): string | null {
  if (typeof v === "string") return v;
  if (typeof v === "number" && Number.isFinite(v)) return String(v);
  return null;
}

function readList(obj: Record<string, unknown>, key: string, what: string): string[] {
  const value = obj[key];
  if (value === undefined) throw new Error(`The file has no “${key}” (${what}).`);
  if (!Array.isArray(value)) throw new Error(`“${key}” (${what}) must be a list.`);
  return value.map((item, i) => {
    const s = asSymbol(item);
    if (s === null) throw new Error(`“${key}” item ${i + 1} must be text.`);
    return s;
  });
}

function readOptionalText(obj: Record<string, unknown>, key: string, fallback: string): string {
  const value = obj[key];
  if (value === undefined || value === null) return fallback;
  const s = asSymbol(value);
  if (s === null) throw new Error(`“${key}” must be text.`);
  return s;
}

/**
 * Turn parsed JSON into Builder form data, or throw an Error whose message
 * says what is wrong with the file. It checks shape only; whether the
 * machine is formally valid is validateMachine's job, so a half-finished
 * machine can still be loaded and fixed.
 */
export function parseMachineJson(data: unknown): ParsedMachine {
  if (!isRecord(data)) {
    throw new Error("This isn't a machine file: expected a JSON object with Q, Sigma, Gamma and delta.");
  }

  const states = readList(data, "Q", "the states");
  const inputAlphabet = readList(data, "Sigma", "the input alphabet Σ");
  const tapeAlphabet = readList(data, "Gamma", "the tape alphabet Γ");

  if (data.delta === undefined) throw new Error("The file has no “delta” (the transition function δ).");
  if (!isRecord(data.delta)) throw new Error("“delta” (δ) must be an object of states.");

  const transitions: TransitionRow[] = [];
  for (const [fromState, row] of Object.entries(data.delta)) {
    if (!isRecord(row)) throw new Error(`δ(${fromState}, …) must be an object of symbols.`);
    for (const [readSymbol, t] of Object.entries(row)) {
      const where = `δ(${fromState}, ${readSymbol})`;
      if (!isRecord(t)) throw new Error(`${where} must be an object with nextState, write and move.`);
      const toState = asSymbol(t.nextState);
      const writeSymbol = asSymbol(t.write);
      if (toState === null) throw new Error(`${where} has no nextState.`);
      if (writeSymbol === null) throw new Error(`${where} has no write symbol.`);
      if (!DIRECTIONS.includes(t.move as Direction)) {
        throw new Error(`${where} moves “${String(t.move)}”; expected L, R or S.`);
      }
      transitions.push({ fromState, readSymbol, toState, writeSymbol, direction: t.move as Direction });
    }
  }

  let metadata: MachineMetadata | null = null;
  if (isRecord(data.metadata)) {
    metadata = {
      name: typeof data.metadata.name === "string" ? data.metadata.name : undefined,
      description: typeof data.metadata.description === "string" ? data.metadata.description : undefined,
    };
  }

  return {
    form: {
      states,
      inputAlphabet,
      tapeAlphabet,
      blankSymbol: readOptionalText(data, "blank", "□"),
      startState: readOptionalText(data, "q0", ""),
      acceptState: readOptionalText(data, "qAccept", ""),
      rejectState: readOptionalText(data, "qReject", ""),
      transitions,
    },
    metadata,
  };
}

/** Parse JSON text from a file; the thrown message is ready to show. */
export function parseMachineText(text: string): ParsedMachine {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error("This file isn't valid JSON.");
  }
  return parseMachineJson(data);
}

export function formToSpec(form: MachineForm): TuringMachineSpec {
  const delta: Record<string, Partial<Record<string, Transition>>> = {};
  for (const t of form.transitions) {
    (delta[t.fromState] ??= {})[t.readSymbol] = {
      nextState: t.toState,
      write: t.writeSymbol,
      move: t.direction,
    };
  }
  return {
    Q: new Set(form.states),
    Sigma: new Set(form.inputAlphabet),
    Gamma: new Set(form.tapeAlphabet),
    delta,
    q0: form.startState,
    qAccept: form.acceptState,
    qReject: form.rejectState,
    blank: form.blankSymbol,
  };
}

export function specToJson(spec: TuringMachineSpec) {
  return {
    Q: Array.from(spec.Q),
    Sigma: Array.from(spec.Sigma),
    Gamma: Array.from(spec.Gamma),
    delta: spec.delta,
    q0: spec.q0,
    qAccept: spec.qAccept,
    qReject: spec.qReject,
    blank: spec.blank,
  };
}

const q = (s: string) => `“${s}”`;

function checkList(list: string[], name: string, noun: string, errors: string[]) {
  const seen = new Set<string>();
  list.forEach((item, i) => {
    if (item.trim() === "") errors.push(`${name}: ${noun} ${i + 1} is empty.`);
    else if (seen.has(item)) errors.push(`${name}: ${q(item)} appears more than once.`);
    seen.add(item);
  });
}

/**
 * Check the machine against the formal definition. Returns plain-language
 * problems; an empty list means it can be built.
 */
export function validateMachine(form: MachineForm): string[] {
  const errors: string[] = [];
  const Q = new Set(form.states);
  const Sigma = new Set(form.inputAlphabet);
  const Gamma = new Set(form.tapeAlphabet);

  if (form.states.length === 0) errors.push("Q needs at least one state.");
  checkList(form.states, "Q", "state", errors);
  checkList(form.inputAlphabet, "Σ", "symbol", errors);
  checkList(form.tapeAlphabet, "Γ", "symbol", errors);

  for (const s of form.inputAlphabet) {
    if (s.trim() === "") continue;
    if (splitSymbols(s).length !== 1) {
      errors.push(`Σ: ${q(s)} must be a single character, because inputs are read one character at a time.`);
    }
    if (!Gamma.has(s)) errors.push(`Σ: ${q(s)} must also be in Γ (Σ ⊆ Γ).`);
  }

  if (form.blankSymbol === "") errors.push("The blank symbol is empty.");
  else {
    if (!Gamma.has(form.blankSymbol)) errors.push(`The blank symbol ${q(form.blankSymbol)} must be in Γ.`);
    if (Sigma.has(form.blankSymbol)) errors.push(`The blank symbol ${q(form.blankSymbol)} must not be in Σ.`);
  }

  const special: Array<[string, string]> = [
    ["Start state", form.startState],
    ["Accept state", form.acceptState],
    ["Reject state", form.rejectState],
  ];
  for (const [label, value] of special) {
    if (value === "") errors.push(`${label} is empty.`);
    else if (!Q.has(value)) errors.push(`${label} ${q(value)} isn't in Q.`);
  }
  if (form.acceptState !== "" && form.acceptState === form.rejectState) {
    errors.push("The accept and reject states must be different.");
  }

  const firstRowFor = new Map<string, number>();
  form.transitions.forEach((t, i) => {
    const n = `Transition ${i + 1}`;
    if (!Q.has(t.fromState)) errors.push(`${n}: current state ${q(t.fromState)} isn't in Q.`);
    if (!Gamma.has(t.readSymbol)) errors.push(`${n}: read symbol ${q(t.readSymbol)} isn't in Γ.`);
    if (!Q.has(t.toState)) errors.push(`${n}: next state ${q(t.toState)} isn't in Q.`);
    if (!Gamma.has(t.writeSymbol)) errors.push(`${n}: write symbol ${q(t.writeSymbol)} isn't in Γ.`);
    const key = JSON.stringify([t.fromState, t.readSymbol]);
    const first = firstRowFor.get(key);
    if (first === undefined) firstRowFor.set(key, i);
    else {
      errors.push(
        `Transitions ${first + 1} and ${i + 1} both define δ(${t.fromState}, ${t.readSymbol}); δ allows one move per state and symbol.`
      );
    }
  });

  return errors;
}

export function specToForm(spec: TuringMachineSpec): MachineForm {
  return parseMachineJson(specToJson(spec)).form;
}
