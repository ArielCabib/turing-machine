---
name: Turing Machine Simulator
description: Build a Turing machine from its formal definition and watch it run.
colors:
  workbench-indigo: "#4f46e5"
  workbench-indigo-deep: "#4338ca"
  workbench-indigo-night: "#6366f1"
  heading-indigo-night: "#818cf8"
  run-blue: "#2563eb"
  run-blue-deep: "#1d4ed8"
  advance-green: "#15803d"
  advance-green-deep: "#166534"
  halt-red: "#dc2626"
  halt-red-deep: "#b91c1c"
  read-head-amber: "#f59e0b"
  read-head-edge: "#d97706"
  read-head-wash: "#fde68a"
  read-head-wash-night: "#78350f"
  slate-utility: "#4b5563"
  paper: "#f9fafb"
  card-white: "#ffffff"
  ink: "#111827"
  pencil-gray: "#6b7280"
  rule-line: "#e5e7eb"
  field-edge: "#6b7280"
  control-edge: "#d1d5db"
  night-page: "#111827"
  night-card: "#1f2937"
  night-ink: "#f9fafb"
  night-pencil: "#9ca3af"
  night-rule: "#374151"
  night-field-edge: "#6b7280"
  night-control-edge: "#4b5563"
typography:
  display:
    fontFamily: "ui-sans-serif, system-ui, sans-serif, 'Apple Color Emoji', 'Segoe UI Emoji'"
    fontSize: "1.875rem"
    fontWeight: 700
    lineHeight: 1.2
  title:
    fontFamily: "ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.56
  tape-symbol:
    fontFamily: "ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1
  body:
    fontFamily: "ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.43
  caption:
    fontFamily: "ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.33
rounded:
  none: "0px"
  sm: "4px"
  md: "8px"
  xl: "16px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  2xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.workbench-indigo}"
    textColor: "{colors.card-white}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "12px 24px"
  button-primary-hover:
    backgroundColor: "{colors.workbench-indigo-deep}"
  button-run:
    backgroundColor: "{colors.run-blue}"
    textColor: "{colors.card-white}"
    rounded: "{rounded.md}"
    padding: "12px 24px"
  button-run-hover:
    backgroundColor: "{colors.run-blue-deep}"
  button-advance:
    backgroundColor: "{colors.advance-green}"
    textColor: "{colors.card-white}"
    rounded: "{rounded.md}"
    padding: "12px 24px"
  button-advance-hover:
    backgroundColor: "{colors.advance-green-deep}"
  button-halt:
    backgroundColor: "{colors.halt-red}"
    textColor: "{colors.card-white}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "8px 16px"
  button-halt-hover:
    backgroundColor: "{colors.halt-red-deep}"
  button-secondary:
    backgroundColor: "{colors.card-white}"
    textColor: "{colors.slate-utility}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "8px 16px"
  chip:
    backgroundColor: "{colors.card-white}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "4px 12px"
  chip-add:
    backgroundColor: "{colors.card-white}"
    textColor: "{colors.pencil-gray}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "4px 12px"
  input:
    backgroundColor: "{colors.card-white}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "4px 12px"
  tape-cell:
    backgroundColor: "{colors.card-white}"
    textColor: "{colors.ink}"
    typography: "{typography.tape-symbol}"
    rounded: "{rounded.none}"
    size: "48px"
  tape-cell-active:
    backgroundColor: "{colors.read-head-wash}"
    textColor: "{colors.ink}"
    typography: "{typography.tape-symbol}"
    rounded: "{rounded.none}"
    size: "48px"
  head-flag:
    backgroundColor: "{colors.read-head-amber}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "0 10px"
    height: "28px"
  card:
    backgroundColor: "{colors.card-white}"
    rounded: "{rounded.xl}"
    padding: "32px"
---

# Design System: Turing Machine Simulator

## Overview

**Creative North Star: "The Friendly Workbench"**

The Turing Machine Simulator is a workbench you lay a machine out on, not a showroom. Each view is a single centred card on a quiet page: the **Builder** holds the formal tuple and the transition list, and the **Simulator** holds the tape. The tone is approachable and a little playful. Emoji act as the icon set, every action has its own colour, and the copy is first-person and friendly. The formal notation (Q, Σ, Γ, δ, □) sits in plain sight, so the friendliness never hides the textbook.

