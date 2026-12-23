import React, { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { FiArrowUpRight, FiArrowRight, FiPlus, FiMinus, FiImage } from "react-icons/fi";
import { TbLock, TbLockOpen } from "react-icons/tb";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import l from "@/assets/links/links.json";
import { LangAwareLink } from "@/components/lang-aware-link";
import { useLang } from "@/lang/languageContext";
import { projects } from "../projectCatalog";
import type { ProjectCatalogEntry } from "../projectCatalog";
import type { CssVariables } from "@/types/css";
import "./MenuOptions.css";

const MenuDiorama = lazy(() => import("../menu-diorama/MenuDiorama"));

interface Destination {
	key: string;
	path?: string;
}

const destinations: Destination[] = [
	{ key: "home", path: l.menu.home },
	{ key: "portfolio", path: l.menu.portfolio },
	{ key: "services", path: l.menu.services },
	{ key: "about", path: l.menu.about },
	{ key: "experience", path: l.menu.experience },
	{ key: "projects" },
	{ key: "contact", path: l.menu.contact },
];

interface MenuOptionsProps {
	handleToggle?: () => void;
	closeMenu?: () => void;
}

const MenuOptions = ({ handleToggle, closeMenu }: MenuOptionsProps) => {
	const { t } = useLang();
	const { pathname } = useLocation();
	const activeProject = projects.some(({ path }) => pathname === path || pathname.startsWith(`${path}/`));
	const projectsIndex = destinations.findIndex(({ key }) => key === "projects");
	const current = destinations.find(({ path }) => path === pathname) || destinations[activeProject ? projectsIndex : 0];
	const [selected, setSelected] = useState(current);
	const [showProjects, setShowProjects] = useState(activeProject);
	const [projectsLocked, setProjectsLocked] = useState(false);
	const projectsDestination = destinations[projectsIndex];
	const dismiss = closeMenu || handleToggle;
	const menuRef = useRef<HTMLDivElement>(null);
	const pendingDirectoryFocus = useRef(false);
	const mobilePreviewRef = useRef<string | null>(current.key);
	const pointerDownRef = useRef(false);
	const pointerUpTimer = useRef<number | undefined>(undefined);
	const [isDesktop, setIsDesktop] = useState(() => typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(min-width: 761px)").matches);
	const canHoverPreview = isDesktop || typeof window.matchMedia !== "function" || window.matchMedia("(hover: hover) and (pointer: fine)").matches;
	useEffect(() => {
		return () => window.clearTimeout(pointerUpTimer.current);
	}, []);
	useEffect(() => {
		if (typeof window.matchMedia !== "function") return;
		const query = window.matchMedia("(min-width: 761px)");
		const update = () => setIsDesktop(query.matches);
		update();
		query.addEventListener?.("change", update);
		return () => query.removeEventListener?.("change", update);
	}, []);
	useEffect(() => {
		if (selected.key !== "projects" || !pendingDirectoryFocus.current) return;
		pendingDirectoryFocus.current = false;
		const firstLink = menuRef.current?.querySelector<HTMLElement>(".atlas-menu__directory a");
		firstLink?.focus();
	}, [selected.key]);
	// Groups start truncated (collapsed) and expand on demand.
	const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});
	const toggleGroup = (key: string) => setExpandedGroups((groups) => ({ ...groups, [key]: !groups[key] }));
	const projectLink = ({ key, path = "#", icon: Icon, external }: ProjectCatalogEntry) => external
		? <a href={path} target="_blank" rel="noopener noreferrer" onClick={dismiss} title={`${t(`menu.${key}`)} (opens in a new tab)`}>
			<Icon aria-hidden="true" /><span>{t(`menu.${key}`)}</span><FiArrowUpRight aria-hidden="true" />
		</a>
		: <Link to={path} onClick={dismiss} aria-current={pathname === path ? "page" : undefined}>
			<Icon aria-hidden="true" /><span>{t(`menu.${key}`)}</span><FiArrowUpRight aria-hidden="true" />
		</Link>;

	const portfolioImages = l.portfolio as Record<string, string>;
	const projectLogoKeys: Record<string, string> = {
		formatter: "formatter",
		portfolio_translator: "portfolio_website",
		scripting_library: "scripting_library",
		tiger: "tiger_programming_language",
		alkalab: "alkalab",
		chess_engine: "chess_engine",
		reclaim_4160: "reclaim_4160",
		rubix_cube_solver: "rubix_cube_solver",
		rustcraft: "rustcraft",
		snake: "snake",
		suprememc: "suprememc",
		connect_four: "connect_four",
		interops: "interop",
		rijndael_encryption: "rijndael_encryption",
		turing_machines: "turing_machine",
	};
	const directoryGroups = [
		{ key: "featured", label: t("menu.featured_group"), entries: projects.filter((project) => !project.children) },
		...projects.filter((project) => project.children).map((project) => ({
			key: project.key,
			label: t(`menu.${project.key}`),
			entries: project.children || [],
		})),
	];
	const directoryLink = ({ key, path = "#", icon: Icon, external }: ProjectCatalogEntry) => {
		const imageKey = projectLogoKeys[key];
		const logoSrc = imageKey ? portfolioImages[imageKey] : undefined;
		const content = <><span className="atlas-menu__directory-name">
			{logoSrc ? <img className="atlas-menu__directory-logo" src={`/assets/images/${logoSrc}`} alt="" loading="lazy" decoding="async" /> : <Icon aria-hidden="true" />}
			<span>{t(`menu.${key}`)}</span>
		</span><FiArrowUpRight aria-hidden="true" /></>;
		return external
			? <a href={path} target="_blank" rel="noopener noreferrer" onClick={dismiss}>{content}</a>
			: <Link to={path} onClick={dismiss} aria-current={pathname === path ? "page" : undefined}>{content}</Link>;
	};
	const firstDirectoryLink = () => menuRef.current?.querySelector<HTMLElement>(".atlas-menu__directory a");
	const handleDestinationClick = (event: React.MouseEvent<HTMLAnchorElement>, destination: Destination) => {
		if (!isDesktop) {
			if (mobilePreviewRef.current !== destination.key) {
				event.preventDefault();
				mobilePreviewRef.current = destination.key;
				setSelected(destination);
				return;
			}
			mobilePreviewRef.current = null;
		}
		dismiss?.();
	};
	const handleProjectsClick = () => {
		setSelected(projectsDestination);
		if (isDesktop) {
			setProjectsLocked((locked) => !locked);
			setShowProjects(true);
			return;
		}
		setShowProjects((open) => !open);
	};
	const handleContactKeyDown = (event: React.KeyboardEvent<HTMLAnchorElement>) => {
		if (!projectsLocked || event.key !== "Tab" || event.shiftKey) return;
		const footerLink = menuRef.current?.querySelector<HTMLElement>(".atlas-menu__socials a, .atlas-menu__footer a");
		if (footerLink) {
			event.preventDefault();
			footerLink.focus();
		}
	};

	const handleProjectsKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
		if (!isDesktop || event.key !== "Tab" || event.shiftKey) return;
		const firstLink = firstDirectoryLink();
		if (firstLink) {
			event.preventDefault();
			firstLink.focus();
		} else {
			pendingDirectoryFocus.current = true;
			event.preventDefault();
		}
	};

	const handleDirectoryKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
		if (event.key !== "Tab") return;
		const links = Array.from(menuRef.current?.querySelectorAll<HTMLElement>(".atlas-menu__directory a") || []);
		if (!links.length) return;
		const firstLink = links[0];
		const lastLink = links[links.length - 1];
		if (event.shiftKey && document.activeElement === firstLink) {
			event.preventDefault();
			menuRef.current?.querySelector<HTMLElement>('[aria-controls="menu-projects"]')?.focus();
		} else if (!event.shiftKey && document.activeElement === lastLink) {
			event.preventDefault();
			menuRef.current?.querySelector<HTMLElement>('.atlas-menu__destination[href="/contact"]')?.focus();
		}
	};

	return (
		<div
			className="atlas-menu"
			ref={menuRef}
			onPointerDownCapture={() => { pointerDownRef.current = true; }}
			onPointerUpCapture={() => {
				window.clearTimeout(pointerUpTimer.current);
				pointerUpTimer.current = window.setTimeout(() => { pointerDownRef.current = false; }, 350);
			}}
		>
			<div className="atlas-menu__scenery" aria-hidden="true">
				<div className="atlas-menu__galaxy" style={{ backgroundImage: `url("${import.meta.env.BASE_URL}assets/images/galaxy-m101.jpg")` }} />
				<div className="atlas-menu__coast" style={{ "--coast-texture": `url("${import.meta.env.BASE_URL}assets/images/white_background.jpg")` } as CssVariables} />
			</div>
			<div className="atlas-menu__content">
				<div className="atlas-menu__masthead">
					<div><span className="atlas-menu__eyebrow">{t("menu.index_label")}</span><span className="atlas-menu__profession">{t("menu.profession")}</span></div>
					<span className="atlas-menu__location">Orlando, FL <span aria-hidden="true">/</span> Remote</span>
				</div>
				<div className="atlas-menu__layout">
					<nav className="atlas-menu__navigation" aria-label={t("menu.main_navigation")}>
						<ul className="atlas-menu__destinations">
							{destinations.map((destination, index) => {
								const isProjects = destination.key === "projects";
								const isCurrent = current.key === destination.key;
								const content = <>
									<span className="atlas-menu__label">{t(`menu.${destination.key}`)}</span>
									<span className="atlas-menu__link-icon" aria-hidden="true">{isProjects ? (isDesktop ? (projectsLocked ? <TbLock /> : <TbLockOpen />) : (showProjects ? <FiMinus /> : <FiPlus />)) : <FiArrowUpRight />}</span>
								</>;
								const keepLocked = projectsLocked && !isProjects;
								const linkProps = {
									className: `atlas-menu__destination ${isProjects ? "atlas-menu__destination--projects" : ""} ${selected.key === destination.key ? "is-selected" : ""} ${isCurrent ? "is-current" : ""}`,
									onMouseEnter: () => { if (!keepLocked && (isDesktop || (canHoverPreview && !isProjects))) setSelected(destination); },
									onFocus: () => { if (!keepLocked && !pointerDownRef.current) setSelected(destination); },
								};
								return (
									<li className="atlas-menu__entry" key={destination.key} style={{ "--entry-delay": `${index * 55}ms` } as CssVariables}>
										{isProjects ? (
											<button
												{...linkProps}
												type="button"
												aria-expanded={showProjects}
												aria-controls="menu-projects"
												aria-pressed={isDesktop ? projectsLocked : undefined}
												title={isDesktop ? (projectsLocked ? t("menu.unlock_projects") : t("menu.lock_projects")) : undefined}
												onClick={handleProjectsClick}
												onKeyDown={handleProjectsKeyDown}
											>
												{content}
											</button>
										) : <Link {...linkProps} to={destination.path ?? "/"} aria-current={isCurrent ? "page" : undefined} onClick={(event) => handleDestinationClick(event, destination)} onKeyDown={destination.key === "contact" ? handleContactKeyDown : undefined}>{content}</Link>}
										{isProjects && showProjects && (
											<ul className="atlas-menu__projects" id="menu-projects">
												{projects.map(({ key, path, icon: Icon, external, children }) => {
													const expanded = Boolean(expandedGroups[key]);
													const label = t(`menu.${key}`);
													const toggleLabel = `${expanded ? "Collapse" : "Expand"} ${label}`;
													const toggleIcon = expanded ? <FiMinus aria-hidden="true" /> : <FiPlus aria-hidden="true" />;
													// A group is a dropdown: clicking its row opens the subprojects. A group with a
													// landing page of its own (Arcade) keeps the link to that page on the button to its
													// right, so the row never navigates anywhere by accident.
													const row = children || !path
														? <button type="button" className={`atlas-menu__group-toggle${children && path ? " atlas-menu__group-toggle--with-link" : ""}`} aria-expanded={expanded} aria-controls={`menu-project-${key}`} aria-label={toggleLabel} title={toggleLabel} onClick={() => toggleGroup(key)}>
															<Icon aria-hidden="true" /><span>{label}</span>{toggleIcon}
														</button>
														: external
															? <a href={path} target="_blank" rel="noopener noreferrer" onClick={dismiss} title={`${label} (opens in a new tab)`}>
																<Icon aria-hidden="true" /><span>{label}</span><FiArrowUpRight aria-hidden="true" />
															</a>
															: <Link to={path} onClick={dismiss} aria-current={pathname === path ? "page" : undefined}>
																<Icon aria-hidden="true" /><span>{label}</span><FiArrowUpRight aria-hidden="true" />
															</Link>;
													// The Arcade site's own page, on the button beside the row that opens its subprojects.
													const landing = !children || !path
														? null
														: external
															? <a className="atlas-menu__project-landing" href={path} target="_blank" rel="noopener noreferrer" onClick={dismiss} title={`${label} (opens in a new tab)`} aria-label={`${label} (opens in a new tab)`}><FiArrowUpRight aria-hidden="true" /></a>
															: <Link className="atlas-menu__project-landing" to={path} onClick={dismiss} title={label} aria-label={label}><FiArrowUpRight aria-hidden="true" /></Link>;
													return (
														<li key={key} className={children ? "atlas-menu__project--group" : undefined}>
															{row}
															{landing}
															{children && expanded && (
																<ul className="atlas-menu__subprojects" id={`menu-project-${key}`}>
																	{children.map((child) => <li key={child.key}>{projectLink(child)}</li>)}
																</ul>
															)}
														</li>
													);
												})}
											</ul>
										)}
									</li>
								);
							})}
						</ul>
					</nav>
					<aside className="atlas-menu__preview" aria-label={t("menu.destination_preview")}>
						{selected.key === "projects" && isDesktop ? (
							<div className="atlas-menu__directory" onKeyDown={handleDirectoryKeyDown}>
								<div className="atlas-menu__directory-head"><span>{t("menu.projects")}</span><span>{t("menu.directory_by_group")}</span></div>
								<div className="atlas-menu__directory-grid">
									{directoryGroups.map((group) => (
										<section className="atlas-menu__directory-group" key={group.key}>
											<h3>{group.label}</h3>
											<ul>{group.entries.map((entry) => <li key={entry.key}>{directoryLink(entry)}</li>)}</ul>
										</section>
									))}
								</div>
							</div>
						) : (
							<div className={`atlas-menu__dest-view${selected.key !== "projects" ? " has-diorama" : ""}`}>
								<div className="atlas-menu__preview-card">
									<div className="atlas-menu__preview-top"><span>PG / MENU</span></div>
									<div className="atlas-menu__preview-body" key={selected.key}>
										<div className="atlas-menu__preview-copy">
											<span className="atlas-menu__route">{selected.path || "/projects"}</span>
											<h2>{t(`menu.${selected.key}`)}</h2>
											<p>{t(`menu.${selected.key}_description`)}</p>
											{selected.path ? (
												<Link to={selected.path} className="atlas-menu__preview-link" onClick={dismiss} aria-label={`${t("menu.open_page")}: ${t(`menu.${selected.key}`)}`}>
													<span>{t("menu.open_page")}</span><FiArrowRight aria-hidden="true" />
												</Link>
											) : <div className="atlas-menu__project-count">React / WebAssembly / Python</div>}
										</div>
									</div>
									<div className="atlas-menu__signature"><span>React / TypeScript / .NET</span><span>Java / Python / Node.js</span></div>
								</div>
								{selected.key !== "projects" && (
									<Suspense fallback={<div className="atlas-menu__diorama atlas-menu__diorama--loading" aria-hidden="true" />}>
										<MenuDiorama page={selected.key} label={t(`menu.${selected.key}`)} />
									</Suspense>
								)}
							</div>
						)}
					</aside>
				</div>
				<footer className="atlas-menu__footer">
					<span className="atlas-menu__copyright">Patrick Goodwin <span>/ {new Date().getFullYear()}</span></span>
					<div className="atlas-menu__socials">
						{[{ name: "GitHub", key: "github" as const, icon: FaGithub }, { name: "LinkedIn", key: "linkedin" as const, icon: FaLinkedin }].map(({ name, key, icon: Icon }) => (
							<a key={key} href={l.social_media[key]} target="_blank" rel="noopener noreferrer" title={`${name} (opens in a new tab)`}><Icon aria-hidden="true" /><span>{name}</span><FiArrowUpRight aria-hidden="true" /></a>
						))}
						<LangAwareLink to="/credits" onClick={dismiss} title={t("credits.menu_label")}>
							<FiImage aria-hidden="true" /><span>{t("credits.menu_label")}</span><FiArrowUpRight aria-hidden="true" />
						</LangAwareLink>
					</div>
				</footer>
			</div>
		</div>
	);
};

export default MenuOptions;
