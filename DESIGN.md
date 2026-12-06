---
name: Turing Machine Simulator
description: Build a Turing machine from its formal definition and watch it run.
colors:
  paper: "#ffffff"
  paper-tint: "#f4f4f1"
  ink: "#1a1a1a"
  ink-soft: "#545454"
  ink-faint: "#767676"
  rule-faint: "#dcdcd7"
  field-edge: "#6b6b6b"
  link: "#1f4fa8"
  link-hover: "#163b80"
  pencil: "#b3261e"
  accepted: "#2d6a3e"
  selection: "#cfdcf5"
  paper-dark: "#161616"
  paper-tint-dark: "#222221"
  ink-dark: "#ecebe6"
  ink-soft-dark: "#b0afa9"
  ink-faint-dark: "#8f8e89"
  rule-faint-dark: "#3a3a38"
  field-edge-dark: "#a3a29c"
  link-dark: "#93b3ff"
  link-hover-dark: "#b9cdff"
  pencil-dark: "#ff7b6f"
  accepted-dark: "#7fc99b"
  selection-dark: "#2c3f66"
typography:
  display:
    fontFamily: "STIX Two Text Variable, STIX Two Text, Cambria Math, Georgia, serif"
    fontSize: "2.15rem"
    fontWeight: 600
    lineHeight: 1.25
  tape-symbol:
    fontFamily: "STIX Two Text Variable, STIX Two Text, Cambria Math, Georgia, serif"
    fontSize: "2.5rem"
    fontWeight: 400
    lineHeight: 1
  title:
    fontFamily: "STIX Two Text Variable, STIX Two Text, Cambria Math, Georgia, serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.25
  body:
    fontFamily: "STIX Two Text Variable, STIX Two Text, Cambria Math, Georgia, serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.55
  caption:
    fontFamily: "STIX Two Text Variable, STIX Two Text, Cambria Math, Georgia, serif"
    fontSize: "0.94rem"
    fontWeight: 400
    lineHeight: 1.55
  wordmark:
    fontFamily: "STIX Two Text Variable, STIX Two Text, Cambria Math, Georgia, serif"
    fontSize: "0.94rem"
    fontWeight: 600
    letterSpacing: "0.04em"
    fontFeature: "smcp"
rounded:
  sm: "2px"
spacing:
  measure: "60rem"
  gutter-sm: "1.25rem"
  gutter: "2rem"
  clause: "1rem"
  section: "2rem"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.sm}"
    padding: "0 1.1rem"
    height: "2.5rem"
  button-primary-hover:
    backgroundColor: "{colors.ink-soft}"
    textColor: "{colors.paper}"
  button-secondary:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "0 1.1rem"
    height: "2.5rem"
  button-secondary-hover:
    backgroundColor: "{colors.paper-tint}"
  button-stop:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.pencil}"
    rounded: "{rounded.sm}"
    padding: "0 1.1rem"
    height: "2.5rem"
  button-quiet:
    textColor: "{colors.link}"
    height: "2rem"
  button-quiet-hover:
    textColor: "{colors.link-hover}"
  field:
    backgroundColor: "{colors.paper-tint}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "0.2rem 0.55rem"
    height: "2.25rem"
  tape-cell:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.tape-symbol}"
    size: "4.5rem"
  dialog:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "1.5rem"
    width: "28rem"
  toast:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    padding: "0.75rem 1.25rem"
    width: "32rem"
  toast-error:
    backgroundColor: "{colors.pencil}"
    textColor: "{colors.paper}"
---

# Design System: Turing Machine Simulator

## Overview

**Creative North Star: "Textbook Figure"**

The machine is set like a figure in the course text. The Builder is the textbook's Definition of a Turing machine with its blanks waiting to be filled; the Simulator is Figure 1, a ruled tape with a red-pencil read-head and a caption that narrates the configuration and the next δ move. Everything is white paper, near-black ink and hairline rules, typeset in one serif that also carries the mathematics.

Density is that of a well-set page: a single text block (60rem measure), generous vertical rhythm, and structure drawn with booktabs rules and whitespace rather than boxes. Colour is almost absent. Link blue marks what is clickable and quiet; red pencil marks the head and mistakes; green marks an accepted run. Depth exists only for things that genuinely float above the page: dialogs and the toast.

