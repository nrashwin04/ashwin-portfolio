# Ashwin Salil Nair

A static personal portfolio for Ashwin's AI and machine learning projects. The interactive sculpture morphs between a particle sphere, the AN mark, a brain and a neural network. Drag or use the arrow keys to rotate it, and select the shape name to advance manually. Double-click, press Home while focused, or use reset to return to the sphere. The animation stops offscreen and starts paused if reduced motion is enabled.

The black-and-yellow homepage opens with a short AN to Ashwin Nair animation. Click, tap, scroll or press a key to skip it. Direct section links and reduced-motion preferences bypass the intro.

## Local development

Use Node.js 22.12+ or 24 LTS with npm.

```sh
npm ci
npm run dev
```

Run `npm run build` to generate the static site in `dist/`, then `npm run preview` to check that build locally.

## Vercel

[Import the repository](https://vercel.com/new) on a personal account, select `nrashwin04/ashwin-portfolio` and deploy the main branch from the repository root. Use the [Vite preset](https://vercel.com/docs/frameworks/frontend/vite) with `npm run build` and output directory `dist`. The site needs no environment variables, database, functions or paid services. See [Hobby plan limits](https://vercel.com/docs/plans/hobby) for personal use.

## Editing

- Change text, project links and contact links in `index.html`.
- Replace `public/Ashwin-Salil-Nair.pdf` with a public copy of the résumé. The current file omits the phone number.
- Adjust typography, colors and layout in `src/style.css`.
- The homepage controls are in `src/sculpture.js`. The particle renderer in `src/particles.js` uses [cortical surface data](./public/cortex-LICENSE.txt) from `src/cortex.js`. The project covers use inline SVG drawn by `src/art.js`, with a lazy-loaded [MRI illustration](./public/structural-mri.jpg) behind the scan scale. This is an illustration, not a scan from the research dataset.

Fonts are self-hosted with Fontsource. Interface icons come from Lucide, and technology logos come from Simple Icons.

<details>
<summary>Structural MRI cover · built-in ImageGen prompt</summary>

Use case: scientific-educational. A square image for a portfolio project about structural MRI, an illustrative artwork, not patient data. Draw a single very recognizable axial T1-weighted brain MRI slice through the lateral ventricles, as if looking down, anterior at top, perfectly centered, subject occupying 90% of canvas height. Make it visually faithful to a real MRI scan, with a smooth oval thin outer skull and scalp contour, clear longitudinal midline fissure, irregular convoluted cortical gyri and sulci, white matter, and the distinctive black butterfly-shaped paired lateral ventricles in the middle. Anatomically convincing natural subtle asymmetry. Style: elegant, crisp, luminous fine golden yellow (#ffda11) engraved contour lines, fine hatching and stippling on completely solid pure BLACK (#000000) background. Fine contour lines closely track the actual anatomy and provide rich detail and texture inside the head; balance bright fine linework with deep dark negative space. High contrast, technical vector etching, legible at small scale. Use ONLY yellow and black. NO labels, typography, border, grid, crosshairs, decoration, glow, perspective, or shadow. No external view of an intact brain, no face, no frontal or side view, no 3D object, no generic brain icon. Only one flat medical scan cross section.

</details>
