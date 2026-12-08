# Assets missing from the Figma Make export

The export stored two images as **Git LFS pointers** (tiny text files) instead of the real pictures, so they never came through. The checksums below identify the exact original files so the right ones can be matched when they are re-exported from Figma.

| File | Status now | Original size | SHA-256 of the original |
|---|---|---|---|
| `public/school-hero.png` | **TEMPORARY stand-in** (plain navy/blue gradient in the design's colours – not the real photograph) | 1,727,094 bytes | `7cd5dbb552fd8d247f4be95a9eee404f0515b7ee449b40dbf59f971f72751a79` |
| `public/prestwich-school-brand.png` | Real logo artwork (960×254) taken from the export's `prestwich-school-brand.jpg` (which is actually PNG data). Same artwork, but **not byte-identical** to the original PNG | 182,802 bytes | `d4b132725c6a9779610c56bce632c735aaae167d18548dcf06a32491757a6ec4` |

To finish: export both images from the Figma file (or give them to the developer) and overwrite the two files above, keeping the same names.
