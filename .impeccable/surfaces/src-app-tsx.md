---
version: 1
slug: "src-app-tsx"
primary_target: "src/App.tsx"
related_targets: ["src/components/TuringMachineSpec.tsx","src/index.css"]
---

# Surface brief: the app (Builder + Simulator)

Scope: the whole single-page app, both views (src/App.tsx, src/components/TuringMachineSpec.tsx, src/index.css). Visitor mode: Operate.

Audience and job: students build a machine from the formal definition and test it; educators project the Simulator and step through runs. Constraints: client-only, JSON format stable, formal notation visible, must read on a lecture projector and on a 375px phone, light and dark follow the OS. The user asked for a redesign that looks sleek and not AI-made; emoji are removed.

Memorable moment: the Builder reads as the textbook's Definition with blanks to fill in; the Simulator's tape is a captioned figure whose caption narrates the current δ move.

Unresolved: none.

## Direction contract

THESIS: The machine is set like a figure in the course text: the Builder is the textbook definition of a Turing machine with its blanks filled in, the Simulator is Figure 1 with a live caption. It refuses the gray SaaS card with coloured buttons and emoji.

OWN-WORLD: White paper ground, near-black ink, hairline 1px ink rules (booktabs: top, mid, bottom; no vertical rules, no cards, no shadows inside the page). STIX Two Text for everything, math set italic with real subscripts (q₀ as q<sub>0</sub>). One link blue for links and secondary actions; red pencil for the head marker and for errors only; a muted green for accepted. Square tape cells with shared 1.5px ink borders. Buttons square-cornered: ink-filled primary, hairline secondary. Dark: ink-black paper, warm off-white ink.

STORY: The visitor sees the tuple exactly as taught, fills each set in place, writes δ as a table, builds, and watches the head walk the tape while the caption states the configuration and the move. They believe it matches the book; they step, run, stop, reset, load and save machines.

FIRST VIEWPORT: Top bar: small-caps wordmark left, Builder / Simulator tabs as underlined text, Load / Save at right, 1px rule below. Builder: machine title, an example line, then "Definition." with the seven numbered clauses, each with its inputs inline; δ as a ruled table; primary "Build machine" button. Simulator: title and lede, the tuple as one display-math line, the tape figure between two rules with the red caret labelled by state and a caption, then the control row (input field, Step, Run/Stop, Reset, speed).

FORM: Textbook Figure, my own top-ranked grounded candidate (position 1 of 7, the pick card), chosen by the user over the rolled Departure Board. seed:7b59626dd1e97dfd

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
