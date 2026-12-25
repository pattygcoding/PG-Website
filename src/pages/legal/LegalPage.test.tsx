import React, { act } from "react";
import { createRoot } from "react-dom/client";
import english from "@/assets/lang/en_us.json";
import LegalPage from "./LegalPage";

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
	mockUseLang.mockReturnValue({ lang: "es_mx", t: resolve });
	container = document.createElement("div");
	document.body.appendChild(container);
	root = createRoot(container);
});

afterEach(() => {
	act(() => root.unmount());
	container.remove();
});

test("renders the accessibility statement and marks English content for other locales", () => {
	act(() => root.render(<LegalPage docKey="accessibility" />));
	expect(container.querySelector("h1")?.textContent).toBe(english.legal.accessibility.title);
	expect(container.querySelectorAll(".legal-section")).toHaveLength(english.legal.accessibility.sections.length);
	expect(container.querySelector(".legal-document")?.getAttribute("lang")).toBe("en");
	expect(container.textContent).toContain(english.contact.email);
});