Density is relaxed: generous card padding, chip-sized fields and plenty of space between groups. The interface is built from stock Tailwind parts (gray neutrals, an indigo accent, the system sans), and its personality comes from three places: the amber read-head on the tape, the colour-means-action buttons and the emoji. Light and dark themes follow the operating system (`prefers-color-scheme`); there is no manual toggle.

The CSS custom properties in `src/index.css` hold the colour truth for the page, card, text, border, accent, Run Blue, selection and tape, and set `color-scheme` so native controls and scrollbars follow the theme. Components otherwise use Tailwind palette utilities directly; every Builder field shares one class string (`FIELD_COLORS`).

**Key Characteristics:**
- One centred card per view on a pale (or deep slate) page.
- The tape is the signature: square cells in a row, with an amber head flag naming the state and pointing at the lit head cell.
- Colour is chosen by what an action means, never for decoration.
- Emoji are the icon language: one per control, leading the label.
- Formal symbols are shown verbatim in labels.
- System sans throughout, with hierarchy carried by weight and size.

## Colors

A neutral gray workbench, with indigo for the product's own actions, a small set of colours that each mean one kind of action, and amber reserved for the tape head.

### Primary
- **Workbench Indigo** (`workbench-indigo`): the colour of building and editing. It fills Build Turing Machine, Edit Machine and + Add Transition in both themes, and it is the colour of the page heading (`heading-indigo-night` in dark mode). It hovers to `workbench-indigo-deep`. `workbench-indigo-night` is the dark-theme accent: the keyboard focus ring and the caret.

### Secondary
- **Run Blue** (`run-blue`): execute and import, used for Run, Load Machine, Choose JSON File, the speed slider's fill and thumb, and the drag-over state of the drop zone.
- **Advance Green** (`advance-green`, green-700): move forward or commit, used for Step, Save Machine, Save JSON and the success toast. It is green-700 rather than a brighter green so white text clears 4.5:1.
- **Halt Red** (`halt-red`, red-600): stop or destroy, used for Stop, Clear All Transitions, the × remove controls (red-400 in dark mode), the build-error panel and the error toast.

### Tertiary
- **Read-Head Amber** (`read-head-amber`): the head flag and its pointer, with Ink text (8.3:1), in both themes. The head cell gets a `read-head-wash` fill (night: `read-head-wash-night`) and a 4px amber edge: `read-head-edge` in light mode (3.2:1 against the white cells) and `read-head-amber` in dark mode (6.8:1). The wash alone can never carry contrast against a white cell, which is why the flag and the edge do the work.

### Neutral
- **Paper** (`paper`) / **Night Page** (`night-page`): the page behind the card.
- **Card White** (`card-white`) / **Night Card** (`night-card`): the card surface and the fill of every field, chip and tape cell.
- **Ink** (`ink`) / **Night Ink** (`night-ink`): primary text, field values and tape symbols.
- **Pencil Gray** (`pencil-gray`) / **Night Pencil** (`night-pencil`): helper text, captions, "+ Add" chips and secondary labels.
- **Rule Line** (`rule-line`) / **Night Rule** (`night-rule`): the borders of transition rows and tape cells, plus the status box.
- **Field Edge** (`field-edge`) / **Night Field Edge** (`night-field-edge`): the outline of every text field and select. It is the same gray in both themes (4.8:1 on Card White, 3.0:1 on Night Card), so a field's edge clears the 3:1 non-text minimum and reads on a projector.
- **Control Edge** (`control-edge`) / **Night Control Edge** (`night-control-edge`): the lighter outline of chips, dashed add-controls and outlined buttons. Their labels identify them, so they stay quieter than fields.
- **Slate Utility** (`slate-utility`): the text of outlined secondary buttons: Cancel, Reset and the promotion footer's external links.

### Named Rules
**The Colour-Means-Action Rule.** Pick a button's colour by what it does: indigo builds or edits, blue runs or loads, green steps or saves, red stops or destroys, and gray is secondary or external. A new hue needs a new kind of action. White label text must clear 4.5:1 on every fill in both themes, so fills stay the same shade in dark mode rather than brightening.

