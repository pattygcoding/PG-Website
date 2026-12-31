import React, { act } from "react";
import { existsSync } from "node:fs";
import path from "node:path";
import { createRoot } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import english from "@/assets/lang/en_us.json";
import links from "@/assets/links/links.json";
import { resolveProjectImage } from "@/assets/projects/projectImage";
import { projects as menuProjects } from "@/menu/projectCatalog";
import { LanguageProvider } from "@/lang/languageContext";
import AppRoutes from "@/routes/AppRoutes";
import Tigridcraft from "./Tigridcraft";

vi.mock("@/components/social-media", () => ({ SocialMedia: () => null }));
vi.mock("@/components/site-footer", () => ({ default: () => null }));

const repoRoot = path.resolve(__dirname, "../../../..");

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
});

test("renders the Tigridcraft page with lockups, screenshots in README order, sample script, and links", async () => {
	await act(async () => root.render(
		<LanguageProvider>
			<MemoryRouter initialEntries={["/tigridcraft"]}>
				<Tigridcraft />
			</MemoryRouter>
		</LanguageProvider>,
	));

	const lockups = Array.from(container.querySelectorAll<HTMLImageElement>("h1 img")).map((img) => img.getAttribute("src"));
	expect(lockups).toEqual([
		"/assets/images/tigridcraft/lockup-light.webp",
		"/assets/images/tigridcraft/lockup-dark.webp",
	]);

	const screenshots = Array.from(container.querySelectorAll<HTMLImageElement>(".tigridcraft-gallery img"));
	expect(screenshots.map((img) => img.getAttribute("src"))).toEqual([
		"/assets/images/tigridcraft/screenshot-tab.webp",
		"/assets/images/tigridcraft/screenshot-dialog.webp",
		"/assets/images/tigridcraft/screenshot-results.webp",
	]);
	screenshots.forEach((img) => expect((img.getAttribute("alt") ?? "").length).toBeGreaterThan(20));

	expect(container.querySelector('a[href="https://github.com/pattygcoding/tigridcraft"]')).not.toBeNull();
	expect(container.querySelector('a[href="/tiger"]')).not.toBeNull();
	expect(container.textContent).toContain('import * as gridcraft from "gridcraft";');
	expect(container.textContent).toContain("gridcraft-cli tiger summary.tg");
	expect(container.querySelectorAll(".tigridcraft-adds li").length).toBe(english.tigridcraft.adds.length);
	expect(container.querySelectorAll(".tigridcraft-limits li").length).toBe(english.tigridcraft.limits.length);
});

test("routes /tigridcraft and /tigridcraft.html to the Tigridcraft page", async () => {
	await act(async () => root.render(
		<LanguageProvider>
			<MemoryRouter initialEntries={["/tigridcraft"]}>
				<AppRoutes />
			</MemoryRouter>
		</LanguageProvider>,
	));
	expect(container.querySelector("main.tigridcraft-page")).not.toBeNull();

	await act(async () => root.render(
		<LanguageProvider>
			<MemoryRouter initialEntries={["/tigridcraft.html"]}>
				<AppRoutes />
			</MemoryRouter>
		</LanguageProvider>,
	));
	expect(container.querySelector("main.tigridcraft-page")).not.toBeNull();
});

test("includes tigridcraft in the featured menu catalog with the /tigridcraft path", () => {
	const featured = menuProjects.filter((entry) => !entry.children);
	const entry = featured.find((item) => item.key === "tigridcraft");
	expect(entry).toBeDefined();
	expect(entry?.path).toBe("/tigridcraft");
	expect(typeof entry?.icon).toBe("function");
});

test("resolves the tigridcraft portfolio image to an existing local asset", () => {
	const portfolioImages = links.portfolio as Record<string, string>;
	expect(portfolioImages.tigridcraft).toBe("tigridcraft.webp");
	const resolved = resolveProjectImage(portfolioImages.tigridcraft);
	expect(resolved).toBe("/assets/images/tigridcraft.webp");
	expect(existsSync(path.join(repoRoot, "public", resolved.slice(1)))).toBe(true);
});
