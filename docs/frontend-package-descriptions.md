# Package descriptions

| No | Package | Description |
|---:|---|---|
| 01 | `main` | Bootstrap the React application, load global styles, and render the root `App` component. |
| 02 | `app` | Assemble application-wide routing, providers, layouts, and global styles. It connects feature entry points and applies route/access behavior. |
| 03 | `features` | Organize UI and logic by business feature, such as authentication, Hangul, TOPIK, resources, classroom, and content management. Each feature exposes public `index.js` and/or `index.jsx` entries and may contain pages, components, APIs, or hooks as needed. |
| 04 | `shared` | Provide reusable infrastructure that is independent of business features, including the HTTP client in `api`, reusable React hooks in `hooks`, shared UI in `ui`, and common helpers/data in `lib`. |
| 05 | `assets` | Store images, icons, fonts, and other resources imported by the source code. Asset names describe their content and remain separate from URL-addressable public files. |
| 06 | `public` | Store static resources served directly by URL without being imported into the React module graph. These files keep stable public paths. |

## Dependency reading

The arrows show the package that consumes another package:

- `main` depends on `app` to start the application.
- `app` depends on `features` through public feature exports and on `shared` for common UI and hooks.
- `features` depends on `shared` for reusable API, UI, hooks, and helpers.
- `app` and `features` may import source assets from `assets`.
- `public` is served by Vite as static content and is not imported as a source package.

The diagram uses solid, unlabeled arrows and draw.io folder/package symbols to match the supplied model.