**The Read-Head Rule.** Amber belongs to the tape head and nothing else. When something is amber, the eye should go straight to "this is where the machine is reading".

## Typography

**Display Font:** system sans (`ui-sans-serif, system-ui`, which is SF Pro on Apple and Segoe UI on Windows)
**Body Font:** the same system sans
**Label/Mono Font:** none distinct; tape symbols use the sans in bold

**Character:** a single native sans and no web fonts. It feels like the user's own machine, loads instantly and renders Σ, Γ, δ and □ reliably. Hierarchy comes from weight (400, 500, 600, 700) more than from size.

### Hierarchy
- **Display** (700, 1.5rem on phones, 1.875rem from 640px): the one heading per view ("Turing Machine Builder" / "Turing Machine Simulator"), in Workbench Indigo, led by 🧮.
- **Title** (600, 1.125rem): modal headings (Load / Save Turing Machine) and the promotion footer's heading (an h2).
- **Tape Symbol** (700, 1.25rem, centred in a 48px cell): symbols on the tape. The head flag uses the same bold sans at 1rem.
- **Body** (400, 1rem): status messages, promotion copy and the simulator input.
- **Label** (500, 0.875rem): field-group labels ("States (Q)", "Transitions (δ)"), button text, chips and field values.
- **Caption** (400, 0.75rem): sub-labels under Special States (Start / Accept / Reject State, Blank Symbol), plus the Fast / Slow speed labels.

### Named Rules
**The Literal Notation Rule.** Formal symbols appear exactly as the textbook writes them, in the label itself: "Input Alphabet (Σ)", "Transitions (δ)", the □ blank and the × and → in transition rows. Never replace them with icons or paraphrase.

## Layout

- **One card per view.** The page is a full-height flex container that centres the card on both axes. The Builder card is up to 896px wide and the Simulator card up to 768px. From 640px up, cards have 32px inner padding inside 16px of outer padding. Below 640px those shrink to 20px and 12px so phone content gets the width. There is 24px between major groups at every size.
- **Builder grid.** It is one column on phones and switches to two columns at 768px, with a 24px gap: States beside Input Alphabet, and Tape Alphabet beside Special States. Transitions span the full width. From 640px up, the transition list scrolls after 240px; on phones it grows with the page, so there is no nested scroll area.
- **Transition rows.** From 640px up, each row is one line: state × read → next, write, move, then remove. Below 640px a row splits into two lines, with the input pair (state × read, then remove) above the result (→ next, write, move). The × and → glyphs sit in equal 16px slots so the read and write columns line up.
- **Action rows.** Build / Load / Save stack full-width below 640px and sit centred in a row above it.
- **Simulator stack.** Everything is centred: the input, the test-input chips, the tape, the speed control, the Step / Run / Stop row, the state and step readout, then the status box.
- **Rhythm.** Spacing steps are 4, 8, 12, 16, 24 and 32px. 8px separates items in a group (chips, fields, ×), 12px separates a label from its group, and 24px separates groups.
- **Wrapping.** Chip rows, test inputs and button rows wrap with `flex-wrap`. The promotion footer's links stack full-width below 640px. The tape scrolls horizontally when it outgrows the card.
- **Overlays.** Modals are centred, up to 448px wide, on a 50% black scrim. The toast is pinned 16px from the top-right corner.

## Elevation & Depth

Inside the card everything is flat. Depth exists only between the card and the page, and between overlays and the card. Fields, chips, rows and tape cells are separated by 1–2px borders, never by shadow.

### Shadow Vocabulary
- **Card lift** (`box-shadow: 0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)`): the main view card and modal panels.
- **Toast lift** (`box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)`): the floating toast.
- **Thumb nub** (`box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1)`): the speed slider's thumb.

### Named Rules
**The Flat-Inside Rule.** Only the card and the things that float above it (modal, toast) cast shadows. Anything placed on the card is flat and outlined.

## Shapes

Shapes come in three radii, plus square corners for the tape:

