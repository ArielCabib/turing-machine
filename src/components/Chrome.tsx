import type { ReactNode } from "react";

// Drawn icons, one stroke weight, sized to the text they sit beside.
export function Icon({ name, className = "" }: { name: "x" | "plus"; className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      width="1em"
      height="1em"
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    >
      {name === "x" ? <path d="M4 4l8 8M12 4l-8 8" /> : <path d="M8 3v10M3 8h10" />}
    </svg>
  );
}

export type View = "builder" | "simulator";

/**
 * The running head of every view: the product's name, the two views as
 * tabs, and the view's own file actions at the right.
 */
export function TopBar({
  view,
  onSelect,
  actions,
}: {
  view: View;
  onSelect: (view: View) => void;
  actions?: ReactNode;
}) {
  const tab = (id: View, label: string) => (
    <button
      type="button"
      onClick={() => onSelect(id)}
      aria-current={view === id ? "page" : undefined}
      className={`relative h-full px-0.5 cursor-pointer ${
        view === id
          ? "text-[var(--ink)] after:absolute after:inset-x-0 after:-bottom-px after:h-[2px] after:bg-[var(--ink)]"
          : "text-[var(--ink-soft)] hover:text-[var(--ink)]"
      }`}
    >
      {label}
    </button>
  );

  return (
    // Phones: name and file actions on one row, the view tabs below.
    <header className="border-b border-[var(--rule)]">
      <div className="measure flex flex-wrap items-stretch gap-x-4 sm:gap-x-8">
        <span className="small-caps flex h-12 items-center text-[0.94rem] font-semibold whitespace-nowrap sm:h-14">
          Turing Machine Simulator
        </span>
        <nav aria-label="Views" className="order-last flex h-11 w-full items-stretch gap-6 sm:order-none sm:h-14 sm:w-auto">
          {tab("builder", "Builder")}
          {tab("simulator", "Simulator")}
        </nav>
        <div className="ms-auto flex h-12 items-center gap-4 sm:h-14">{actions}</div>
      </div>
    </header>
  );
}

/** One line of the definition: its number, its statement, then its blanks. */
export function Clause({
  n,
  statement,
  children,
  labelId,
  wide = false,
}: {
  n: number;
  statement: ReactNode;
  children: ReactNode;
  labelId: string;
  /** Put the blanks under the statement at full width (the δ table). */
  wide?: boolean;
}) {
  return (
    <li
      role="group"
      aria-labelledby={labelId}
      className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-2 gap-y-2.5 py-4 md:grid-cols-[1.75rem_minmax(0,19rem)_minmax(0,1fr)] md:gap-x-6"
    >
      <span className="tabular text-[var(--ink-soft)]">{n}.</span>
      <p id={labelId} className={`text-pretty ${wide ? "md:col-[2/4]" : ""}`}>
        {statement}
      </p>
      <div className={wide ? "col-start-2 md:col-[2/4]" : "col-start-2 md:col-start-3"}>
        {children}
      </div>
    </li>
  );
}

/** Remove control: the drawn × stays small, the hit area grows on touch. */
export function RemoveButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="inline-flex shrink-0 items-center justify-center size-7 pointer-coarse:size-11 rounded-[2px] cursor-pointer text-[var(--ink-faint)] hover:text-[var(--pencil)] transition-colors"
    >
      <Icon name="x" className="text-[0.94rem]" />
    </button>
  );
}

/**
 * A state name as the book sets it: italic, trailing digits as a subscript
 * (q0 → q₀). Display only; fields keep the literal name.
 */
export function StateName({ name, className = "" }: { name: string; className?: string }) {
  const m = /^([A-Za-z]+)(\d+)$/.exec(name);
  return (
    <i className={className}>
      {m ? (
        <>
          {m[1]}
          <sub>{m[2]}</sub>
        </>
      ) : (
        name
      )}
    </i>
  );
}

/** A set of state names: {q₀, q₁, …}. */
export function StateSet({ names }: { names: Iterable<string> }) {
  const list = Array.from(names);
  return (
    <>
      {"{"}
      {list.map((n, i) => (
        <span key={i}>
          {i > 0 && ", "}
          <StateName name={n} />
        </span>
      ))}
      {"}"}
    </>
  );
}
