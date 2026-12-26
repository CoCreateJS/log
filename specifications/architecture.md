# Architecture

`@cocreate/log` provides separate client and server implementations selected
by package export conditions. The Node and default exports resolve to
`src/server.js`; browser bundlers resolve to `src/client.js`. Explicit
`@cocreate/log/server` and `@cocreate/log/client` subpaths are also available.

The server implementation captures console output independently in each
process. The primary persists its entries under `primary.logs`; each worker
persists its entries under its own `worker<ID>.logs` State record. Each process
pushes entries through DB directly. DB owns mutation distribution and its
persistence oplog; Log has no secondary queue or transport relay.

The client implementation is opt-in and is not initialized by CoCreate Client.
It filters reports by configured stack path fragments, captures error-level
events, and hands batches to a caller-provided transport. This keeps browser
transport and database schema decisions outside the logger package until a
client integration is selected.

The two implementations currently share package-level purpose and log-entry
fields, while transport, configuration, lifecycle, and runtime integrations
remain environment-specific.
