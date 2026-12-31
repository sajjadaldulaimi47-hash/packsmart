# PackSmart - Agent Instructions

## Project
PackSmart is a browser-based packing planner.
Follow the requirements in docs/specification.md.

## Planned project structure
- index.html: Application structure.
- style.css: Layout and visual design.
- app.js: User interface and interactions.
- logic.js: Business rules.
- validation.js: Input validation.
- storage.js: LocalStorage management.
- tests/: Automated tests.
- docs/: Specification and decision records.
- README.md: Project documentation.

## Development rules
- Use plain HTML, CSS and JavaScript.
- Do not use external libraries or APIs.
- Keep business logic separate from the UI.
- Follow the three business rules exactly.
- Validate all user input.
- Use textContent for user-generated text.
- Keep the code simple and readable.
- Write code and documentation in English.
- Never include secrets or personal data.

## Workflow
- Explain the plan before implementing changes.
- Only modify files related to the current task.
- Add tests for business rules and edge cases.
- Run tests before and after refactoring.
- Report changes, test results and known limitations.
- Do not commit or push without user approval.

## Planned commands
- Development: Open index.html with Live Server.
- Testing: npm test.
- Deployment: GitHub Pages.