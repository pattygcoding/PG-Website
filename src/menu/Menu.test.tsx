import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import Menu from "./Menu";

vi.mock("@/lang/languageContext", () => ({ useLang: () => ({ t: (key: string) => key }) }));
vi.mock("./lang", () => ({ Lang: () => <button type="button">Language</button> }));
vi.mock("@/components/theme-toggle", () => ({ ThemeToggle: () => <button type="button">Theme</button> }));

let container: HTMLDivElement;
let root: ReturnType<typeof createRoot>;

beforeEach(() => {
	global.IS_REACT_ACT_ENVIRONMENT = true;
	container = document.createElement("div");
	document.body.appendChild(container);
	root = createRoot(container);
});

afterEach(() => {
	act(() => root.unmount());
	container.remove();
	vi.restoreAllMocks();
});

const click = (selector: string) => act(() => container.querySelector<HTMLElement>(selector)!.click());

function renderMenu(path = "/portfolio") {
	act(() => root.render(<MemoryRouter initialEntries={[path]}><Menu /><main><button>Background</button></main></MemoryRouter>));
	click('[aria-label="Open menu"]');
}

test("does not render viewport border overlays with the menu closed or open", () => {
	act(() => root.render(<MemoryRouter><Menu /></MemoryRouter>));
	expect(container.querySelector(".br-top, .br-bottom, .br-left, .br-right")).toBeNull();
	click('[aria-label="Open menu"]');
	expect(container.querySelector(".br-top, .br-bottom, .br-left, .br-right")).toBeNull();
});

