# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Students** in theory-of-computation / automata courses, building Turing machines from a formal definition and checking that they behave as intended (homework, exam prep, self-study).
- **Educators** demonstrating Turing machines live in lectures and sharing machines with students.

Both audiences matter equally. Most use today is on a laptop browser, but the app must also hold up when projected in a lecture hall and when a student opens it on a phone.

## Product Purpose

Turing Machine Simulator lets someone define a Turing machine exactly as it is written on paper, then watch it run on concrete inputs straight away. Success means a student can go from a textbook definition to a working, testable machine in minutes. It also means an educator can load a machine and step through it in front of a class with no setup.

## Positioning

- **Formal-definition fidelity:** machines are written as the textbook tuple: states Q, input alphabet Σ, tape alphabet Γ, transition function δ, start state q0, accept and reject states, and a blank symbol. What you build is what's taught.
- **Instant testing:** building a machine leads straight to the simulator, which already has random test inputs drawn from Σ. You can step or run it and watch the tape and head move.
- **Portable JSON machines:** a machine is a plain JSON file that can be exported, shared, dropped back in and contributed to the project.
- **Zero friction:** free, no account, runs entirely in the browser, and your work persists locally.

## Operating Context

- Two views: the **Builder** (edit the tuple and the δ transition list) and the **Simulator** (tape, head, current state, step count, status, Step / Run / Stop, and a speed control).
- Machines move as JSON files: you can import one by file picker or drag-and-drop, export it with a name and description, and load the shipped examples.
- In lectures, an educator projects the Simulator and steps through a run so the room can follow the head and state.
- Students iterate: edit δ, rebuild, re-test against inputs, and repeat.
- Community loop: share a machine or suggest a feature by email, or contribute on GitHub.

## Capabilities and Constraints

- **Client-only, no backend.** It is a static site with no accounts and no server. Persistence is localStorage: `turingMachineSpec` holds the last built machine, and `turingMachineDraft` autosaves Builder edits that haven't been built yet (cleared on a successful Build). Stack: Vite + React + TypeScript + Tailwind.
- **The JSON format is stable.** The spec shape (`Q`, `Sigma`, `Gamma` as arrays; `delta` as state → symbol → `{nextState, write, move}`; `q0`, `qAccept`, `qReject`, `blank`; optional `metadata` with `name`, `description`, `exportedAt`) must stay compatible with existing files, including the shipped examples.
- **Formal notation stays visible.** Q, Σ, Γ, δ, and the q0 / qAccept / qReject terms remain in the UI; the product does not hide the formalism behind friendlier labels.
- **Machine semantics** (from `src/lib/tm.ts`): the moves are L, R and S (stay), and the tape grows with blanks in either direction. A missing transition is an implicit reject. Input characters must belong to Σ, and the blank symbol must not be in Σ. A machine may never halt, so Stop must always be reachable during a run.
- **Personal open-source project:** one maintainer, public on GitHub (`ArielCabib/turing-machine`), and contributions arrive through GitHub and email.
- Live at https://turing-machine.arielcabib.com/.

## Brand Commitments

- Product name: **Turing Machine Simulator**. "Builder" names the editing view, not the product.
- Voice: direct and friendly, written in the first person by the maintainer (for example, "I'd love to see your creations").

## Evidence on Hand

- Example machines: `public/binary-increment.json` (Binary Increment +1) and `public/infinite-loop.json` (Infinite Loop, which demonstrates Stop).
- Favicon: `public/logo.ico`.
- There are no testimonials, usage numbers, adopting courses or press. Future work must not invent any.

## Product Principles

1. **Match the textbook.** When notation or behaviour has to choose between convenience and the formal definition, follow the formal definition.
2. **From definition to running tape in one move.** Never put setup, sign-up or configuration between a built machine and watching it execute.
3. **The run must be legible.** The tape, head position, current state and step count must be readable at a glance, from the back of a lecture hall as well as on a phone.
4. **Machines are files people own.** Keep the JSON format stable, portable and human-readable; anything a user builds can leave the app and come back intact.
5. **Stay small and free.** No backend, no accounts, maintainable by one person.

## Accessibility & Inclusion

- Readability under projection: tape symbols, the active cell and state labels need strong contrast and size when shown on a classroom projector.
- Must work on phone-sized screens for both the Builder and the Simulator.
- Formal symbols (Σ, Γ, δ, □) must render reliably and stay distinguishable.
