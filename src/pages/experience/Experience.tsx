import React from "react";
import { FiArrowUpRight, FiMapPin } from "react-icons/fi";
import { useLocation } from "react-router-dom";
import LangAwareLink from "@/components/lang-aware-link/LangAwareLink";
import { AboutSection } from "@/pages/about/about-section";
import CertificationsSection from "@/pages/about/certifications-section/CertificationsSection";
import WorkHistoryTable from "@/pages/about/work-history-table/WorkHistoryTable";
import { Tab } from "@/components/tab";
import { useLang } from "@/lang/languageContext";
import c from "@/assets/certifications/certifications.json";
import "@/pages/about/AboutProfile.css";

const Experience = () => {
	const { t } = useLang();
	const location = useLocation();

	return (
		<>
			<main className="about-page experience-page">
				<Tab title={t("experience.title")} description={t("experience.description")} />
				<header className="about-hero">
					<div className="about-eyebrow"><span>{t("experience.title")}</span><span><FiMapPin /> Orlando, FL</span></div>
					<div className="about-hero-copy">
						<h1>{t("experience.title")}</h1>
						<p className="about-hero-statement">{t("experience.statement")}</p>
						<div className="about-hero-actions">
							<LangAwareLink to="/contact" className="about-contact-link">{t("home.contact_button")}<FiArrowUpRight /></LangAwareLink>
							<LangAwareLink to="/about">{t("about.title")}<FiArrowUpRight /></LangAwareLink>
						</div>
					</div>
				</header>
				<nav className="about-section-nav" aria-label={t("experience.title")}>
					<a href={`${location.search}#experience-timeline`}>{t("about.professional_experience.title")}</a>
					<a href={`${location.search}#experience-credentials`}>{t("about.certifications.title")}</a>
				</nav>
				<div className="about-content">
					<AboutSection id="experience-timeline" label="" title={t("about.professional_experience.title")}>
						<WorkHistoryTable entries={t("about.professional_experience.entries")} />
					</AboutSection>
					<AboutSection id="experience-credentials" label="" title={t("about.certifications.title")}>
						<CertificationsSection entries={c.certifications} labels={t("about.certifications")} />
					</AboutSection>
				</div>
				<footer className="about-closing"><span>{t("home.atlas.footer")}</span><a href="https://www.pattygtechnologies.com/services" target="_blank" rel="noopener noreferrer">{t("services.title")}<FiArrowUpRight /></a></footer>
			</main>
		</>
	);
};

export default Experience;
