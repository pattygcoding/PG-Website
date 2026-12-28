import React, { useEffect, useRef, useState } from "react";
import { FiArrowDown, FiArrowRight, FiArrowUpRight, FiGrid, FiList, FiPause, FiPlay, FiSearch, FiShare2, FiX } from "react-icons/fi";
import { useLang } from "@/lang/languageContext";
import { useProjectCounts } from "@/lang/interpolateCounts";
import { LangAwareLink } from "@/components/lang-aware-link";
import links from "@/assets/links/links.json";
import { resolveProjectImage } from "@/assets/projects/projectImage";
import english from "@/assets/lang/en_us.json";
import { ATLAS_PROJECTS, ATLAS_HUB, ATLAS_SKILL_LABELS, filterAtlasProjects, getConnectedProjects } from "./atlasModel";
import AtlasUniverse from "./AtlasUniverse";
import "./EngineeringAtlas.css";

const portfolioImages = links.portfolio as Record<string, string>;

export function AtlasInvitation() {
	const { t } = useLang();
	return (
		<a className="atlas-invitation" href="#engineering-atlas">
			<span className="atlas-invitation-icon"><FiShare2 aria-hidden="true" /></span>
			<span><small>{t("home.atlas.invitation_kicker")}</small><strong>{t("home.atlas.invitation")}</strong></span>
			<FiArrowDown aria-hidden="true" />
		</a>
	);
}

