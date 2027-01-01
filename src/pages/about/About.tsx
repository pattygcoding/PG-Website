import React, { useEffect, useMemo, useState } from "react";
import { FiArrowDown, FiArrowUpRight, FiMapPin } from "react-icons/fi";
import { useLocation } from "react-router-dom";
import LangAwareLink from "@/components/lang-aware-link/LangAwareLink";
import { AboutSection } from "./about-section";
import LinkedSkillsTable from "./linked-skills-table/LinkedSkillsTable";
import { Tab } from "@/components/tab";
import { useLang } from "@/lang/languageContext";
import p from "@/assets/projects/projects";
import s from "@/assets/skills/skills.json";
import links from "@/assets/links/links.json";
import { resolveProjectImage } from "@/assets/projects/projectImage";
import "./AboutProfile.css";

const portfolioImages = links.portfolio as Record<string, string>;

interface PortfolioEntry {
	title: string;
	text: string;
	link: string;
}

const About = () => {
	const { t } = useLang();
	const location = useLocation();
	const featuredWork = ["takeoff_engine", "tiger_programming_language", "formatter"];
	const entries = t("portfolio.entries") as Record<string, PortfolioEntry>;
	const technologies = s.languages.length + s.frameworks.length + s.other_technologies.length;
	const [toolkitStep, setToolkitStep] = useState(0);
	useEffect(() => {
		if (toolkitStep >= 3) return undefined;
		const timer = window.setTimeout(() => setToolkitStep((step) => step + 1), 0);
		return () => window.clearTimeout(timer);
	}, [toolkitStep]);
	const skillNames = useMemo(() => Object.fromEntries([...s.languages, ...s.frameworks, ...s.other_technologies].map((skill) => [skill.id, skill.name])), []);

	return (
		<>
			<main className="about-page">
				<Tab title={t("about.title")} description={t("tab.description")} />
				<header className="about-hero">
					<div className="about-eyebrow"><span>{t("about.title")}</span><span><FiMapPin /> Orlando, FL</span></div>
					<div className="about-hero-copy">
						<h1>{t("name")}<span className="about-name-period">.</span></h1>
						<p className="about-hero-statement">{t("home.title")}</p>
						<div className="about-hero-actions">
							<LangAwareLink to="/contact" className="about-contact-link">{t("home.contact_button")}<FiArrowUpRight /></LangAwareLink>
							<LangAwareLink to="/experience">{t("experience.title")}<FiArrowUpRight /></LangAwareLink>
						</div>
					</div>
				</header>
				<div className="about-facts" aria-label={t("about.title")}>
					<div><strong>7+</strong><span>{t("about.professional_experience.title")}</span></div>
					<div><strong>{Object.keys(entries).length}</strong><span>{t("home.atlas.projects")}</span></div>
					<div><strong>{technologies}</strong><span>{t("home.atlas.technologies")}</span></div>
					<LangAwareLink to="/portfolio">{t("home.featured.view_all")}<FiArrowUpRight /></LangAwareLink>
				</div>
				<nav className="about-section-nav" aria-label={t("about.title")}>
					{["personal_summary", "technical_skills"].map((section, index) => (
						<a key={section} href={`${location.search}#about-${["overview", "toolkit"][index]}`}>{t(`about.${section}.title`)}</a>
					))}
					<a href="https://www.pattygtechnologies.com/services" target="_blank" rel="noopener noreferrer">{t("services.title")}</a>
				</nav>

				<div className="about-content">
					<AboutSection id="about-overview" label="OVERVIEW" title={t("about.personal_summary.title")}>
						<div className="d-flex align-items-center personal-summary-box">
							<p>{t("about.personal_summary.text")}</p>
						</div>
						<div className="about-work-strip">
							{featuredWork.map((key) => (
								<LangAwareLink key={key} to={entries[key].link}>
									<img src={resolveProjectImage(portfolioImages[key])} alt="" width={320} height={200} loading="lazy" />
									<span>{entries[key].title}</span><FiArrowUpRight />
								</LangAwareLink>
							))}
						</div>
					</AboutSection>

					<AboutSection id="about-toolkit" label="TOOLKIT" title={t("about.technical_skills.title")}>
						{([["languages", "header1"], ["frameworks", "header2"], ["other_technologies", "header3"]] as Array<[keyof typeof s, string]>)
							.slice(0, toolkitStep)
							.map(([category, headerKey]) => (
								<LinkedSkillsTable
									key={category}
									id={`skills-${category}`}
									header={t(`about.technical_skills.${headerKey}`)}
									list={s[category]}
									projects={p.projects}
									entries={entries}
									skillNames={skillNames}
								/>
							))}
					</AboutSection>
				</div>
				<footer className="about-closing"><span>{t("home.atlas.footer")}</span><LangAwareLink to="/contact">{t("home.atlas.contact")}<FiArrowUpRight /></LangAwareLink></footer>
			</main>
		</>
	);
};

export default About;