- **Gently curved fields** (4px): inputs, selects, chips, transition rows, the dashed "+ Add" controls and the head flag.
- **Softened buttons** (8px): every filled or outlined button, the status box, modal panels, the drop zone and the toast.
- **Rounded card** (16px): the main view card.
- **Square tape** (0px): tape cells are sharp-cornered squares with 2px borders and a 4px gap, so the tape reads as a strip of discrete cells.

Dashed borders mean "add something here" or "drop something here": the "+ Add State / Symbol" chips and the file drop zone. Nothing else is dashed.

## Components

### Buttons
Each is a solid, colour-coded block with white label text and an emoji in front where the action has one.
- **Shape:** softened corners (8px).
- **Primary (Workbench Indigo):** main actions are 12px × 24px in medium weight (Build Turing Machine). Inline actions are 8px × 16px at label size (Edit Machine, + Add Transition).
- **Run / Advance / Halt:** the same shapes in Run Blue, Advance Green or Halt Red, chosen per the Colour-Means-Action Rule.
- **Hover:** one shade deeper (the `-deep` tokens), with `transition-colors`. Fills are identical in both themes.
- **Secondary (outlined):** a transparent fill with a Control Edge border, Slate Utility text and a Paper hover fill, used for Cancel in modals, Reset in the Simulator and the promotion footer's links.
- **Inline remove (×):** a Halt Red glyph that deepens on hover, with a faint red tint behind it. The glyph stays small, but the hit area is 32px for a mouse and 44px for touch (`pointer: coarse`). It always has an aria-label that names what it removes. It sits beside each chip and transition row.
- **Disabled:** 50% opacity, a not-allowed cursor and no hover change. Step and Run are disabled while running, once the machine has halted, and while the input is invalid; Reset is disabled before the first step.
- **Focus:** every control, field and link shows a 2px Workbench Indigo outline at a 2px offset on keyboard focus (a base-layer `:focus-visible` rule), so the ring sits on the card, not on the fill.

### Chips
- **Choice chip:** 4px × 12px with a Control Edge border, Card White fill and Ink label. It turns Paper on hover. Used for the example presets and the random test inputs, which use a light gray fill.
- **Add chip:** the same shape with a dashed border and Pencil Gray text ("+ Add State", "+ Add Symbol").

### Cards / Containers
- **Corner Style:** rounded card (16px).
- **Background:** Card White on Paper (Night Card on Night Page).
- **Shadow Strategy:** Card lift (see Elevation & Depth).
- **Internal Padding:** 32px, with 24px between groups.
- **Status box:** sits inside the card with 12px padding, an 8px radius, a Rule Line border and centred body text.

### Inputs / Fields
- **Style:** 1px Field Edge border, Card White fill, Ink text, 4px radius and 4px × 12px padding. Symbol fields are narrow (48px) and centred, and state fields are wider. The simulator's input is a 256px centred field at body size with 8px × 16px padding.
- **Selects:** transition rows use 64px centred selects for read symbol, write symbol and direction (L / R / S), separated by literal × and → glyphs.
- **Empty transitions:** with no rows, a Pencil Gray line under the Transitions (δ) heading says what to add and that a state and symbol with no transition rejects.
- **Stale values:** a select whose value is no longer in its set (a renamed state, a removed symbol) shows it as "❌ q0 (not in Q)" instead of silently displaying the first option.
- **Formal text:** state and symbol fields turn off autocapitalise, autocorrect and spellcheck, so phones don't turn q0 into Q0.
- **Focus:** the simulator input and the Save dialog's fields have a 2px Workbench Indigo ring; every other field gets the shared indigo `:focus-visible` outline. The caret is indigo too, and selected text has an indigo tint.
- **Invalid:** the simulator input turns its border and ring Halt Red, sets `aria-invalid`, and shows a centred red line beneath it: "❌ “x” isn't in Σ = {0, 1}. Remove it or pick a test input." No tape is shown until the input is valid.

