# Maintaining HEGenAI Training

## Workflow

1. Pull the latest version of `main`.
2. Make your changes.
3. Preview by opening the page in a browser.
4. Go through the checklist below.
5. Commit with a message saying what changed, then push to `main`.

For larger changes, work on a branch and merge into `main` when it has been checked.

## Adding a module

1. **Design the module first.** Write the module content using the HEGenAI module template [link/location]: A key learning outcome and the five blocks (Intro, See it, Try it, Make it, Plan it).
2. **Create a file.** Copy an existing code file in `modules/` and name it `module-<number>-<id>.js`. The id is short, lower-case and hyphenated, and it is permanent (see Rules).
3. **Fill in the fields.** Every field and component is described in `docs/components.md`.
4. **Add files.** Pictures and videos go in `assets/module-<number>/`, and files trainees download go in `downloads/module-<number>/`. Give every picture alt text and every video a text version.
5. **Load it.** Add a script tag for the file after the other module files in both `modules.html` and `module.html`.
6. **Publish when ready.** Keep `status: "soon"` while you work: The module card shows "Coming soon" and isn't linked. Change it to `"available"` once the module passes the checklist, so the card shows "Open module".

## Rules

- **Never change a module's `id`.** It is in the page address and in visitors' saved progress, so changing it breaks shared links and wipes their progress. Titles can change freely.
- **Do not rename storage keys** (`hegenai:progress:v1`, `hegenai:form:<id>:v1`), for the same reason.
- **Header and footer are written out in every page.** Change them in all five.
- **Keep the EU emblem and funding statement in the footer**, unchanged and at least as large as the other logo (EU visibility rules).
- **No external requests.** Do not add trackers, web fonts, or embeds from other servers; the privacy page promises none. Update `privacy.html` if this ever changes.
- **External links open in a new tab.**
- **UK English**, and plain, direct wording.

## Checklist before publishing a module

- [ ] The module card appears on `modules.html`, in the intended place
- [ ] The module page opens with no errors in the browser console
- [ ] "Mark as done", self-checks, and form text survive a page reload
- [ ] All links and downloads work
- [ ] The page works on a narrow (phone-sized) screen
- [ ] Pictures have alt text, and videos have a text version
- [ ] "Sources and credits" lists every source, with licences for third-party material
