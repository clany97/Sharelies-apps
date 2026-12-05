# 🎡 Name Wheel: spec

**Status:** built · **Slug:** `name-wheel` · **Version:** 0.1.0

## The idea in one line

A spin-the-wheel name picker for deciding things in the house, with one house favourite that always wins.

## Who and when

Housemates on a Friday night deciding what Maddy is doing tonight.

## Requirements (version one)

| ID | Requirement | How to test it |
|---|---|---|
| R1 | Entries are edited one per line; the wheel redraws live. | Type a new line, a slice appears. |
| R2 | Tapping the wheel spins it with a ticking, decelerating spin and a winner dialog. | Tap, hear ticks, see the dialog. |
| R3 | If an entry mentions Maddy, corky and Lachie, it always wins, landing at a believable spot in its slice. Otherwise the spin is fair. | Spin 20 times with the default entries: same winner every time. |
| R4 | Shuffle, Sort, a Results tab, and Close / Remove on the winner dialog. | Use each. |
| R5 | Entries persist in the browser. | Reload, entries still there. |

## Data

`localStorage["name-wheel:entries"]`: the entries text. Results live in memory only.

## Design brief

- **Inspiration:** the classic online classroom name-picker wheel, in dark mode (reference screenshot from Lachie).
- **Mood in three words:** bright, bouncy, honest-looking.
- **Palette:** pastel blue, lilac, butter yellow, mint on near-black; indigo buttons.
- **Type:** Quicksand on the wheel, Roboto for the UI.
- **Signature moment:** the long ticking slow-down that creeps past the pointer and settles on the favourite.
- **Motion:** quartic ease-out spin of 5–6.5s; reduced motion spins in 0.6s with no confetti.

## Devices

375px phone first; side-by-side wheel and panel from 900px.
