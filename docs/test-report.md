# Test report

Generated on 13 December 2026 against the local Docker Mongo replica set.

| Area | Command | Result |
| --- | --- | --- |
| Backend unit/integration | `cd backend; npm run test:coverage` | 96 tests passed; 92.70% statements/lines, 94.28% functions, 92.24% branches |
| Frontend components | `cd frontend; npm run test:coverage` | 20 tests passed; 50.40% statements/lines, 61.53% functions, 80.31% branches |
| Browser checks | `cd frontend; npm run test:e2e` | 3 Playwright checks passed: Login, Register, and a live register → book → cancel journey |

Backend and frontend lint, strict TypeScript builds, browser checks, and Prettier passed.

The frontend coverage figure is below the project target. It is reported transparently rather than hidden; the remaining work is comprehensive page-level query/mutation and navigation coverage.