It refuses the gray SaaS card with coloured buttons and emoji. Nothing is decorated for its own sake; every mark on the page is something a textbook would print. Light and dark both follow the OS: dark is ink-black paper with warm off-white ink.

**Key Characteristics:**
- One face, STIX Two Text, for prose, labels and math alike.
- States set italic with real subscripts (q₀); symbols upright.
- Booktabs rules (1.5px heavy, 1px mid); no vertical table rules, no cards.
- Square tape cells sharing 1.5px ink borders; the head cell circled in red pencil.
- Numbered captions ("Table 1.", "Figure 1.") that narrate state, not decorate it.
- Square corners (2px) everywhere a corner shows.

## Colors

A monochrome ink-on-paper palette with three small, semantic marks of colour: link blue, red pencil and accepted green.

### Primary
- **Ink** (light #1a1a1a, dark #ecebe6): all text, every rule (booktabs and tape borders are drawn in ink), the primary button's fill, the success toast's fill, the speed thumb.

### Secondary
- **Link Blue** (light #1f4fa8, dark #93b3ff; hover #163b80 / #b9cdff): links, quiet text actions (Load, Save, Add state, Add transition), the suggested inputs, and the focus outline on every control.

### Tertiary
- **Red Pencil** (light #b3261e, dark #ff7b6f): the read-head (its state label, caret and the 2.5px outline on the head cell), the Stop button, invalid fields, the build-error note, the rejected status line and the error toast. Nothing else.
- **Accepted Green** (light #2d6a3e, dark #7fc99b): the status line when a run halts in the accept state. Nothing else.

### Neutral
- **Paper** (light #ffffff, dark #161616): the page, tape cells, dialogs, secondary buttons.
- **Paper Tint** (light #f4f4f1, dark #222221): the fill of every field (the definition's blanks) and the secondary button's hover.
- **Soft Ink** (light #545454, dark #b0afa9): captions, ledes, inactive tabs, clause numbers, field placeholders, the speed track, primary hover.
- **Faint Ink** (light #767676, dark #8f8e89): blank tape symbols, remove (×) controls at rest, disabled button text.
- **Faint Rule** (light #dcdcd7, dark #3a3a38): the δ table's row dividers, the footer's top rule, disabled button borders.
- **Field Edge** (light #6b6b6b, dark #a3a29c): the 1.5px bottom rule of a field at rest; it darkens to ink on hover.
- **Selection** (light #cfdcf5, dark #2c3f66): text selection.

### Named Rules
**The Red Pencil Rule.** Red pencil marks the read-head, Stop, and errors (plus the hover of a remove control). It is never decoration, never a heading, never an accent. If something red is neither the head, a mistake, a removal nor stopping a run, it is wrong.

**The Ink Is The Rule Rule.** Structural rules (booktabs, tape borders, the top bar's underline, the dialog edge) are drawn in ink, not in a gray. Only the δ table's row dividers and the footer use the faint rule.

## Typography

**Display Font:** STIX Two Text (self-hosted variable, roman and italic; fallbacks Cambria Math, Georgia, serif)
**Body Font:** STIX Two Text
**Label/Mono Font:** none; labels are STIX Two Text, small caps where they name the product.

**Character:** A scholarly scientific serif that sets prose and mathematics from one family, so δ, Σ, Γ, q₀ and the surrounding sentences belong to the same page.

### Hierarchy
- **Display** (600, 1.85rem on phones / 2.15rem from 40rem, leading-tight): the machine's title on the Builder and Simulator.
- **Tape Symbol** (400, 2rem on phones / 2.5rem from 40rem, line-height 1): the symbol in each tape cell.
- **Title** (600, 1.25rem): dialog titles; the head's state label (italic, pencil); the Simulator's input field (upright, 400, slightly tracked).
- **Body** (400, 17px root, line-height 1.55): Definition clauses, the tuple line, ledes (max 62ch), status lines, buttons (500).
- **Caption** (400, 0.94rem, soft ink): captions, the δ table head, dialog field labels, the speed scale. The figure caption runs at body size, centred, max 80ch.
- **Wordmark** (600, 0.94rem, small caps, 0.04em tracking): "Turing Machine Simulator" in the top bar and the footer's heading.

### Named Rules
**The One Face Rule.** STIX Two Text is the only face. No sans, no mono, no system display face; hierarchy comes from size, weight, italics and small caps.

**The Math Is Italic Rule.** State names and variables (Q, q, a, r, D, M, w) are set italic, with trailing digits as real subscripts (q0 renders q₀). Symbols on the tape and in Σ and Γ are upright. Fields follow suit: state fields italic, symbol fields upright.

**The Run-In Caption Rule.** A table or figure is introduced by a semibold ink run-in label ("Table 1.", "Figure 1.", "Definition.") followed by soft-ink prose that says what it shows. The Figure 1 caption states the step count, the state and the symbol read, then the next move; the δ expression is kept on one line.

## Layout

One centred text block: `measure` is 60rem wide with 1.25rem gutters, 2rem from 40rem. Pages open with 2.5rem top padding (3.5rem from 40rem): title, then a lede in soft ink, then content.

The top bar is the running head: small-caps wordmark left, Builder / Simulator as text tabs (active tab in ink with a 2px ink underline sitting on the bar's 1px ink bottom rule), file actions at right. On phones the wordmark and actions share the first row and the tabs drop to a full-width second row.

The Definition is an ordered list of seven clauses between heavy rules. Each clause is a grid: a 1.75rem number column, the statement, then its blanks; from 48rem the statement takes a 19rem column and the blanks sit beside it, below that the blanks fall under the statement. Clauses are separated by 1rem of space each way, not by rules. δ is a full-width clause; on phones each δ row wraps into two lines, (q × a) over → (r, b, D), and the table head is hidden.

The Simulator stacks title, lede, the tuple as one line of display math, the input row, the tape figure between heavy rules, the control row (Step, Run/Stop, Reset left; Speed right from 40rem) and an always-mounted status line. The tape scrolls horizontally, centred while it fits, and keeps the head in view.

Breakpoints: 40rem (sm) and 48rem (md). Coarse pointers grow buttons to 2.75rem and icon controls to 2.75rem squares.

## Elevation & Depth

The page is flat. Depth belongs only to overlays: the Load and Save dialogs (over a 40% black scrim) and the toast.

### Shadow Vocabulary
- **Float** (`box-shadow: 0 12px 32px -8px rgb(0 0 0 / 0.22), 0 2px 6px rgb(0 0 0 / 0.08)`): dialogs, with a 1px ink border.
- **Toast** (`box-shadow: 0 12px 32px -8px rgb(0 0 0 / 0.35)`): the toast, which has no border because it is a solid ink or pencil fill.

### Named Rules
**The Only Overlays Float Rule.** Nothing inside the page casts a shadow. Grouping is done with rules and space; a shadow means "this sits above the page and will go away".

## Shapes

Square-cornered: buttons, fields (top corners only, the bottom is the rule), and dialogs use a 2px radius, which reads as a crisp printed edge rather than a rounded tile. The only circle is the speed thumb (14px, ink with a paper ring).

Lines carry the form. Heavy rules are 1.5px ink, mid rules 1px ink, row dividers 1px faint rule. Tape cells are square (3.5rem, 4.5rem from 40rem) and share 1.5px ink borders by overlapping by their border width, so the tape reads as one drawn strip. The head cell gets a 2.5px pencil outline inset by 1px, drawn over its neighbours' borders. The head's caret is a solid pencil triangle (14px wide, 8px tall).

Icons are drawn SVG at 1em on a 16-unit grid, 1.5px round-capped strokes in currentColor: only an × (remove, dismiss) and a + (add). The δ table's × and → are mathematical signs set in text.

## Components

### Buttons
Plain, square, typographic.
- **Shape:** square-cornered (2px), 2.5rem tall, 1.1rem side padding, weight 500, 1px ink border.
- **Primary:** ink fill, paper text; one per view (Build machine, Run, Save). Hover lifts to soft ink. Disabled: paper-tint fill, faint-rule border, faint text.
- **Secondary:** paper fill, ink text, 1px ink hairline (Step, Reset, Cancel, Choose file). Hover fills with paper tint.
- **Stop:** the secondary shape with pencil border and text; it replaces Run while a run is going, at the same 5.5rem minimum width.
- **Quiet:** link-blue text with no box, 2rem tall, an optional drawn + before it (Load, Save, Add state, Add transition). Hover deepens the blue and underlines. "Clear all" is a quiet action in soft ink that turns pencil on hover.
- **Header Build:** from 40rem the Builder's top bar carries a compact primary Build button (2.25rem tall, 1rem padding).
- **Focus:** a 2px link-blue outline, offset 2px, on every control.

### Inputs / Fields
The definition's blanks.
- **Style:** paper-tint fill, no side or top border, a 1.5px field-edge bottom rule, 2px top corners, 2.25rem tall. State fields italic, symbol fields upright and centred (3rem wide). Placeholders in soft ink, italic.
- **Hover:** the bottom rule darkens to ink.
- **Focus:** 2px link-blue outline offset 1px.
- **Error:** the bottom rule turns pencil (`aria-invalid`), with the message below in pencil.
- **Select:** the same field with a drawn soft-ink chevron at right.
- **Simulator input:** the same field, upright, at 1.25rem with slight tracking.

### Navigation
Text tabs in the top bar: soft ink at rest, ink on hover; the current view is ink with a 2px ink underline sitting on the bar's 1px ink rule. No pills, no backgrounds.

### Signature: The Tape (Figure 1)
A figure between a heavy top rule and a heavy bottom rule. Square paper cells in a row, 1.5px ink borders shared; blank symbols in faint ink. Above the head cell, the head marker: the current state set italic semibold in pencil at 1.25rem, over a pencil caret pointing at the cell centre; the head cell itself is outlined in 2.5px pencil. The marker glides between cells in min(180ms, 60% of the step interval) on `cubic-bezier(0.16, 1, 0.3, 1)`, jumps on first placement, and jumps always under reduced motion. Below, the centred caption narrates.

### Signature: The δ Table (Table 1)
A captioned table between heavy rules, a 1px ink mid rule under a 0.94rem soft-ink head row (State q, Read a, Next r, Write b, Move D), and faint-rule dividers between rows. Each row is a line of select fields with × and → set between them and a remove × at the end. From 40rem the body scrolls past 26rem.

### Speed
A hairline (1.5px soft-ink) track with a 14px ink thumb ringed in paper, flanked by "fast" and "slow" captions and a tabular ms readout.

### Dialogs
Paper, 1px ink border, 2px corners, float shadow, 28rem max width, 1.5rem padding, over a 40% black scrim. A 1.25rem semibold title with a drawn × to dismiss; actions right-aligned (secondary Cancel, primary confirm). The Load drop zone is a 1.5px dashed area.

### Toast
Bottom-centred, up to 32rem: paper text on an ink fill for success or a pencil fill for errors, with an underlined Undo when the action can be reversed and a drawn × to dismiss.

### Footer
End matter: a faint rule, a small-caps semibold heading, one caption line, and three plain links in a row.

## Do's and Don'ts

### Do:
- **Do** set every word, label and symbol in STIX Two Text; build hierarchy from size (0.94rem, 17px, 1.25rem, 1.85/2.15rem, 2/2.5rem), weight, italics and small caps.
- **Do** set state names italic with subscripted digits (q₀) and tape symbols upright.
- **Do** separate structure with booktabs rules (1.5px heavy, 1px mid, in ink) and whitespace.
- **Do** introduce a table or figure with a numbered run-in caption that says what it shows, and let the figure caption narrate the current configuration and move.
- **Do** keep red pencil to the read-head, Stop, errors and removal hovers, and green to an accepted halt.
- **Do** use one ink-filled primary button per view; everything else is a hairline button or a link-blue quiet action.
- **Do** draw icons as 1.5px-stroke SVG in currentColor.
- **Do** let the head marker glide no slower than the run steps, and jump under reduced motion.

### Don't:
- **Don't** put content on cards, tinted panels or shadowed boxes; only dialogs and the toast float.
- **Don't** draw vertical rules in tables. (The tape's cell borders are the figure, not a table rule.)
- **Don't** use emoji or glyph-font icons.
- **Don't** colour buttons by action; Run is ink, Stop is pencil because it halts a run, and no button is green, amber or indigo.
- **Don't** round corners past 2px or use pill shapes.
- **Don't** add a second typeface, a monospace for symbols, or a system UI font for labels.
- **Don't** use red pencil as an accent, heading colour or hover tint for anything that is not removal or an error.
