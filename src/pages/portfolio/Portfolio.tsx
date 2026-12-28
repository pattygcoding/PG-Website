import React, { useEffect, useRef, useState } from "react";
import { TbArrowUpRight, TbCheck, TbFilter, TbLayoutGrid, TbList, TbSearch, TbX } from "react-icons/tb";
import { Tab } from "@/components/tab";
import { useLang } from "@/lang/languageContext";
import { useProjectCounts } from "@/lang/interpolateCounts";
import links from "@/assets/links/links.json";
import { resolveProjectImage, resolveProjectThumb } from "@/assets/projects/projectImage";
import skills from "@/assets/skills/skills.json";
import projectsData from "@/assets/projects/projects";
import { rankedProjectIds } from "@/assets/projects/rankings";
import { ATLAS_FAMILIES } from "@/pages/home/engineering-atlas/atlasModel";
import { useLocation, useNavigate } from "react-router-dom";
import LangAwareLink from "@/components/lang-aware-link/LangAwareLink";
import { readSkillSelection, writeSkillSelection, readDisplayOption, writeDisplayOption, collectGroupSkills, matchesSkills } from "./portfolioFilters";
import "./PortfolioArchive.css";

interface PortfolioEntry {
	title: string;
	text: string;
	link: string;
}

interface Skill {
	id: string;
	name: string;
}

const allSkills = [...skills.languages, ...skills.frameworks, ...skills.other_technologies];
const skillNames = Object.fromEntries(allSkills.map((skill) => [skill.id, skill.name]));
const groupToSkillsMap = collectGroupSkills(projectsData.projects);
// The "Selected Work" order is the project ranking, defined in assets/projects/rankings.ts.

