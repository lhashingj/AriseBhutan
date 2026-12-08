# PDF fonts

Embedded in the client-copy itinerary PDF (`utils/itineraryPdf/`).

| File | Source | Licence |
|---|---|---|
| `Inter-{Regular,Medium,SemiBold,Bold}.woff` | Inter 3.19 (github.com/rsms/inter) | SIL OFL 1.1 |
| `PlayfairDisplay-{600,700}.woff` | Playfair Display, latin subset (@fontsource/playfair-display 5.0.21) | SIL OFL 1.1 |

The Inter files are modified: the digit codepoints in `cmap` are remapped to
Inter's own `tnum` (tabular figure) glyphs, because @react-pdf/renderer can't
switch OpenType features on. Amount columns line up as a result. Inter has
no Reserved Font Name, so the modified files keep the name.

Playfair is the latin subset (no ₹ or ✓). Use it only for headings; Inter
covers ₹, ✓ and every amount.