export default function EngineeringAtlas() {
	const { t } = useLang();
	const interpolate = useProjectCounts();
	const [selectedId, setSelectedId] = useState(ATLAS_HUB);
	const [domain, setDomain] = useState("all");
	const [query, setQuery] = useState("");
	const [view, setView] = useState("map");
	const [paused, setPaused] = useState(false);
	const [relatedOpen, setRelatedOpen] = useState(() => !window.matchMedia("(max-width: 800px)").matches);
	const [atlasReady, setAtlasReady] = useState(false);
	const atlasRef = useRef<HTMLDivElement>(null);
	const inspectorRef = useRef<HTMLDivElement>(null);
	const entries = Object.fromEntries(ATLAS_PROJECTS.map(({ id }) => [id, t(`portfolio.entries.${id}`)]));
	const titles = Object.fromEntries(Object.entries(entries).map(([id, entry]) => [id, entry.title]));
	const labels = {
		...english.home.atlas, ...t("home.atlas"),
		skills: { ...ATLAS_SKILL_LABELS, ...english.home.atlas.skills, ...t("home.atlas.skills") },
		stories: { ...english.home.atlas.stories, ...t("home.atlas.stories") },
		families: { ...english.home.atlas.families, ...t("home.atlas.families") },
	};
	const visible = filterAtlasProjects(domain, query, entries, labels.skills);
	const visibleIds = visible.map((project) => project.id);
	const selected = visible.find((project) => project.id === selectedId) || visible[0];
	const currentId = selected?.id;
	useEffect(() => {
		if (inspectorRef.current) inspectorRef.current.scrollTop = 0;
	}, [currentId]);

	useEffect(() => {
		if (atlasReady || view !== "map") return undefined;
		const node = atlasRef.current;
		if (!node || typeof IntersectionObserver !== "function") {
			setAtlasReady(true);
			return undefined;
		}
		const observer = new IntersectionObserver((entries) => {
			if (entries.some((entry) => entry.isIntersecting)) {
				setAtlasReady(true);
				observer.disconnect();
			}
		});
		observer.observe(node);
		return () => observer.disconnect();
	}, [atlasReady, view]);
	const connected = selected ? getConnectedProjects(selected.id) : [];
	const selectProject = (id: string) => setSelectedId(id);
	const resetFilters = () => { setDomain("all"); setQuery(""); };
	const selectRelated = (id: string) => { resetFilters(); selectProject(id); };
	const openContent = <>{selected?.to ? labels.open_live : labels.open_project}<FiArrowUpRight aria-hidden="true" /></>;

	return (
		<section className="engineering-atlas" id="engineering-atlas" aria-labelledby="atlas-title">
			<div className="atlas-inner">
				<header className="atlas-header">
					<div>
						<span className="atlas-eyebrow"><FiShare2 aria-hidden="true" />{labels.kicker}</span>
						<h2 id="atlas-title">{labels.title}<span>.</span></h2>
					</div>
				</header>

				<div className="atlas-toolbar">
					<div className="atlas-filters" role="group" aria-label={labels.filter_label}>
						{["all", "products", "systems", "experiences"].map((value) => (
							<button type="button" key={value} aria-pressed={domain === value} onClick={() => setDomain(value)}>
								{labels.domains[value]}
							</button>
						))}
					</div>
					<div className="atlas-tools">
						<label className="atlas-search">
							<FiSearch aria-hidden="true" />
							<input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={labels.search} aria-label={labels.search} />
						</label>
						<div className="atlas-view-switch" role="group" aria-label={labels.view_label}>
							<button type="button" title={labels.map_view} aria-label={labels.map_view} aria-pressed={view === "map"} onClick={() => setView("map")}><FiGrid aria-hidden="true" /></button>
							<button type="button" title={labels.list_view} aria-label={labels.list_view} aria-pressed={view === "list"} onClick={() => setView("list")}><FiList aria-hidden="true" /></button>
						</div>
						<button type="button" className="atlas-motion" title={paused ? labels.resume : labels.pause} aria-label={paused ? labels.resume : labels.pause} aria-pressed={paused} onClick={() => setPaused(!paused)}>
							{paused ? <FiPlay aria-hidden="true" /> : <FiPause aria-hidden="true" />}
						</button>
					</div>
				</div>

				<div className={`atlas-workspace atlas-workspace--${view}`}>
					<div className="atlas-map-region">
						{visible.length ? (
							view === "map" ? (
								<div ref={atlasRef} className="atlas-board atlas-board--map atlas-board--universe" role="group" aria-label={labels.project_selector}>
									{atlasReady && (
										<AtlasUniverse
											projects={ATLAS_PROJECTS}
											visibleIds={visibleIds}
											selectedId={selected?.id}
											titles={titles}
											paused={paused}
											onSelect={selectProject}
										/>
									)}
								</div>
							) : (
								<div className="atlas-board atlas-board--list" role="group" aria-label={labels.project_selector}>
									{visible.map((project) => {
										const isSelected = selected?.id === project.id;
										return (
											<button type="button" key={project.id}
												className={`atlas-node atlas-node--${project.domain}${project.id === ATLAS_HUB ? " atlas-node--hub" : ""}${isSelected ? " is-selected" : ""}${connected.includes(project.id) ? " is-connected" : ""}`}
												data-project-id={project.id}
												aria-pressed={isSelected} aria-controls="atlas-inspector" onClick={() => selectProject(project.id)}>
												<img src={resolveProjectImage(portfolioImages[project.image] || portfolioImages.default)} alt="" draggable="false" loading="lazy" width="36" height="36" />
												<span className="atlas-node-title">{entries[project.id].title}</span>
												<span className="atlas-node-skills">{project.skills.slice(0, 4).map((skill) => labels.skills[skill]).join(" / ")}</span>
												<span className="atlas-node-indicator" aria-hidden="true"><FiArrowUpRight /></span>
											</button>
										);
									})}
								</div>
							)
						) : (
							<div className="atlas-empty"><FiSearch aria-hidden="true" /><h3>{labels.no_results}</h3><button type="button" onClick={resetFilters}><FiX aria-hidden="true" />{labels.reset}</button></div>
						)}
						{view === "map" && visible.length > 0 && (
							<label className="atlas-mobile-select">
								<span>{labels.project_selector}</span>
								<select value={selected?.id ?? ""} onChange={(event) => selectProject(event.target.value)}>
									{visible.map((project) => <option key={project.id} value={project.id}>{entries[project.id].title} / {labels.families[project.family]}</option>)}
								</select>
							</label>
						)}
						<div className="atlas-map-footer">
							<span><i className="atlas-line-key" />{labels.family_connection}</span>
							{(query || domain !== "all") && <button type="button" onClick={resetFilters}><FiX aria-hidden="true" />{labels.reset}</button>}
							<span>{labels.browser_native}</span>
						</div>
					</div>

					<section ref={inspectorRef} className="atlas-inspector" id="atlas-inspector" aria-label={labels.inspector}>
						{selected ? <div key={selected.id} className="atlas-inspector-content">
							<div className="atlas-inspector-head">
								<img className="atlas-inspector-icon" src={resolveProjectImage(portfolioImages[selected.image] || portfolioImages.default)} alt="" loading="lazy" width="34" height="34" />
								<div className="atlas-inspector-heading">
									<div className="atlas-inspector-top"><span>{labels.families[selected.family]}</span></div>
									<h3 aria-live="polite">{entries[selected.id].title}</h3>
								</div>
							</div>
							<div className="atlas-project-art"><img src={resolveProjectImage(portfolioImages[selected.image] || portfolioImages.default)} alt="" loading="lazy" width="180" height="120" /></div>
							<p className="atlas-summary">{interpolate(labels.stories[selected.id]?.summary || entries[selected.id].text, selected.id)}</p>
							<div className="atlas-stack">{selected.skills.slice(0, 8).map((skill) => <span key={skill}>{labels.skills[skill]}</span>)}</div>
							{selected.skills.length > 8 && <details className="atlas-all-skills"><summary>{labels.all_technologies} ({selected.skills.length})</summary><div className="atlas-stack">{selected.skills.slice(8).map((skill) => <span key={skill}>{labels.skills[skill]}</span>)}</div></details>}
							{labels.stories[selected.id]?.lens && <div className="atlas-lens"><h4>{labels.engineering_lens}</h4><p>{labels.stories[selected.id].lens}</p></div>}
							{selected.to ? <LangAwareLink to={selected.to} className="atlas-open">{openContent}</LangAwareLink> : <a href={entries[selected.id].link} target="_blank" rel="noopener noreferrer" className="atlas-open">{openContent}</a>}
							{connected.length > 0 && <details className="atlas-related" open={relatedOpen}><summary onClick={(event) => { event.preventDefault(); setRelatedOpen((open) => !open); }}>{labels.connected_work}</summary>{connected.map((id) => {
								const relationship = selected.id === ATLAS_HUB || id === ATLAS_HUB ? "portfolio" : selected.family;
								return <button type="button" key={id} onClick={() => selectRelated(id)}><span>{entries[id].title}<small>{labels.families[relationship]}</small></span><FiArrowRight aria-hidden="true" /></button>;
							})}</details>}
						</div> : <p className="atlas-inspector-empty">{labels.no_selection}</p>}
					</section>
				</div>
				<footer className="atlas-footer"><span>{labels.footer}</span><LangAwareLink to="/contact">{labels.contact}<FiArrowUpRight aria-hidden="true" /></LangAwareLink></footer>
			</div>
		</section>
	);
}
