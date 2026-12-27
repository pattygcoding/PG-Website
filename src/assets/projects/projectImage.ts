/**
 * Resolve a project image reference. Local filenames live under /assets/images/;
 * absolute URLs point straight at each project's own repo/site logo or favicon.
 */
export function resolveProjectImage(ref: string | undefined): string {
	const value = ref ?? "";
	if (/^(https?:)?\/\//.test(value) || value.startsWith("/")) return value;
	return `/assets/images/${value}`;
}