const Portfolio = () => {
	const { t } = useLang();
	const interpolate = useProjectCounts();
	const entries = t("portfolio.entries") as Record<string, PortfolioEntry>;
	const images = links.portfolio as Record<string, string>;
	const location = useLocation();
	const navigate = useNavigate();
	const selectedSkills = readSkillSelection(location.search, location.hash);
	const [projectQuery, setProjectQuery] = useState("");
	const [selectedKey, setSelectedKey] = useState("");
	// The URL is the source of truth for the display options, exactly as it already is
	// for the skill filters: a shared link, a refresh, and the back button all land on
	// the view and sort the sender was looking at, and defaults stay out of the URL.
	const view = readDisplayOption(location.search, "view");
	const sort = readDisplayOption(location.search, "sort");

	// search terms for each dropdown
	const [searchTerm, setSearchTerm] = useState({
		languages: "",
		frameworks: "",
		other_technologies: ""
	});
	const [openDropdown, setOpenDropdown] = useState<string | null>(null);
	const dropdownWrapRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (!openDropdown) return undefined;
		const onPointerDown = (event: PointerEvent) => {
			if (!dropdownWrapRef.current?.contains(event.target as Node)) setOpenDropdown(null);
		};
		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") setOpenDropdown(null);
		};
		document.addEventListener("pointerdown", onPointerDown);
		document.addEventListener("keydown", onKeyDown);
		return () => {
			document.removeEventListener("pointerdown", onPointerDown);
			document.removeEventListener("keydown", onKeyDown);
		};
	}, [openDropdown]);

	const resolveImage = (filename: string): string => resolveProjectImage(filename);

	const updateURL = (updated: { skills?: string[]; view?: string; sort?: string }) => {
		let search = writeSkillSelection(location.search, updated.skills ?? selectedSkills);
		search = writeDisplayOption(search, "view", updated.view ?? view);
		search = writeDisplayOption(search, "sort", updated.sort ?? sort);
		navigate({ pathname: location.pathname, search, hash: "" }, { replace: true, preventScrollReset: true });
	};

	const handleSkillSelect = (skillId: string) => {
		updateURL({ skills: selectedSkills.includes(skillId)
			? selectedSkills.filter((id) => id !== skillId)
			: [...selectedSkills, skillId] });
	};

	const resetFilters = () => { setProjectQuery(""); updateURL({ skills: [] }); };

	const renderDropdown = (title: string, skillList: Skill[], keyName: keyof typeof searchTerm) => {
		const term = searchTerm[keyName].toLowerCase();
		const filtered = skillList.filter((s) =>
			s.name.toLowerCase().includes(term)
		);

		const selectedCount = skillList.filter((s) => selectedSkills.includes(s.id)).length;
		const dynamicTitle = selectedCount ? `${title} (${selectedCount})` : title;
		const isOpen = openDropdown === keyName;
		const menuId = `dropdown-menu-${keyName}`;
		const toggleId = `dropdown-${keyName}`;

		return (
			<div className={`filter-dropdown dropdown${isOpen ? " show" : ""}`} key={keyName}>
				<button
					type="button"
					id={toggleId}
					className={`dropdown-toggle${isOpen ? " show" : ""}`}
					aria-expanded={isOpen}
					aria-haspopup="true"
					aria-controls={menuId}
					onClick={() => setOpenDropdown(isOpen ? null : keyName)}
				>
					{dynamicTitle}
				</button>
				{isOpen && (
					<div className="dropdown-menu show" id={menuId} role="menu" aria-labelledby={toggleId}>
						<input
							type="search"
							placeholder={`Search ${title}…`}
							aria-label={`Search ${title}`}
							className="dropdown-search"
							value={searchTerm[keyName]}
							autoFocus
							onChange={(e) =>
								setSearchTerm((prev) => ({
									...prev,
									[keyName]: e.target.value
								}))
							}
						/>
						<div className="dropdown-divider" role="separator" />
						{filtered.map((skill) => {
							const isSelected = selectedSkills.includes(skill.id);
							return (
								<button
									key={skill.id}
									type="button"
									role="menuitemcheckbox"
									aria-checked={isSelected}
									aria-pressed={isSelected}
									className={`dropdown-item${isSelected ? " active" : ""}`}
									onClick={() => handleSkillSelect(skill.id)}
								>
									<span>{skill.name}</span>{isSelected && <TbCheck />}
								</button>
							);
						})}
						{filtered.length === 0 && <div className="dropdown-no-results">{t("home.atlas.no_results")}</div>}
					</div>
				)}
			</div>
		);
	};

	const visibleEntries = Object.entries(entries)
		.filter(([key, data]) => {
			const technologyText = [...(groupToSkillsMap[key] || [])].map((id) => skillNames[id] || id).join(" ");
			return matchesSkills(groupToSkillsMap[key], selectedSkills)
				&& `${data.title} ${data.text} ${technologyText}`.toLowerCase().includes(projectQuery.trim().toLowerCase());
		})
		.sort(([firstKey, first], [secondKey, second]) => {
			if (sort === "featured") {
				const firstRank = rankedProjectIds.indexOf(firstKey);
				const secondRank = rankedProjectIds.indexOf(secondKey);
				if (firstRank !== secondRank) return firstRank - secondRank;
			}
			return first.title.localeCompare(second.title);
		});

	const getProjectSkills = (group: string) => {
		return [...(groupToSkillsMap[group] || [])].filter((id) => skillNames[id])
			.sort((first, second) => Number(selectedSkills.includes(second)) - Number(selectedSkills.includes(first)))
			.slice(0, 6);
	};

	const familyLabels = t("home.atlas.families") as Record<string, string>;
	const familyGroups = [
		...ATLAS_FAMILIES.map(({ id, projects }) => ({
			key: id,
			label: familyLabels[id] || id,
			keys: visibleEntries.filter(([key]) => projects.includes(key)),
		})),
		{
			key: "portfolio",
			label: familyLabels.portfolio || "Portfolio",
			keys: visibleEntries.filter(([key]) => key === "portfolio_website"),
		},
	].filter((group) => group.keys.length > 0);
	const placedKeys = new Set(familyGroups.flatMap((group) => group.keys.map(([key]) => key)));
	const unplacedEntries = visibleEntries.filter(([key]) => !placedKeys.has(key));
	if (unplacedEntries.length > 0) {
		familyGroups.push({ key: "other", label: familyLabels.portfolio || "Projects", keys: unplacedEntries });
	}
	const activeKey = visibleEntries.some(([key]) => key === selectedKey) ? selectedKey : visibleEntries[0]?.[0] || "";
	const activeEntry = activeKey ? entries[activeKey] : undefined;
	const activeGroup = familyGroups.find((group) => group.keys.some(([key]) => key === activeKey));
	const activeSkills = activeKey ? getProjectSkills(activeKey) : [];
	const firstSentence = (value: string) => (value.match(/^.*?[.!?](?=\s|$)/) || [value])[0];
	const projectCount = (count: number) => `${count} ${t(count === 1 ? "portfolio.project_count_one" : "portfolio.project_count_other")}`;
	const fallbackImage = resolveImage(images.default);

	return (
		<>
			<main className="portfolio-page">
				<Tab title={t("portfolio.title")} />
				<header className="portfolio-hero">
					<div className="portfolio-kicker"><span>{t("name")}</span><span>{t("home.atlas.projects")} / {Object.keys(entries).length}</span></div>
					<div className="portfolio-title-row">
						<h1>{t("portfolio.title")}<span>.</span></h1>
						<p>{t("home.atlas.footer")}</p>
					</div>
				</header>

				<section className="portfolio-browser" aria-label={t("portfolio.title")}>
					<div className="portfolio-toolbar">
						<label className="portfolio-search"><TbSearch /><input type="search" value={projectQuery} onChange={(event) => setProjectQuery(event.target.value)} placeholder={t("home.atlas.search")} aria-label={t("home.atlas.search")} /></label>
						<div className="dropdown-wrap-container" ref={dropdownWrapRef}>
							{renderDropdown(t("about.technical_skills.header1"), skills.languages, "languages")}
							{renderDropdown(t("about.technical_skills.header2"), skills.frameworks, "frameworks")}
							{renderDropdown(t("about.technical_skills.header3"), skills.other_technologies, "other_technologies")}
						</div>
					</div>

					{selectedSkills.length > 0 && (
						<div className="active-filters">
							{selectedSkills.map((skillId) => (
								<button key={skillId} type="button" onClick={() => handleSkillSelect(skillId)}>
									{skillNames[skillId] || skillId}<TbX />
								</button>
							))}
							<button type="button" className="clear-filters" onClick={resetFilters}>{t("home.atlas.reset")}</button>
						</div>
					)}

					<div className="portfolio-results-line">
						<div className="portfolio-view-tools">
							<select aria-label={t("portfolio.sort_label")} value={sort} onChange={(event) => updateURL({ sort: event.target.value })}><option value="featured">{t("home.featured.title")}</option><option value="alphabetical">A - Z</option></select>
							<div className="portfolio-view-switch" role="group" aria-label={t("portfolio.view_group")}>
								<button type="button" aria-label={t("portfolio.grid_view")} title={t("portfolio.grid_view")} aria-pressed={view === "grid"} onClick={() => updateURL({ view: "grid" })}><TbLayoutGrid /></button>
								<button type="button" aria-label={t("portfolio.list_view")} title={t("portfolio.list_view")} aria-pressed={view === "list"} onClick={() => updateURL({ view: "list" })}><TbList /></button>
							</div>
						</div>
					</div>

					<div className={`portfolio-grid portfolio-view-${view}`}>
					{view === "list" && visibleEntries.length > 0 ? (
						<div className="portfolio-index-layout">
							<div className="portfolio-index">
								{familyGroups.map((group) => (
									<section className="portfolio-index-group" key={group.key}>
										<div className="portfolio-index-head">
											<h2>{group.label}</h2>
											<span>{projectCount(group.keys.length)}</span>
										</div>
										{group.keys.map(([key, data]) => {
											const rowSkills = getProjectSkills(key);
											const rowTags = rowSkills.slice(0, 2).map((skill) => skillNames[skill]).filter(Boolean);
											const rowExtra = rowSkills.length > 2 ? ` +${rowSkills.length - 2}` : "";
											return (
												<LangAwareLink
													key={key}
													to={data.link}
													className={`portfolio-index-row${key === activeKey ? " is-selected" : ""}`}
													onMouseEnter={() => setSelectedKey(key)}
													onFocus={() => setSelectedKey(key)}
												>
													<span className="portfolio-index-icon"><img src={resolveProjectThumb(images[key] || images.default)} alt="" loading="lazy" onError={(event) => { if (!event.currentTarget.src.endsWith(images.default)) event.currentTarget.src = fallbackImage; }} /></span>
													<span className="portfolio-index-main"><strong>{data.title}</strong><span className="portfolio-index-desc">{firstSentence(interpolate(data.text, key))}</span></span>
													<span className="portfolio-index-tags">{rowTags.join(" ")}{rowExtra}</span>
													<TbArrowUpRight className="portfolio-index-arrow" aria-hidden="true" />
												</LangAwareLink>
											);
										})}
									</section>
								))}
							</div>
							{activeEntry && (
								<aside className="portfolio-preview" aria-label={t("home.atlas.inspector")}>
									<div className="portfolio-preview-plate">
										<img src={resolveImage(images[activeKey] || images.default)} alt={activeEntry.title} onError={(event) => { if (!event.currentTarget.src.endsWith(images.default)) event.currentTarget.src = fallbackImage; }} />
									</div>
									<div className="portfolio-preview-body">
										<div className="portfolio-preview-kicker"><span>{activeGroup?.label}</span><span>{activeGroup ? projectCount(activeGroup.keys.length) : ""}</span></div>
										<h3>{activeEntry.title}</h3>
										<p>{interpolate(activeEntry.text, activeKey)}</p>
										{activeSkills.length > 0 && <div className="portfolio-preview-tags">{activeSkills.map((skill) => <span key={skill}>#{skillNames[skill]}</span>)}</div>}
										<LangAwareLink to={activeEntry.link} className="portfolio-preview-go"><span>{t("home.featured.view_project")}</span><TbArrowUpRight aria-hidden="true" /></LangAwareLink>
									</div>
								</aside>
							)}
						</div>
					) : visibleEntries.map(([key, data], index) => {
						const projectSkills = getProjectSkills(key);
						return (
						<article className={`portfolio-project ${index === 0 && sort === "featured" ? "project-featured" : ""}`} key={key} data-project={key}>
							<LangAwareLink
								to={data.link}
								className="project-image-wrap"
								aria-label={`${t("home.featured.view_project")}: ${data.title}`}
							>
									<img
										src={resolveImage(images[key] || images.default)}
										alt={data.title}
										className="portfolio-card-img"
										loading={index < 3 ? "eager" : "lazy"}
										onError={(event) => { if (!event.currentTarget.src.endsWith(images.default)) event.currentTarget.src = fallbackImage; }}
									/>
									<span className="project-open" aria-hidden="true"><TbArrowUpRight /></span>
							</LangAwareLink>
								<div className="project-body">
									{index === 0 && sort === "featured" && <div className="project-feature-label">{t("home.featured.title")}</div>}
									<h2><LangAwareLink to={data.link}>{data.title}</LangAwareLink></h2>
									<p>{interpolate(data.text, key)}</p>
									{projectSkills.length > 0 && <div className="project-tags">{projectSkills.map((skill) => <LangAwareLink key={skill} className={selectedSkills.includes(skill) ? "is-selected" : ""} to={{ pathname: "/about", search: "?", hash: `#${skill}` }}>#{skillNames[skill]}</LangAwareLink>)}</div>}
								</div>
						</article>
						);
					})}
					</div>

					{visibleEntries.length === 0 && (
						<div className="portfolio-empty"><TbFilter /><h2>{t("home.atlas.no_results")}</h2><button type="button" onClick={resetFilters}>{t("home.atlas.reset")}</button></div>
					)}
				</section>
				<footer className="portfolio-closing"><LangAwareLink to="/about">{t("home.about_button")}<TbArrowUpRight /></LangAwareLink><LangAwareLink to="/contact">{t("home.atlas.contact")}<TbArrowUpRight /></LangAwareLink></footer>
			</main>
		</>
	);
};

export default Portfolio;
