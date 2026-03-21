# canopy/web-worker

Typed Web Worker message passing with zero-copy Transferable support and worker pools.

## Installation

```
canopy install canopy/web-worker
```

## Core Concept

Web Workers run JavaScript in a background thread, keeping the main thread free for rendering. This package provides a typed TEA integration: workers are identified by `WorkerId`, messages are sent and received as typed values, and large binary payloads can be transferred without copying using the Transferable API.

Workers are spawned from a URL pointing to a compiled worker script. The `Worker.Pool` module manages a fixed set of workers and distributes work across them.

## Quick Start

```canopy
import Worker
import Worker.Error exposing (Error)


type Msg
    = WorkerReady Worker.WorkerId
    | WorkerResponse Worker.IncomingMessage
    | WorkerFailed Error


-- Spawn a worker
spawnWorker : Cmd Msg
spawnWorker =
    Worker.spawn
        { url = "/workers/compute.js", name = Just "compute" }
        WorkerReady


-- Send a message once the worker is ready
sendWork : Worker.WorkerId -> Cmd Msg
sendWork workerId =
    Worker.send workerId { payload = "start", data = [] }


-- Listen for responses
subscriptions : Model -> Sub Msg
subscriptions model =
    case model.workerId of
        Just workerId ->
            Worker.listen workerId
                { onMessage = WorkerResponse
                , onError = WorkerFailed
                }

        Nothing ->
            Sub.none


-- Clean up when done
teardown : Worker.WorkerId -> Cmd Msg
teardown workerId =
    Worker.terminate workerId
```

## API Summary

### Worker

| Function | Signature | Description |
|---|---|---|
| `spawn` | `SpawnConfig -> (WorkerId -> msg) -> Cmd msg` | Spawn a new worker from a script URL |
| `send` | `WorkerId -> OutgoingMessage -> Cmd msg` | Send a message to a worker (data is copied) |
| `sendWithTransfer` | `WorkerId -> TransferMessage -> Cmd msg` | Send a message transferring ownership of an `ArrayBuffer` |
| `listen` | `WorkerId -> ListenConfig -> Sub msg` | Subscribe to messages from a specific worker |
| `listenAll` | `ListenConfig -> Sub msg` | Subscribe to messages from all active workers |
| `terminate` | `WorkerId -> Cmd msg` | Terminate a worker and release its resources |

### Worker.Pool

Manage a fixed-size pool of workers. `Pool.spawn` creates the pool, `Pool.send` routes a message to the next available worker, and `Pool.terminateAll` shuts the pool down.

### Worker.Error

The `Error` type covers `SpawnFailed String`, `SendFailed WorkerId`, and `WorkerCrashed WorkerId String`.

## Gotchas

**Workers cannot access the DOM.** A worker script runs in a `DedicatedWorkerGlobalScope` with no access to `document`, `window`, or any DOM API. All communication with the page must go through message passing.

**Use Transferable messages for large binary data.** `Worker.send` serializes the message with `structuredClone`, which copies every byte. For `ArrayBuffer` payloads above a few kilobytes, use `Worker.sendWithTransfer` instead. Ownership transfers to the worker and the original buffer becomes detached — do not read it after the send.

**Terminate idle workers.** Workers consume memory and a background thread even when idle. Call `Worker.terminate` as soon as a worker's task is complete, and use `Worker.Pool` when you want to bound the number of live workers.

## License

BSD-3-Clause
