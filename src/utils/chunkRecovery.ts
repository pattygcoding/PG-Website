const RELOAD_KEY = "pg-chunk-reload-at";
const RELOAD_WINDOW_MS = 45000;

/** True when an error came from a lazy route chunk failing to load (usually after a deploy). */
export function isChunkLoadError(error: unknown): boolean {
    const message = error instanceof Error ? `${error.name} ${error.message}` : String(error);
    return /dynamically imported module|Importing a module script failed|ChunkLoadError|Loading chunk .* failed|Failed to fetch/i.test(message);
}

/** Allow one automatic reload per window so a broken deploy cannot loop forever. */
export function allowChunkReload(): boolean {
    try {
        const last = Number(sessionStorage.getItem(RELOAD_KEY) || "0");
        if (Date.now() - last < RELOAD_WINDOW_MS) {
            return false;
        }
        sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
        return true;
    } catch {
        return false;
    }
}
