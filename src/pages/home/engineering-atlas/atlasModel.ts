import english from "../../../assets/lang/en_us.json";
import projectsData from "../../../assets/projects/projects";
import skillsData from "../../../assets/skills/skills.json";

export interface AtlasProject {
	id: string;
	skills: string[];
	domain: string;
	image: string;
	to?: string;
	family: string;
	x: number;
	y: number;
}

export interface AtlasConnection {
	source: string;
	target: string;
	family: string;
}

export interface AtlasFamily {
	id: string;
	projects: string[];
	x: number;
	y: number;
}

interface FeaturedProject {
	id: string;
	domain: string;
	skills: string[];
	image: string;
	to?: string;
	x: number;
	y: number;
}

const featuredProjects: FeaturedProject[] = [
    { id: "takeoff_engine", domain: "products", skills: ["react", "node", "pipelines"], image: "takeoff_engine", x: 24, y: 19 },
    { id: "inventory_register", domain: "products", skills: ["angular", "node", "access"], image: "inventory_register", x: 73, y: 17 },
    { id: "grocery_app", domain: "products", skills: ["dotnet", "sql", "testing"], image: "grocery_app", x: 84, y: 49 },
    { id: "payrollobol", domain: "systems", skills: ["cobol", "sql", "svelte"], image: "payrollobol", x: 72, y: 81 },
    { id: "interop", domain: "systems", skills: ["interop", "testing"], image: "interop", x: 26, y: 81 },
    { id: "formatter", domain: "systems", skills: ["go", "wasm", "pipelines"], image: "formatter", to: "/formatter", x: 14, y: 49 },
    { id: "portfolio_website", domain: "experiences", skills: ["react", "wasm", "accessibility"], image: "portfolio_website", x: 48, y: 8 },
    { id: "biblioteca", domain: "experiences", skills: ["python", "pipelines"], image: "biblioteca", to: "/languages", x: 49, y: 92 },
];

const skillAliases: Record<string, string> = { reactjs: "react", nodejs: "node", webassembly: "wasm", unit_testing: "testing", postgreql: "postgresql" };
export const ATLAS_SKILL_LABELS: Record<string, string> = Object.fromEntries(Object.values(skillsData).flat().map(({ id, name }) => [skillAliases[id] || id, name]));
const domains: Record<string, string> = {
    connect_four: "experiences", alkalab: "experiences", snake: "experiences", suprememc: "experiences", rustcraft: "experiences",
    chess_engine: "experiences",
    tesselmapper: "products", shelly_pearl_studio: "products", tiger_tailgating_pros: "products", educational_experience: "experiences", professional_experience: "experiences", rubix_cube_solver: "experiences",
};
// Projects without an on-site route fall back to their portfolio entry link.
const routes: Record<string, string> = { tiger_programming_language: "/tiger", tigridcraft: "/tigridcraft" };
const projectIds: string[] = [...featuredProjects.map(({ id }) => id), ...Object.keys(english.portfolio.entries).filter((id) => !featuredProjects.some((project) => project.id === id))];
export const ATLAS_HUB = "portfolio_website";
export const ATLAS_FAMILIES: AtlasFamily[] = [
    { id: "official_websites", projects: ["takeoff_engine", "shelly_pearl_studio", "tiger_tailgating_pros", "tesselmapper"] },
    { id: "business", projects: ["inventory_register", "grocery_app", "payrollobol"] },
    { id: "markets", projects: ["pit_matching_engine"] },
    { id: "minecraft", projects: ["suprememc", "minecraft_json_generator", "rustcraft"] },
    { id: "wasm", projects: ["formatter", "alkalab", "chess_engine", "snake", "rubix_cube_solver", "reclaim_4160", "tiger_programming_language"] },
    { id: "libraries", projects: ["scripting_library"] },
    { id: "languages", projects: ["interop", "connect_four", "turing_machine", "rijndael_encryption"] },
    { id: "automation", projects: ["biblioteca", "python_maps", "pdf_builder", "neovim_config", "tigridcraft"] },
    { id: "experience", projects: ["professional_experience", "educational_experience"] },
].map((family, index, families) => {
    const angle = -Math.PI / 2 + index * Math.PI * 2 / families.length;
    return { ...family, x: 50 + Math.cos(angle) * 32, y: 50 + Math.sin(angle) * 35 };
});
export const ATLAS_SIZE: { width: number; height: number } = { width: 2600, height: 2000 };

export const ATLAS_PROJECTS: AtlasProject[] = projectIds.map((id) => {
    const featured = featuredProjects.find((project) => project.id === id);
    const skills = [...new Set([
        ...(featured?.skills || []),
        ...projectsData.projects.filter((project) => project.group === id).flatMap((project) => project.skills.map((skill) => skillAliases[skill] || skill)),
    ])];
    const family = ATLAS_FAMILIES.find((entry) => entry.projects.includes(id));
    const position = family?.projects.indexOf(id) || 0;
    const angle = -Math.PI / 2 + position * Math.PI * 2 / (family?.projects.length || 1);
    // A family of five fits the ring the original layout used; more members would
    // crowd the neighbours the map promises never to overlap, so the ring grows with
    // the family rather than the family being spread thinner.
    const radiusScale = Math.max(1, ((family?.projects.length || 1) - 1) / 4);
    return {
        id, skills, domain: featured?.domain || domains[id] || "systems", image: id,
        to: featured?.to || routes[id],
        family: family?.id || "portfolio",
        x: family ? family.x + Math.cos(angle) * 230 * radiusScale / ATLAS_SIZE.width * 100 : 50,
        y: family ? family.y + Math.sin(angle) * 130 * radiusScale / ATLAS_SIZE.height * 100 : 50,
    };
});

export const ATLAS_CONNECTIONS: AtlasConnection[] = ATLAS_PROJECTS.flatMap((project, index) =>
    ATLAS_PROJECTS.slice(index + 1).flatMap((other) => {
        const hubConnection = project.id === ATLAS_HUB || other.id === ATLAS_HUB;
        if (!hubConnection && project.family !== other.family) return [];
        return [{ source: project.id, target: other.id, family: hubConnection ? "portfolio" : project.family }];
    })
);

export function filterAtlasProjects(
	domain: string,
	query: string,
	entries: Record<string, { title?: string } | undefined>,
	skillLabels: Record<string, string> = {},
): AtlasProject[] {
    const normalized = query.trim().toLocaleLowerCase();
    return ATLAS_PROJECTS.filter((project) =>
        (domain === "all" || project.domain === domain) &&
        (!normalized || `${entries[project.id]?.title || ""} ${project.skills.map((skill) => skillLabels[skill] || skill).join(" ")}`.toLocaleLowerCase().includes(normalized))
    );
}

export function getConnectedProjects(id: string): string[] {
    return ATLAS_CONNECTIONS.flatMap((connection) => {
        if (connection.source === id) return [connection.target];
        if (connection.target === id) return [connection.source];
        return [];
    });
}