### Signature: The Tape
The tape is a row of 48px square cells with 2px Rule Line borders, bold centred symbols and 4px gaps. Cells never shrink; a multi-character symbol widens its cell rather than spilling over. Input is split into user-perceived characters, so emoji and accented symbols stay whole. The row is centred while it fits; once it's wider than the card, it scrolls horizontally from its first cell. When the head comes within about 1.5 cells of either edge, the view recentres on it: an instant jump at speeds under 200ms or with reduced motion, otherwise a smooth scroll. The head is drawn as the textbook draws it: an amber flag above the tape, labelled with the current state in bold Ink, with a small amber pointer aimed at the centre of the head cell. The flag glides to each new cell with an exponential ease-out that never takes longer than 180ms or 60% of the step interval, and it jumps instead with reduced motion. The label stays within the tape, so "qAccept" over the first cell is never clipped, while the pointer always marks the exact cell. The head cell itself takes the Read-Head wash and a 4px amber edge (a 2px border plus a 2px outline, so cells never resize and the row never shifts). Beneath the tape, a readout shows "Current State: **q1** • Steps: **12**", with the values in bold Ink. The status box below reports how the run ended: ✅ accepted, ❌ rejected or 🛑 halted. It is a polite live region, so screen readers hear each update.

### Signature: Speed Control
A 128px range slider runs from Fast (50ms) on the left to Slow (2000ms) on the right. The filled part of the track is Run Blue, and the 20px round Run Blue thumb has a ring in the card colour and the Thumb nub shadow, deepens and grows to 1.1× on hover (no scale animation with reduced motion). It looks the same in both themes. The current value is shown in milliseconds beside it.

### Toast
A toast is pinned to the top right, 320–448px wide, with 16px × 24px padding and an 8px radius. It is filled deep Advance Green (green-700) for success and deep Halt Red (red-600) for errors, uses white text with ✅ or ❌ in front, and has a × to dismiss. Replacing actions (loading a machine, Clear All Transitions) add an Undo button. When the Builder opens on autosaved edits, it says "Restored the edits you hadn't built yet." with an Undo that returns to the last built machine. If the browser refuses to autosave, one error toast says so, once per visit. It closes itself after 3 seconds, or 6 seconds for errors and undoable actions. It sits in a mounted live region so each message is announced.

### Promotion footer
The last section of each card: a 1px Rule Line above it, then a centred 🚀 heading (Title, h2), one line of first-person copy and three outlined secondary links (📧 Share Machine, 💡 Suggest Feature, 🔧 Contribute on GitHub). It is not a box or a second card, so it never competes with the view's own action row.

### Build-error panel
When Build is pressed on a machine that breaks the formal definition, a panel appears above the action row: a 1px light-red border, a faint red fill, dark-red text, an 8px radius and 16px padding. It is headed "❌ Fix these N problems before building:" and lists each problem in formal terms ("Start state “q0” isn't in Q.", "Transitions 1 and 2 both define δ(q0, 0)…"), at most 12 with a count of the rest. It takes focus when it appears and updates live as problems are fixed. Nothing is built or saved until it is empty.

## Do's and Don'ts

### Do:
- **Do** put each view in one centred card (16px radius, 32px padding, Card lift) on Paper / Night Page.
- **Do** pick button colours by meaning: indigo build/edit, blue run/load, green step/save, red stop/destroy, gray secondary/external.
- **Do** reserve Read-Head Amber for the head: the flag, its pointer and the active tape cell.
- **Do** lead action labels and status messages with a single emoji (📁 Load, 💾 Save, ✅ / ❌ / 🛑).
- **Do** show Q, Σ, Γ, δ and □ verbatim in labels and transition rows.
- **Do** read colours from the `src/index.css` custom properties so both themes follow `prefers-color-scheme`.
- **Do** use dashed borders only for add or drop affordances.

### Don't:
- **Don't** add decorative hues. The promotion block used to be a purple-to-pink gradient card with purple and pink buttons; that was drift, not precedent.
- **Don't** set colours as inline hex values with `onMouseEnter` / `onMouseLeave` hovers (the Simulator's Step / Run / Stop buttons used to). Use tokens with `:hover` and `:focus-visible` so dark mode and keyboard users are covered.
- **Don't** round the tape cells or put shadows on anything inside the card.
- **Don't** use amber for warnings, highlights or anything other than the read-head.
- **Don't** mix an icon library with emoji. Emoji are the icon set.
- **Don't** add a second typeface or web fonts; the system sans is the whole type system.
