# HEGenAI Training

Short, hands-on modules for higher education educators on using generative AI in assessment and feedback. A deliverable of the Erasmus+ project [HEGenAI](https://hegenai.compute.dtu.dk/) (2025-1-DK01-KA220-HED-000364628), co-funded by the European Union.

Live site: [URL]

## How it works

A static site: Plain HTML, CSS and JavaScript, with no build step, no dependencies and no requests to other servers. Visitors' progress and form text are kept only in their own browser (localStorage). Hosted on GitLab Pages at DTU Compute; every push to `main` is published automatically.

## Preview

Open `index.html` in a browser. Everything works straight from disk.

## Folders

- `index.html`, `modules.html`, `module.html`, `about.html`, `privacy.html`: Pages
- `modules/`: Content, with `shared.js` plus one file per module
- `*.js`: Scripts that draw the pages (see `docs/components.md`)
- `assets/`: Logos, plus pictures and videos per module (`assets/module-<n>/`)
- `downloads/`: Files trainees download, per module
- `docs/`: Documentation for maintainers

## Maintaining and adding modules

- [docs/maintaining.md](docs/maintaining.md): Workflow, adding modules, rules and checklist
- [docs/components.md](docs/components.md): Reference for every module field and component

## Licence

[CC BY 4.0 (`LICENSE-CONTENT`), unless stated otherwise. Third-party material keeps its own licence; see the "Sources and credits" section of each module.]

## Credits and contact

Designed and built by Edda Möller (MSc thesis student, DTU Compute), supervised by Md Saifuddin Khalid, in collaboration with Md Jahidul Islam (MSc thesis student, DTU Compute) and Jiayan Wu. Maintained by DTU Compute.
