# CoCreate Log

`@cocreate/log` provides separate server and browser logging implementations
behind one package contract. The server implementation captures and persists
console output independently in each server process. The browser implementation
is opt-in and is not initialized by CoCreate Client.

See the [architecture](specifications/architecture.md) and [API contract](specifications/api.md).

## Package entry points

```js
// Node.js
import Log from '@cocreate/log';
```

Browser bundlers resolve the same package import to the client entry:

```js
// Browser
import Log from '@cocreate/log';
```

Explicit subpath imports are available as `@cocreate/log/server` and
`@cocreate/log/client`.

## Server

The server initializes the implementation with its server instance:

```js
this.log = await Log.init(this);
```

Initialization returns the callable process-local logger with `save()`,
`start()`, and `stop()` attached. Each log entry is pushed directly through DB
into `primary.logs` or its process's `worker<ID>.logs` field on the server State
record. DB handles the mutation and its persistence oplog; Log adds no batch
queue, log file, Send relay, or IPC relay.

## Client (available, not yet consumed)

The browser logger does nothing until `start()` is called. It accepts only
errors whose stack contains a configured module path. `sendLogs` is an
injected batch transport so the eventual client integration can choose its
CRUD/API route without coupling the logger to a database schema now.

```js
import Log from '@cocreate/log/client';

const clientLog = Log.init({
    includeModules: ['/src/components/'],
    sendLogs: async entries => {
        // Connect this to the selected client CRUD/API flow when adopted.
    }
});

clientLog.start();
```

The client implementation listens for uncaught errors and unhandled promise
rejections, and wraps `console.error` to capture error values. Calls to
`capture(error)` are available for selected component catch blocks. It does
not capture informational logs or errors without a matching module path.

Options:

| Option | Default | Purpose |
| --- | --- | --- |
| `includeModules` | `[]` | Stack path fragments allowed into the queue. |
| `sendLogs` | `undefined` | Async callback that receives each batch. |
| `maxBatchSize` | `20` | Maximum entries sent in one batch. |
| `maxQueueSize` | `1000` | Maximum entries held in memory. |
| `flushIntervalMs` | `1500` | Interval between flush attempts. |

Call `stop()` to remove listeners and flush the remaining queue. If sending a
batch fails, its entries are returned to the in-memory queue.

The browser data model, transport, and production stack format still need
review before the client logger is enabled in an application.
