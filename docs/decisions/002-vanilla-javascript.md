# Decision 002 - Vanilla JavaScript

## Context
PackSmart is a small browser application with a simple
packing-list interface and a limited set of business rules.
It must use HTML, CSS and JavaScript, remain easy to
maintain for a beginner and require no external library.

## Options
- Vanilla JavaScript with HTML and CSS.
- React.
- Other frontend frameworks or component libraries.

## Comparison

| Criteria | Vanilla JavaScript | React |
| --- | --- | --- |
| Learning difficulty | Lower; uses browser APIs and plain DOM methods | Higher; adds components, JSX, state and build-tool concepts |
| Dependencies | None | React packages are required |
| Setup and deployment | Open files through Live Server and deploy static files | Requires dependencies and, in most setups, a build step |
| Project structure | Simple files such as index.html, style.css and JavaScript modules | Components and state organization are useful for larger interfaces |
| UI updates | Managed manually with DOM updates | Declarative rendering can update repeated UI structures consistently |
| Testability | Business logic can be exported or separated into plain JavaScript functions | Logic can be tested too, but component state and tooling add setup |
| Suitability | Strong fit for a small beginner project | Better fit for larger, highly interactive applications |
| External setup | No package installation or framework configuration | A package manager and build or development server are commonly used |
| Browser compatibility | Uses standard browser APIs supported directly | Framework code is compiled or bundled and may need build configuration |

## Decision
Use vanilla JavaScript with HTML and CSS.
Keep business rules, validation, UI interactions and
localStorage management in separate JavaScript files
as described by the project structure.

## Reason
PackSmart is a small application.
Vanilla JavaScript reduces complexity and
makes the code easier to understand and test.
It satisfies the feature and deployment requirements
without a dependency installation or build process.
The small scope does not justify React's additional
setup and framework concepts.

## Risks and trade-offs
UI updates must be managed manually.
The DOM may become harder to keep consistent when
the interface grows or has many repeated components.
State can also become dispersed without clear module
boundaries, so the business logic should remain separate
from UI code and localStorage handling.
Vanilla JavaScript is the simpler choice for this project,
while React could offer more predictable UI state management
if the application later becomes much larger.