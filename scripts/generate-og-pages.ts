// Link-preview crawlers (LinkedIn, Slack, etc.) don't run JS, so each route needs static OG tags.
import fs from "fs";
import path from "path";
import t from "../src/assets/lang/en_us.json";
const en = t as typeof t & { experience: { title: string; description: string }; services: { title: string; description: string; accessibility: { title: string; description: string } }; legal: { privacy: { title: string; description: string }; terms: { title: string; description: string }; accessibility: { title: string; description: string } } };

const SITE = "https://www.pattygcoding.com";
const BUILD_DIR = path.join(__dirname, "..", "build");
const IMG = (name: string): string => `${SITE}/assets/images/${name}`;

const pages = [
	{ route: "about", title: t.about.title, description: t.tab.description, image: IMG("professional.png") },
	{ route: "experience", title: en.experience.title, description: en.experience.description, image: IMG("professional.png") },
	{ route: "services", title: en.services.title, description: en.services.description, image: IMG("logo.png") },
	{ route: "services/accessibility", title: en.services.accessibility.title, description: en.services.accessibility.description, image: IMG("logo.png") },
	{ route: "portfolio", title: t.portfolio.title, description: "Projects across SaaS products, programming languages, WebAssembly apps, and developer tools.", image: IMG("logo.png") },
	{ route: "contact", title: t.contact.title, description: t.contact.description, image: IMG("logo.png") },
	{ route: "tiger", title: t.tiger.title, description: t.tiger.description, image: IMG("tiger.png") },
	{ route: "formatter", title: t.formatter.title, description: t.formatter.description, image: IMG("formatter.png") },
	{ route: "languages", title: t.languages.title, description: t.languages.description, image: IMG("map.png") },
	{ route: "credits", title: t.credits.title, description: t.credits.description, image: IMG("logo.png") },
	{ route: "privacy", title: en.legal.privacy.title, description: en.legal.privacy.description, image: IMG("logo.png") },
	{ route: "terms", title: en.legal.terms.title, description: en.legal.terms.description, image: IMG("logo.png") },
	{ route: "accessibility", title: en.legal.accessibility.title, description: en.legal.accessibility.description, image: IMG("logo.png") },
];

const escapeAttr = (s: unknown): string => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const setMeta = (html: string, attr: string, key: string, value: string): string => {
	const re = new RegExp(`(<meta\\s+${attr}="${key}"\\s+content=")[^"]*(")`);
	if (!re.test(html)) throw new Error(`Missing <meta ${attr}="${key}"> in build/index.html`);
	return html.replace(re, `$1${escapeAttr(value)}$2`);
};

const template = fs.readFileSync(path.join(BUILD_DIR, "index.html"), "utf8");

for (const { route, title, description, image } of pages) {
	const url = `${SITE}/${route}`;
	const fullTitle = `${title} · ${t.tab.title}`;
	let html = template
		.replace(/<title>[^<]*<\/title>/, `<title>${escapeAttr(fullTitle)}</title>`)
		.replace(/(<link\s+rel="canonical"\s+href=")[^"]*(")/, `$1${url}$2`);
	html = setMeta(html, "name", "description", description);
	html = setMeta(html, "property", "og:title", fullTitle);
	html = setMeta(html, "property", "og:description", description);
	html = setMeta(html, "property", "og:image", image);
	html = setMeta(html, "property", "og:image:alt", title);
	html = setMeta(html, "property", "og:url", url);
	html = setMeta(html, "name", "twitter:title", fullTitle);
	html = setMeta(html, "name", "twitter:description", description);
	html = setMeta(html, "name", "twitter:image", image);
	// GitHub Pages serves /about from about.html without a trailing-slash redirect.
	const target = path.join(BUILD_DIR, `${route}.html`);
	fs.mkdirSync(path.dirname(target), { recursive: true });
	fs.writeFileSync(target, html);
}

console.log(`Generated OG pages for: ${pages.map((p) => p.route).join(", ")}`);

// A parent route that also has nested pages (e.g. /services/accessibility) creates
// a directory next to its .html file. Give that directory the same page as its
// index so /services still renders the services page.
for (const parent of pages.filter((p) => pages.some((other) => other.route.startsWith(`${p.route}/`)))) {
	const dir = path.join(BUILD_DIR, parent.route);
	fs.mkdirSync(dir, { recursive: true });
	fs.copyFileSync(path.join(BUILD_DIR, `${parent.route}.html`), path.join(dir, "index.html"));
}