test("opens a modal, locks the page, and restores focus on Escape", () => {
	renderMenu();
	expect(container.querySelector('[role="dialog"][aria-modal="true"]')).not.toBeNull();
	expect(document.body.classList.contains("ovhidden")).toBe(true);
	expect(container.querySelector("main")!.hasAttribute("inert")).toBe(true);
	act(() => window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" })));
	expect(container.querySelector(".atlas-menu")).toBeNull();
	expect(document.body.classList.contains("ovhidden")).toBe(false);
	expect(container.querySelector("main")!.hasAttribute("inert")).toBe(false);
	expect(document.activeElement).toBe(container.querySelector('[aria-label="Open menu"]'));
});

test("previews hovered and keyboard-focused destinations without navigating", () => {
	renderMenu();
	expect(container.querySelector(".atlas-menu__preview h2")!.textContent).toBe("menu.portfolio");
	const about = container.querySelector('.atlas-menu__destination[href="/about"]')!;
	// react-dom/test-utils' Simulate was removed in React 19; a real bubbling
	// mouseover is what drives React's synthetic onMouseEnter.
	act(() => about.dispatchEvent(new MouseEvent("mouseover", { bubbles: true })));
	expect(container.querySelector(".atlas-menu__preview h2")!.textContent).toBe("menu.about");
	act(() => container.querySelector<HTMLElement>('.atlas-menu__destination[href="/contact"]')!.focus());
	expect(container.querySelector(".atlas-menu__preview h2")!.textContent).toBe("menu.contact");
	expect(container.querySelector('.atlas-menu__destination[aria-current="page"]')!.getAttribute("href")).toBe("/portfolio");
});

test("expands all project links and closes after selecting one", () => {
	renderMenu();
	const projects = container.querySelector<HTMLElement>('[aria-controls="menu-projects"]')!;
	act(() => projects.click());
	expect(projects.getAttribute("aria-expanded")).toBe("true");
	const arcade = container.querySelector<HTMLElement>('[aria-controls="menu-project-arcade"]')!;
	const arcadeHome = container.querySelector<HTMLAnchorElement>(".atlas-menu__project-landing")!;
	// The row opens the subprojects; the arcade site itself is on the button beside it.
	expect(arcade.tagName).toBe("BUTTON");
	expect(arcade.className).toContain("atlas-menu__group-toggle--with-link");
	expect(arcadeHome.getAttribute("href")).toBe("https://arcade.pattygcoding.com");
	expect(arcadeHome.getAttribute("target")).toBe("_blank");
	expect(arcade.getAttribute("aria-expanded")).toBe("false");
	expect(Array.from(container.querySelectorAll("#menu-projects a"), (link: Element) => link.getAttribute("href"))).toEqual(["https://arcade.pattygcoding.com", "/formatter", "/languages", "https://scripts.pattygcoding.com/", "/tiger", "/tigridcraft"]);
	act(() => arcade.click());
	expect(arcade.getAttribute("aria-expanded")).toBe("true");
	expect(Array.from(container.querySelectorAll("#menu-projects a"), (link: Element) => link.getAttribute("href"))).toEqual(["https://arcade.pattygcoding.com", "https://arcade.pattygcoding.com/alkalab", "https://arcade.pattygcoding.com/chess", "https://arcade.pattygcoding.com/reclaim", "https://arcade.pattygcoding.com/rubik", "https://arcade.pattygcoding.com/rustcraft", "https://arcade.pattygcoding.com/snake", "https://arcade.pattygcoding.com/suprememc", "/formatter", "/languages", "https://scripts.pattygcoding.com/", "/tiger", "/tigridcraft"]);
	click('#menu-projects a[href="/formatter"]');
	expect(container.querySelector(".atlas-menu")).toBeNull();
	expect(document.body.classList.contains("ovhidden")).toBe(false);
});

test("opens the scripting library on its own site in a new tab", () => {
	renderMenu();
	click('[aria-controls="menu-projects"]');
	const library = container.querySelector<HTMLAnchorElement>('#menu-projects a[href="https://scripts.pattygcoding.com/"]')!;
	expect(library.getAttribute("target")).toBe("_blank");
	expect(library.getAttribute("rel")).toBe("noopener noreferrer");
});

test("expands the framework trees dropdown into its subdomain links", () => {
	renderMenu();
	click('[aria-controls="menu-projects"]');
	// Every group's row is its own dropdown; Framework Trees has no landing page,
	// so it carries no link beside it either.
	const group = container.querySelector<HTMLElement>('[aria-controls="menu-project-framework_trees"]')!;
	// Framework Trees is a dropdown, not a link: its row carries no anchor of its own.
	const rows = container.querySelectorAll("#menu-projects > li");
	expect(rows[1].querySelector("a")).toBeNull();
	expect(rows[1].querySelector(".atlas-menu__group-toggle")).toBe(group);
	expect(rows[1].querySelector(".atlas-menu__project-landing")).toBeNull();
	expect(group.getAttribute("aria-expanded")).toBe("false");
	expect(group.getAttribute("aria-controls")).toBe("menu-project-framework_trees");
	expect(container.querySelector("#menu-project-framework_trees")).toBeNull();
	act(() => group.click());
	expect(group.getAttribute("aria-expanded")).toBe("true");
	expect(Array.from(container.querySelectorAll("#menu-project-framework_trees a"), (link: Element) => link.getAttribute("href"))).toEqual([
		"https://connectfour.pattygcoding.com/",
		"https://interop.pattygcoding.com/",
		"https://encryption.pattygcoding.com/",
		"https://turing.pattygcoding.com/",
	]);
	click('#menu-project-framework_trees a[href="https://turing.pattygcoding.com/"]');
	expect(container.querySelector(".atlas-menu")).toBeNull();
	expect(document.body.classList.contains("ovhidden")).toBe(false);
});

test("automatically expands the current project's group", () => {
	renderMenu("/tiger");
	expect(container.querySelector('[aria-controls="menu-projects"]')!.getAttribute("aria-expanded")).toBe("true");
	expect(container.querySelector('#menu-projects [aria-current="page"]')!.getAttribute("href")).toBe("/tiger");
});

test("wraps Tab and Shift+Tab inside the menu", () => {
	vi.spyOn(HTMLElement.prototype, "getClientRects").mockReturnValue([{}] as unknown as DOMRectList);
	renderMenu();
	const first = container.querySelector(".site__header a");
	const last = container.querySelector<HTMLElement>('.atlas-menu__socials a:last-child')!;
	act(() => last.focus());
	act(() => window.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", cancelable: true })));
	expect(document.activeElement).toBe(first);
	act(() => window.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", shiftKey: true, cancelable: true })));
	expect(document.activeElement).toBe(last);
});

test("cleans up the scroll lock and preserves preexisting inert state", () => {
	// React 19 renders the `inert` prop as a real attribute (it is typed as a
	// boolean now), so the pre-existing inert element is expressed directly.
	act(() => root.render(<MemoryRouter><Menu /><main inert><button>Background</button></main></MemoryRouter>));
	click('[aria-label="Open menu"]');
	click('[aria-label="Close menu"]');
	expect(container.querySelector("main")!.hasAttribute("inert")).toBe(true);
	expect(document.body.classList.contains("ovhidden")).toBe(false);
});