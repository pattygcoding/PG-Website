import React from "react";
import { FiArrowUpRight, FiMapPin } from "react-icons/fi";
import { useLocation } from "react-router-dom";
import LangAwareLink from "@/components/lang-aware-link/LangAwareLink";
import { AboutSection } from "@/pages/about/about-section";
import ServicesSection from "@/pages/about/services-section/ServicesSection";
import { Tab } from "@/components/tab";
import { useLang } from "@/lang/languageContext";
import "@/pages/about/services-section/ServicesSection.css";
import "@/pages/about/AboutProfile.css";
import "./Services.css";

interface ServiceGroup {
	key: string;
	title: string;
	entries: Array<{ key: string; title: string; text: string }>;
}

const Services = () => {
	const { t } = useLang();
	const location = useLocation();
	const groups = t("services.groups") as ServiceGroup[];

	return (
		<>
			<main className="about-page services-page">
				<Tab title={t("services.title")} description={t("services.description")} />
				<header className="about-hero">
					<div className="about-eyebrow"><span>{t("services.title")}</span><span><FiMapPin /> Orlando, FL / Remote</span></div>
					<div className="about-hero-copy">
						<img className="services-brand-mark" src="/assets/images/pattyg-coding-circle.png" alt="Patty G Coding" width={88} height={88} decoding="async" />
						<h1>{t("services.title")}</h1>
						<p className="about-hero-statement">{t("services.statement")}</p>
						<div className="about-hero-actions">
							<LangAwareLink to="/contact" className="about-contact-link">{t("home.contact_button")}<FiArrowUpRight /></LangAwareLink>
							<LangAwareLink to="/portfolio">{t("home.featured.view_all")}<FiArrowUpRight /></LangAwareLink>
						</div>
					</div>
				</header>
				<nav className="about-section-nav" aria-label={t("services.title")}>
					{groups.map((group) => (
						<a key={group.key} href={`${location.search}#services-${group.key}`}>{group.title}</a>
					))}
				</nav>
				<div className="about-content">
					{groups.map((group) => (
						<AboutSection key={group.key} id={`services-${group.key}`} label="" title={group.title}>
							<ServicesSection entries={group.entries} />
						</AboutSection>
					))}
				</div>
				<footer className="about-closing"><span>{t("services.closing")}</span><LangAwareLink to="/contact">{t("home.atlas.contact")}<FiArrowUpRight /></LangAwareLink></footer>
			</main>
		</>
	);
};

export default Services;
