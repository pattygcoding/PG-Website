import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import english from "@/assets/lang/en_us.json";
import AccessibilityService from "./AccessibilityService";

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
	container = document.createElement("div");
	document.body.appendChild(container);
	root = createRoot(container);
});

afterEach(() => {
	act(() => root.unmount());
	container.remove();
});

test("renders the accessibility offer, its legal notice, and the services link", () => {
	act(() => root.render(<MemoryRouter><AccessibilityService /></MemoryRouter>));
	expect(container.querySelector("h1")?.textContent).toBe(english.services.accessibility.title);
	expect(container.querySelectorAll(".engagement")).toHaveLength(english.services.accessibility.engagements.length);
	const text = container.textContent ?? "";
	expect(text).toContain("I am not a lawyer");
	expect(text).toContain("do not guarantee");
	expect(text).toContain(english.contact.email);
	expect(container.querySelector('a[href="/services"]')).not.toBeNull();
	expect(container.querySelector('a[href="/contact"]')).not.toBeNull();
});

test("links the accessibility service card from the services list", () => {
	expect(english.services.groups[1].entries[0]).toMatchObject({
		key: "accessibility",
		link: "/services/accessibility",
	});
});
