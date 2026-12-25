import React, { act } from "react";
import { createRoot } from "react-dom/client";
import english from "@/assets/lang/en_us.json";
import MotionToggle from "./MotionToggle";

const { mockUseLang } = vi.hoisted(() => ({ mockUseLang: vi.fn() }));
vi.mock("@/lang/languageContext", async (importOriginal) => ({
	...(await importOriginal<typeof import("@/lang/languageContext")>()),
	useLang: mockUseLang,
}));

const resolve = (key: string): unknown =>
	key.split(".").reduce<unknown>((value, part) =>
		value && typeof value === "object" ? (value as Record<string, unknown>)[part] : undefined, english);

let container: HTMLDivElement;
let root: ReturnType<typeof createRoot>;

beforeEach(() => {
	global.IS_REACT_ACT_ENVIRONMENT = true;
	mockUseLang.mockReturnValue({ lang: "en_us", t: resolve });
	window.localStorage.clear();
	document.documentElement.dataset.motion = "playing";
	container = document.createElement("div");
	document.body.appendChild(container);
	root = createRoot(container);
});

afterEach(() => {
	act(() => root.unmount());
	container.remove();
});

test("pauses the background motion and remembers the choice", () => {
	act(() => root.render(<MotionToggle />));
	const button = container.querySelector<HTMLButtonElement>(".motion-toggle")!;
	expect(button.textContent).toBe(english.motion.pause);
	act(() => button.click());
	expect(document.documentElement.dataset.motion).toBe("paused");
	expect(window.localStorage.getItem("pg-motion-paused")).toBe("true");
	expect(button.textContent).toBe(english.motion.play);
	act(() => button.click());
	expect(document.documentElement.dataset.motion).toBe("playing");
	expect(window.localStorage.getItem("pg-motion-paused")).toBe("false");
});
