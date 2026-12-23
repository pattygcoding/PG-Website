import React from "react";
import { Tab } from "@/components/tab";
import { Link } from "react-router-dom";
import { FiArrowRight, FiArrowUpRight, FiCode, FiGlobe, FiLayers } from "react-icons/fi";
import { TbArrowUpRight } from "react-icons/tb";
import { useLang } from "@/lang/languageContext";
import { useProjectCounts } from "@/lang/interpolateCounts";
import type { CssVariables } from "@/types/css";
import { LangAwareLink } from "@/components/lang-aware-link";
import EngineeringAtlas, { AtlasInvitation } from "./engineering-atlas/EngineeringAtlas";
import { showcaseProjects } from "./showcase";
import "./Home.css";
import "./HomeShowcase.css";

const Home = () => {
	const { t } = useLang();
	const interpolate = useProjectCounts();
	const portfolioEntries = t("portfolio.entries");
	// Selected Work is the top of the project ranking (assets/projects/rankings.json),
	// so the home page and the portfolio's "Selected Work" order can never disagree.
	const featuredProjects = showcaseProjects.map((project) => ({
		...project,
		data: project.dataKey === "languages"
			? { title: t("languages.title"), text: t("languages.description") }
			: portfolioEntries[project.key],
		badges: project.badges.map((badge) => t(`home.featured.badges.${badge}`)),
	}));

	const renderProjectLink = (project: { to?: string; data: { link: string } }, content: React.ReactNode, className = "featured-project-link") => project.to ? (
		<LangAwareLink to={project.to} className={className}>
			{content}
		</LangAwareLink>
	) : (
		<a href={project.data.link} target="_blank" rel="noopener noreferrer" className={className}>
			{content}
		</a>
	);

	const firstSentence = (value: string) => (value.match(/^.*?[.!?](?=\s|$)/) || [value])[0];
	const leadProject = featuredProjects[0];
	const rowProjects = featuredProjects.slice(1);
	const totalProjects = Object.keys(portfolioEntries).length;

	return (
		<>
			<main id="home" className="home home--showcase">
				<Tab title={t("home.title")} />
				<div className="intro_sec">
					<div className="hero-copy">
						<div className="intro">
							<div className="hero-kicker">
								<span className="hero-kicker-mark" aria-hidden="true"></span>
								{t("home.title")}
							</div>
							<h1 className="hero-name">{t("name").split(" ").map((part: string, index: number) => <span key={`${part}-${index}`}>{part}{" "}</span>)}</h1>
							<p className="hero-role">{t("home.animated.first")}</p>

							<div className="hero-description">
								<p>{t("home.descriptionA")}</p>
								<p>{t("home.descriptionB")}</p>
							</div>
								
							<div className="intro_btn-action">
								<LangAwareLink to="/portfolio" className="hero-button hero-button-primary">
									<span>{t("home.portfolio_button")}</span>
									<FiArrowUpRight aria-hidden="true" />
								</LangAwareLink>
								<LangAwareLink to="/about" className="hero-button">
									<span>{t("home.about_button")}</span>
									<FiArrowUpRight aria-hidden="true" />
								</LangAwareLink>
								<LangAwareLink to="/contact" className="hero-button">
									<span>{t("home.contact_button")}</span>
									<FiArrowUpRight aria-hidden="true" />
									</LangAwareLink>
							</div>
							<Link className="language-link" to="/languages">
								<FiGlobe aria-hidden="true" />
								<span>{t("home.footer")}</span>
								<FiArrowUpRight aria-hidden="true" />
							</Link>
						</div>
					</div>
					<div className="hero-bottom-line"><AtlasInvitation /><span aria-hidden="true">REACT / .NET / SQL <FiArrowRight /></span></div>
				</div>

				<div className="hero-evidence">
					<div className="hero-visual">
						<div className="visual-index" aria-hidden="true">PG</div>
						<div className="portrait-frame">
							<div
								className="home_img"
								role="img"
								aria-label={t("name")}
								style={{ "--home-image": "url('/assets/images/logo.png')" } as CssVariables}
							></div>
							<div className="portrait-corner portrait-corner-top"></div>
							<div className="portrait-corner portrait-corner-bottom"></div>
						</div>

						<div className="hero-facts">
							<p className="hero-facts__label">{t("home.now.label")}</p>
							<p className="hero-facts__role">{t("home.now.role")}</p>
							<dl className="hero-facts__list">
								<div><dt>{t("home.now.focus_label")}</dt><dd>{t("home.now.focus")}</dd></div>
								<div><dt>{t("home.now.based_label")}</dt><dd>{t("home.now.based")}</dd></div>
							</dl>
						</div>

						<div className="experience-badge">
							<strong>6+</strong>
							<span>YEARS<br />BUILDING</span>
						</div>

						<div className="capability-rail">
							<span><FiLayers /> FULL STACK</span>
							<span><FiCode /> PRODUCTS</span>
							<span><FiGlobe /> WEB</span>
						</div>
					</div>
				</div>

				<EngineeringAtlas />

				<section className="featured-work" id="featured-work" aria-labelledby="featured-work-title">
					<header className="featured-work-header">
						<div>
							<span className="featured-work-kicker">{t("home.featured.kicker")}</span>
							<h2 id="featured-work-title">{t("home.featured.title")}<span>.</span></h2>
						</div>
						<div className="featured-work-intro">
							<p>{t("home.featured.description")}</p>
							<span className="featured-work-count">{featuredProjects.length} of {totalProjects} {t("home.atlas.projects").toLowerCase()}</span>
						</div>
					</header>

					{leadProject && (
						<div className="selected-work-panel">
							<article className="selected-work-lead">
								<div className="selected-work-copy">
									<div className="selected-work-meta">
										<span>{leadProject.badges.join(" / ")}</span>
										<span>{t("home.featured.title")}</span>
									</div>
									<h3>{leadProject.data.title}</h3>
									<p className="selected-work-desc">{interpolate(leadProject.data.text, leadProject.key)}</p>
									<div className="selected-work-foot">
										<span className="selected-work-tags">Rust / WebAssembly / Interpreter</span>
										{renderProjectLink(leadProject, <>{leadProject.to ? t("home.featured.open_project") : t("home.featured.view_project")}<TbArrowUpRight aria-hidden="true" /></>, "selected-work-go")}
									</div>
								</div>
								{renderProjectLink(leadProject, <img src={`/assets/images/${leadProject.image}`} alt={`${leadProject.data.title} logo`} loading="eager" decoding="async" />, "selected-work-art")}
							</article>
							<div className="selected-work-rows">
								{rowProjects.map((project) => (
									renderProjectLink(project, <>
										<span className="selected-work-icon"><img src={`/assets/images/${project.image}`} alt="" loading="lazy" decoding="async" /></span>
										<span className="selected-work-row-main"><strong>{project.data.title}</strong><span>{firstSentence(interpolate(project.data.text, project.key))}</span></span>
										<span className="selected-work-row-meta">{project.badges.join(" / ")}</span>
										<TbArrowUpRight className="selected-work-row-arrow" aria-hidden="true" />
									</>, "selected-work-row")
								))}
							</div>
							<LangAwareLink to="/portfolio" className="selected-work-all">
								<span>{t("home.featured.view_all")}</span>
								<TbArrowUpRight aria-hidden="true" />
							</LangAwareLink>
						</div>
					)}
				</section>
				<footer className="home-contact">
					<span className="home-contact-index" aria-hidden="true">PG / NEXT</span>
					<LangAwareLink to="/contact"><span>{t("home.contact_button")}</span><FiArrowUpRight aria-hidden="true" /></LangAwareLink>
					<div><span>{t("name")}</span><span>React / TypeScript / .NET / SQL</span></div>
				</footer>
			</main>
		</>
	);
};

export default Home;
