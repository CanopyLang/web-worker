# canopy/web-worker — TODO

## Status: Has Critical Bug (v1.0.0)

Web Worker integration with effect module, pool distribution, error handling.

---

## Critical: Bugs to Fix

- [ ] **`onSelfMsg` silently drops all worker messages** — In `Worker.can`, the `onSelfMsg` handler returns `Task.succeed state` for all 3 message types (WorkerMessage, WorkerErrorMsg, WorkerReady). Messages from workers NEVER reach the application. Fix to dispatch messages to subscribers.

---

## Features to Add

- [ ] SharedWorker support
- [ ] Worker module bundling — auto-bundle worker code
- [ ] Transferable objects — zero-copy ArrayBuffer transfer
- [ ] Worker type safety — typed message channels
- [ ] `Worker.Comlink` — RPC-style communication (call functions on worker, get results)
- [ ] Worker lifecycle events — ready, busy, idle status tracking
- [ ] Worker error recovery — automatic restart on crash

---

## Test Improvements

- [ ] Decent coverage (2 test files) — add regression test for onSelfMsg bug fix
- [ ] Add integration tests for worker message passing
- [ ] Add tests for Pool distribution strategies
