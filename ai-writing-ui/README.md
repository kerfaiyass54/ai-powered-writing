# AI Writing UI

Angular 21 single-page application for the AI-Powered Writing platform. The browser client provides user and administrator workspaces and communicates with backend services through the Spring Cloud API Gateway.

## Technology stack

- Angular 21.2, TypeScript 5.9 and Angular Router.
- RxJS 7.8, Angular Forms and Chart.js 4.5.
- Angular CLI / `@angular/build`.
- Vitest 4 and jsdom for unit testing.
- Prettier 3 for formatting; npm 11.19.0 package manager.

## Prerequisites

- Node.js compatible with Angular CLI 21.
- npm 11.19.0 (the package manager version recorded in `package.json`).
- Backend services available through the gateway at `http://localhost:8088`.

## Install and run

```bash
npm ci
npm start
```

Open http://localhost:4200. Angular CLI serves the app and reloads it when source files change.

## Available scripts

| Command                            | Purpose                                                               |
| ---------------------------------- | --------------------------------------------------------------------- |
| `npm start`                        | Start Angular development server                                      |
| `npm run build`                    | Production build                                                      |
| `npm run watch`                    | Development build in watch mode                                       |
| `npm test`                         | Run unit tests with the configured Angular unit-test builder / Vitest |
| `npm run format`                   | Format files with Prettier                                            |
| `npm run format:check`             | Check formatting                                                      |
| `npx ng generate component <name>` | Generate a component                                                  |

Build output is written under `dist/`. The production build uses output hashing and configured bundle/style budgets; development builds disable optimization and include source maps.

## Configuration and API connectivity

The root Compose stack publishes the gateway at `http://localhost:8088`; browser requests should use the gateway rather than internal Docker DNS names or direct container ports. The backend's default local CORS origin is `http://localhost:4200`.

Search the frontend source for its API base URL and environment configuration before changing deployment URLs. Do not put database credentials, JWT signing secrets or model-provider API keys in frontend code: browser-delivered configuration is public.

## Source layout

- `src/main.ts`: application entry point.
- `src/`: Angular application source, routes, components and services.
- `src/styles.css`: global styles.
- `public/`: static assets copied by the Angular build.
- `angular.json`: build, serve, test and production configuration.
- `package.json`: scripts and dependency versions.

## Quality checks

```bash
npm ci
npm run format:check
npm test
npm run build
```

If the local UI loads but API calls fail, verify that the gateway is healthy, its downstream service URLs are correct, the JWT is valid, and backend CORS permits `http://localhost:4200`.

## Related guides

- [API Gateway](../services/gateway/README.md)
- [Root project guide](../README.md)
- [Documentation index](../docs/README.md)
- [Architecture](../docs/architecture.md)
