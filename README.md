# Ashwin Salil Nair

A static personal portfolio for Ashwin's computer vision and machine learning projects. The interactive trefoil is a 3D mesh rendered locally on a canvas. It rotates when idle and stops when offscreen. Use the pause or play button to control automatic rotation, which starts paused if reduced motion is enabled. Drag or use the arrow keys to rotate it. Double-click, press Home while focused, or use the reset button to restore the starting view.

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
- The sculpture is in `src/knot.js` and the project illustrations are in `src/art.js`. Both are generated in the browser.

Fonts are self-hosted with Fontsource. Interface icons come from Lucide, and technology logos come from Simple Icons.
