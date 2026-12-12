# Test report

Generated on 13 December 2026 against the local Docker Mongo replica set.

| Area | Command | Result |
| --- | --- | --- |
| Backend unit/integration | `cd backend; npm run test:coverage` | 93 tests passed; 92.65% statements/lines, 94.23% functions, 92.18% branches |
| Frontend components | `cd frontend; npm run test:coverage` | 11 tests passed; 33.84% statements/lines, 57.14% functions, 71.15% branches |
| Browser smoke | `cd frontend; npm run test:e2e` | 2 Playwright smoke tests passed |

Backend lint, strict TypeScript build, and Prettier passed. Frontend lint, production build, and Prettier passed.

The frontend coverage figure is below the project target. It is reported transparently rather than hidden; the remaining work is comprehensive page-level query/mutation and navigation coverage.
