# Test report

Generated on 13 December 2026. Backend figures are from the last successful run against the local Docker Mongo replica set; the Docker daemon was unavailable when this report was refreshed.

| Area | Command | Result |
| --- | --- | --- |
| Backend unit/integration | `cd backend; npm run test:coverage` | Last successful run: 93 tests passed; 92.65% statements/lines, 94.23% functions, 92.18% branches |
| Frontend components | `cd frontend; npm run test:coverage` | 20 tests passed; 50.40% statements/lines, 61.53% functions, 80.31% branches |
| Browser smoke | `cd frontend; npm run test:e2e` | 2 Playwright checks passed, including desktop and 360px no-overflow checks for Login and Register |

Frontend lint and production build passed. Formatting needs one final run after the latest test additions. Backend checks require Docker to be started again before rerunning the real-Mongo suite.

The frontend coverage figure is below the project target. It is reported transparently rather than hidden; the remaining work is comprehensive page-level query/mutation and navigation coverage.
