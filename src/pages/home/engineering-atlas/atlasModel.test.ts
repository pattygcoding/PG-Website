import { ATLAS_PROJECTS, ATLAS_CONNECTIONS, ATLAS_FAMILIES, ATLAS_HUB, ATLAS_SIZE, ATLAS_SKILL_LABELS, filterAtlasProjects, getConnectedProjects } from "./atlasModel";
import english from "../../../assets/lang/en_us.json";
import links from "../../../assets/links/links.json";

const entries = Object.fromEntries(ATLAS_PROJECTS.map((project) => [project.id, { title: project.id }]));
const portfolioEntries = english.portfolio.entries as Record<string, { title: string; text: string; link: string }>;
const portfolioImages = links.portfolio as Record<string, string>;
const atlasSkillLabels = english.home.atlas.skills as Record<string, string>;

test("each project and connection has a unique, valid identity", () => {
    const ids = ATLAS_PROJECTS.map((project) => project.id);
    expect(new Set(ids).size).toBe(ids.length);
    const edges = ATLAS_CONNECTIONS.map(({ source, target, family }) => {
        expect(ids).toContain(source);
        expect(ids).toContain(target);
        expect(source).not.toBe(target);
        expect(family).toBeTruthy();
        return `${source}:${target}`;
    });
    expect(new Set(edges).size).toBe(edges.length);
});

test("filters intersect domain and case-insensitive technology search", () => {
    expect(filterAtlasProjects("all", "", entries).map(({ id }) => id).sort()).toEqual(Object.keys(english.portfolio.entries).sort());
    expect(filterAtlasProjects("products", "  REACT ", entries).map(({ id }) => id)).toEqual(["takeoff_engine", "tesselmapper", "tiger_tailgating_pros"]);
    expect(filterAtlasProjects("systems", "react", entries).every(({ domain, skills }) => domain === "systems" && skills.includes("react"))).toBe(true);
    expect(filterAtlasProjects("all", "grocery_app", entries).map(({ id }) => id)).toEqual(["grocery_app"]);
});

test("connections are bidirectional and stay within intentional project families", () => {
    expect(getConnectedProjects("takeoff_engine").sort()).toEqual([ATLAS_HUB, "shelly_pearl_studio", "tiger_tailgating_pros", "tesselmapper"].sort());
    expect(getConnectedProjects("shelly_pearl_studio").sort()).toEqual([ATLAS_HUB, "takeoff_engine", "tiger_tailgating_pros", "tesselmapper"].sort());
    expect(getConnectedProjects("inventory_register").sort()).toEqual([ATLAS_HUB, "grocery_app", "payrollobol"].sort());
    expect(getConnectedProjects("takeoff_engine")).not.toContain("takeoff_engine");
    expect(getConnectedProjects("unknown")).toEqual([]);
    expect(getConnectedProjects("suprememc").sort()).toEqual([ATLAS_HUB, "minecraft_json_generator", "rustcraft"].sort());
    expect(getConnectedProjects("rijndael_encryption").sort()).toEqual([ATLAS_HUB, "interop", "connect_four", "turing_machine"].sort());
    expect(getConnectedProjects("snake").sort()).toEqual([ATLAS_HUB, "alkalab", "chess_engine", "formatter", "reclaim_4160", "rubix_cube_solver", "tiger_programming_language"].sort());
    expect(getConnectedProjects("scripting_library")).toEqual([ATLAS_HUB]);
    expect(getConnectedProjects("takeoff_engine")).not.toContain("formatter");
    expect(getConnectedProjects("professional_experience")).not.toContain("connect_four");
});

test("every portfolio entry has one family and a hub connection, with no cross-family edges", () => {
    const members = ATLAS_FAMILIES.flatMap(({ projects }) => projects);
    expect(new Set(members).size).toBe(members.length);
    expect(members.slice().sort()).toEqual(ATLAS_PROJECTS.map(({ id }) => id).filter((id) => id !== ATLAS_HUB).sort());
    expect(getConnectedProjects(ATLAS_HUB).sort()).toEqual(members.slice().sort());
    ATLAS_CONNECTIONS.forEach(({ source, target, family }) => {
        if (family === "portfolio") expect([source, target]).toContain(ATLAS_HUB);
        else expect(ATLAS_FAMILIES.find(({ id }) => id === family)!.projects).toEqual(expect.arrayContaining([source, target]));
    });
});

test("clustered nodes fit the world without overlaps", () => {
    ATLAS_PROJECTS.forEach((project, index) => {
        const horizontal = project.x / 100 * ATLAS_SIZE.width;
        const vertical = project.y / 100 * ATLAS_SIZE.height;
        expect(horizontal).toBeGreaterThan(100);
        expect(horizontal).toBeLessThan(ATLAS_SIZE.width - 100);
        expect(vertical).toBeGreaterThan(60);
        expect(vertical).toBeLessThan(ATLAS_SIZE.height - 60);
        ATLAS_PROJECTS.slice(index + 1).forEach((other) => {
            expect(Math.abs(project.x - other.x) / 100 * ATLAS_SIZE.width > 210 || Math.abs(project.y - other.y) / 100 * ATLAS_SIZE.height > 116).toBe(true);
        });
    });
});

test("every atlas project has existing artwork, a destination, and English content", () => {
    ATLAS_PROJECTS.forEach((project) => {
        // A project that lives on this site points at its own route (e.g. /formatter).
        expect(portfolioEntries[project.id].link).toMatch(/^(https:\/\/|\/)/);
        expect(portfolioImages[project.image] || portfolioImages.default).toMatch(/\.(png|svg|jpe?g|webp)$/i);
        expect(portfolioEntries[project.id].text).toBeTruthy();
        project.skills.forEach((skill) => expect(atlasSkillLabels[skill] || ATLAS_SKILL_LABELS[skill]).toBeTruthy());
    });
});

test("uses title case for atlas family labels", () => {
    expect(english.home.atlas.family_connection).toBe("Project Connection");
    expect(english.home.atlas.families.libraries).toBe("Script Libraries");
});

test("search uses translated display labels rather than internal identifiers", () => {
    expect(filterAtlasProjects("all", "WebAssembly", portfolioEntries, atlasSkillLabels).map(({ id }) => id)).toEqual(["formatter", "portfolio_website", "alkalab", "chess_engine", "rubix_cube_solver", "snake", "reclaim_4160", "rustcraft", "tiger_programming_language", "tigridcraft"]);
    expect(filterAtlasProjects("all", ".NET", portfolioEntries, { ...ATLAS_SKILL_LABELS, ...atlasSkillLabels }).map(({ id }) => id)).toContain("grocery_app");
    expect(filterAtlasProjects("all", "Datenfluss", entries, { pipelines: "Datenfluss" })).toHaveLength(3);
});