const STORAGE_KEY = "pg-motion-paused";

export const isMotionPaused = (): boolean =>
	typeof document !== "undefined" && document.documentElement.dataset.motion === "paused";

export const applyMotionPreference = (paused: boolean): void => {
	if (typeof document === "undefined") return;
	document.documentElement.dataset.motion = paused ? "paused" : "playing";
	window.dispatchEvent(new Event("motionchange"));
};

export const readMotionPreference = (): boolean => {
	try {
		return window.localStorage.getItem(STORAGE_KEY) === "true";
	} catch {
		return false;
	}
};

export const initMotionPreference = (): void => {
	applyMotionPreference(readMotionPreference());
};

export const saveMotionPreference = (paused: boolean): void => {
	try {
		window.localStorage.setItem(STORAGE_KEY, String(paused));
	} catch {
		// Storage can be unavailable in private browsing modes; the session state still works.
	}
};
