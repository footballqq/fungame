// Persistent per-player JSON storage (loaded automatically by the platform).
// Survives reloads, browser restarts, and game updates. Direct localStorage,
// sessionStorage, and indexedDB throw SecurityError in game iframes.
// Call via `window.pillowfort?.storage`.
// Limits: <= 64 KB JSON per key, up to 64 keys, <= 256 KB total per player.

declare namespace pillowfort {
  const storage: Storage;

  interface Storage {
    // Reads stored JSON for `key`, or returns `defaultValue` (null if omitted).
    get<T = unknown>(key: string, defaultValue?: T): Promise<T | null>;

    // Saves JSON-serializable `value` to host cache + cloud; returns saved copy.
    set<T>(key: string, value: T): Promise<T>;

    delete(key: string): Promise<void>;
    clear(): Promise<void>;
    keys(): Promise<string[]>;

    // Runs `callback` on tab hide/close, host flush, and every `intervalMs`
    // (default 10000, min 1000; 0 disables timer). Persists returned
    // `{ [key]: value }` entries (or single value when `key` is set). Returns
    // `unsubscribe()`.
    onAutoSave(
      callback: (
        reason: string,
      ) =>
        | Record<string, unknown>
        | unknown
        | void
        | Promise<Record<string, unknown> | unknown | void>,
      options?: {intervalMs?: number; key?: string},
    ): () => void;
  }
}
