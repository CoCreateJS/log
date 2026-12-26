/********************************************************************************
 * Copyright (C) 2026 CoCreate and Contributors.
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU Affero General Public License as published
 * by the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
 * GNU Affero General Public License for more details.
 *
 * You should have received a copy of the GNU Affero General Public License
 * along with this program. If not, see <https://www.gnu.org/licenses/>.
 *
 ********************************************************************************/

import util from 'node:util';

let server = null;
let pendingWrites = new Set();
let isConsolePatched = false;

// Preserve native console methods for uninhibited terminal stdout/stderr
const originalConsole = {
    log: console.log.bind(console),
    info: console.info.bind(console),
    warn: console.warn.bind(console),
    error: console.error.bind(console)
};

/**
 * Patches global console log/info/warn/error methods to capture stdout/stderr output.
 */
function patchConsole() {
    if (isConsolePatched) return;

    const createConsoleProxy = (level, originalFn) => {
        return function (...args) {
            // Always execute original console method to print to standard stdout/stderr
            originalFn.apply(console, args);

            try {
                const message = args.map(arg => {
                    if (typeof arg === 'string') return arg;
                    if (arg instanceof Error) return arg.stack || arg.message;
                    return util.inspect(arg, { depth: 3, colors: false });
                }).join(' ');

                log(level, message);
            } catch (err) {
                // Fail gracefully to ensure native console execution is never disrupted
            }
        };
    };

    console.log = createConsoleProxy('info', originalConsole.log);
    console.info = createConsoleProxy('info', originalConsole.info);
    console.warn = createConsoleProxy('warn', originalConsole.warn);
    console.error = createConsoleProxy('error', originalConsole.error);

    isConsolePatched = true;
}

/**
 * Restores original console behavior.
 */
function unpatchConsole() {
    if (!isConsolePatched) return;

    console.log = originalConsole.log;
    console.info = originalConsole.info;
    console.warn = originalConsole.warn;
    console.error = originalConsole.error;

    isConsolePatched = false;
}

/**
 * Captures a log entry in this process.
 *
 * @param {string} level - Log severity level ('info', 'warn', 'error')
 * @param {string} message - Formatted log message text
 * @param {Object|null} metadata - Optional contextual metadata object
 */
export function log(level = 'info', message = '', metadata = null) {
    const sourceWorker = server?.isPrimary ? 'primary' : (server?.workerId || 1);

    const logEntry = {
        timestamp: Date.now(),
        workerId: sourceWorker,
        level,
        message,
        ...(metadata && typeof metadata === 'object' ? { metadata } : {})
    };

    void persistLog(logEntry);
}

/**
 * Pushes one log entry into this process's State record in the database.
 *
 * @param {Object} logEntry - Log item to persist
 */
function persistLog(logEntry) {
    if (!server?.db?.execute) {
        originalConsole.error('[@cocreate/log] Cannot persist process log: DB is unavailable.');
        return Promise.resolve();
    }

    const statePath = server.isPrimary ? 'primary' : `worker${server.workerId ?? 1}`;
    let pending;
    pending = Promise.resolve().then(async () => {
        const response = await server.db.execute({
            execute: 'db.object.update',
            array: 'servers',
            object: {
                uuid: server.id,
                $push: { [`${statePath}.logs`]: logEntry }
            },
            upsert: true,
            organizationId: server.organizationId,
            host: server.host
        });
        const errors = Array.isArray(response?.error)
            ? response.error
            : response?.error ? [response.error] : [];
        if (!response || response.success === false || errors.length) {
            throw new Error(errors.map(error => error?.message || String(error)).join('; ') ||
                'Database rejected the log update');
        }
    }).catch(error => {
        originalConsole.error('[@cocreate/log] Failed to persist process log:', error.message);
    }).finally(() => pendingWrites.delete(pending));
    pendingWrites.add(pending);
    return pending;
}

/** Waits for all log writes already started by this process. */
export async function save() {
    while (pendingWrites.size) {
        await Promise.all([...pendingWrites]);
    }
}

/** Starts or resumes process-local console capture. */
export function start() {
    patchConsole();
}

/**
 * Stops or pauses this process's logging service.
 *
 * @returns {Promise<void>}
 */
export async function stop() {
    await save();
    unpatchConsole();
}

/**
 * Initializes the LogManager service and starts logging.
 *
 * @param {Object} serverInstance - Core server instance
 * @returns {Promise<Function>} Callable logger with save, start, and stop methods
 */
export async function init(serverInstance) {
    server = serverInstance;
    start();

    Object.assign(log, { save, start, stop });
    return log;
}

export default {
    init
};
