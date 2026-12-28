/**
 * Resolve a project image reference. Local filenames live under /assets/images/;
 * absolute URLs point straight at each project's own repo/site logo or favicon.
 */
export function resolveProjectImage(ref: string | undefined): string {
	const value = ref ?? "";
	if (/^(https?:)?\/\//.test(value) || value.startsWith("/")) return value;
	return `/assets/images/${value}`;
}

/**
 * Small raster variants for the 40px icons in the portfolio list. The full
 * images stay for cards, the atlas and previews; these keep the list light.
 */
const PORTFOLIO_THUMBS: Record<string, string> = {
	"tiger.webp": "tiger-sm.webp",
	"ttp.webp": "ttp-sm.webp",
	"minecraft.webp": "minecraft-sm.webp",
	"suprememc.webp": "suprememc-sm.webp",
	"shelly_pearl_studio.webp": "shelly_pearl_studio-sm.webp",
};

export function resolveProjectThumb(ref: string | undefined): string {
	const full = resolveProjectImage(ref);
	const match = full.match(/^\/assets\/images\/(.+)$/);
	const thumb = match ? PORTFOLIO_THUMBS[match[1]] : undefined;
	return thumb ? `/assets/images/${thumb}` : full;
}
