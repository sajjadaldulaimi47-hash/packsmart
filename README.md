[https://sajjadaldulaimi47-hash.github.io/packsmart/](https://sajjadaldulaimi47-hash.github.io/packsmart/)

# PackSmart

PackSmart is a browser-based packing planner that helps travelers organize
their luggage and stay within a weight limit. It is designed for students and
travelers preparing for a trip.

Its unique selling point is an interactive suitcase visualization that brings
weight status and packing progress together in a futuristic Black & Gold
dashboard.

## Features

- Add, edit, delete, and mark packing-list items as packed or unpacked.
- Set a luggage limit, defaulting to 20 kg.
- See total weight, weight status, and packing progress update as the list changes.
- View suitcase fill capped at the visual limit while the percentage caption
  reports the actual weight ratio.
- Get weight status indicators for safe (below 80%), warning (80% through
  100%), and overweight (above 100%).
- Use field-specific validation for item names, weights, quantities, and the
  luggage limit. Decimal points and commas are accepted for weights.
- Start with sample items on first use; corrupted or invalid saved data is
  recovered with the sample state.
- Keep an intentionally empty list empty after deleting all items.
- Use a responsive interface with keyboard focus styling, reduced-motion
  support, and a live-announced weight status.

Weights are calculated internally in integer units of 0.01 kg. Packing progress
is based on packed list entries, not item quantities.

### Business rules

- **Total weight:** Add each item's weight multiplied by its quantity, whether
  packed or unpacked. Display the total rounded to two decimal places. An empty
  list has a total of 0 kg and a safe status.
- **Weight status:** Below 80% of the limit is safe; from 80% through 100% is
  warning; above 100% is overweight. An empty list is safe.
- **Packing progress:** Calculate the percentage of packed list entries,
  independent of item quantities, and round to the nearest whole percentage.
  An empty list has 0% progress.

See the [full project specification](docs/specification.md) for validation
rules, exact examples, and additional requirements.

## Run locally

1. Install Visual Studio Code and its **Live Server** extension if it is not
   already installed.
2. Open the PackSmart project folder in VS Code.
3. Open `index.html`, then select **Go Live** in the VS Code status bar, or
   right-click the file and choose **Open with Live Server**.
4. Use the local URL opened by Live Server. Serving the page over a local
   origin lets browser modules and `localStorage` work as expected.

PackSmart has no build step and needs no package installation to run in the
browser.

## Tests

Use Node.js 20 or newer, open a terminal in the project folder, and run:

```sh
npm test
```

Tested with Node.js 26.7.0 and npm 11.19.0.

The command uses Node.js's built-in test runner and requires no third-party test
packages. The current suite has **25 passing tests**, covering application
behavior, business logic, storage, validation, and the weight-status
accessibility role.

## Project structure

| Path | Responsibility |
| --- | --- |
| `index.html` | Application structure, labels, and inline SVG artwork. |
| `style.css` | Black & Gold visual design, responsive layout, focus styles, and reduced-motion behavior. |
| `app.js` | DOM rendering, user interactions, form handling, and connecting the UI to logic, validation, and storage. |
| `logic.js` | Weight totals, weight-status thresholds, and packing progress calculations. |
| `validation.js` | Item and luggage-limit input validation and normalization. |
| `storage.js` | Sample state and validated `localStorage` load/save behavior. |
| `tests/` | Node.js tests for app behavior, logic, storage, and validation. |
| [`docs/specification.md`](docs/specification.md) | Product requirements and business rules. |
| `docs/decisions/` | Records of key technical decisions. |
| `.github/skills/quality-check/SKILL.md` | Reusable PackSmart quality-review checklist. |
| `AGENTS.md` | Project-specific development guidance. |
| `.gitignore` | Ignore rules for local, generated, and dependency artifacts. |
| `package.json` | Project metadata and the `npm test` command. |
| `LICENSE` | MIT project license. |

## Architecture and data

PackSmart is a static, browser-only application built with HTML, CSS, and
JavaScript modules. It has no application backend, account system, external
API, or runtime library dependencies. GitHub Pages hosts the static website;
packing data is stored locally in the visitor's browser using `localStorage`.

Local storage is scoped to the browser profile and website origin. Data does
not synchronize between devices or browsers, and it can be removed by clearing
browser data. Private browsing settings, storage restrictions, or browser
storage failures may prevent data from being retained. `localStorage` is not
secure storage or a backup; users can inspect or change its contents.

## AI assistance, sources, and license

GitHub Copilot and ChatGPT were used to assist with planning, implementation,
testing, and documentation. The dashboard illustrations are original
AI-assisted CSS and inline SVG visuals created for this project.

A visual reference image was used for design inspiration. Its original source
and license have not been verified, and the image is not embedded in the
application. The repository does not document third-party visual assets or
separate asset-specific licenses; no external source attribution or licensing
is claimed here.

The project license is MIT; see [`LICENSE`](./LICENSE). This statement does not
establish rights to any external reference material that may be used.

### Sources and tools

These official documentation links are references for the technologies and
tools used during development:

- **Documentation references**
  - [MDN: HTML](https://developer.mozilla.org/en-US/docs/Web/HTML)
  - [MDN: CSS](https://developer.mozilla.org/en-US/docs/Web/CSS)
  - [MDN: JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
  - [MDN: `localStorage`](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)
  - [Node.js: Test runner](https://nodejs.org/api/test.html)
- **Development and deployment tools**
  - [VS Code Live Server extension](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer)
  - [GitHub Pages documentation](https://docs.github.com/en/pages)
- **AI assistance**
  - [GitHub Copilot documentation](https://docs.github.com/en/copilot/get-started/about-github-copilot)
  - [OpenAI: What is ChatGPT?](https://help.openai.com/en/articles/6783457-what-is-chatgpt)

These are documentation references or development tools, not PackSmart
application dependencies. The browser app has no third-party runtime libraries
or APIs. The original AI-assisted CSS/SVG visuals are project assets; the
visual reference image described above is separate and is not included in the
application.

## Verification status

- GitHub Pages deployment has been completed, and the live website has been
  opened successfully.
- Windows Narrator manual verification is complete: the weight-status changes
  were announced as “Safe,” “Near your limit,” and “Over limit.”
- A layout check at 360 px and 1440 px found no horizontal overflow.
- Microsoft Edge and a real smartphone were manually tested on the live
  website. Both checks confirmed item creation, correct weight calculations,
  and persistence after refreshing. The smartphone check also confirmed
  accessible controls without horizontal scrolling.
- These checks cover the listed workflows, not every feature on every device.
