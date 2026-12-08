# Server PDF fonts

Shipped with the `/api/voucher-pdf/[reference]` function (see
`outputFileTracingIncludes` in `next.config.mjs`). On Vercel this folder is
`/var/task/fonts`, which serverless Chromium's fontconfig reads, so the
voucher's symbols (₹ ✓ ✗ ● › ≤ − ✉) render in the PDF instead of empty boxes.
The page's own web fonts (Inter, Playfair Display) load as normal.

DejaVu Sans 2.37 (`dejavu-fonts-ttf` package). Free licence: see `LICENSE-DejaVu.txt`.
