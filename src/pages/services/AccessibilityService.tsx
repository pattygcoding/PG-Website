import React from "react";
import { TbArrowUpRight } from "react-icons/tb";
import LangAwareLink from "@/components/lang-aware-link/LangAwareLink";
import { Tab } from "@/components/tab";
import { useLang } from "@/lang/languageContext";
import "@/components/page-shell/PageShell.css";
import "@/pages/legal/LegalPage.css";
import "./AccessibilityService.css";

interface Engagement {
	name: string;
	price: string;
	summary: string;
	includes: string[];
}

interface ServiceSection {
	heading: string;
	paragraphs?: string[];
	items?: string[];
	steps?: string[];
}

interface AccessibilityCopy {
	title: string;
	description: string;
	intro: string;
	engagements_heading: string;
	engagements_note: string;
	engagements: Engagement[];
	sections: ServiceSection[];
	closing: string;
	eyebrow: string;
	disclaimer: string;
	cta_url: string;
	glance: string;
	facts: Array<{ label: string; value: string }>;
	on_this_page: string;
	side_note: string;
}

const AccessibilityService = () => {
	const { t, lang } = useLang();
	const copy = t("services.accessibility") as AccessibilityCopy;
	const email = t("contact.email");
	const sectionLinks = [
		{ id: "accessibility-engagements", label: copy.engagements_heading },
		...copy.sections.map((section, index) => ({
			id: `accessibility-section-${index}`,
			label: section.heading,
		})),
	];

	return (
		<main className="legal-page portfolio-shell accessibility-service">
			<Tab title={copy.title} description={copy.description} />
			<header className="page-heading legal-heading accessibility-hero">
				<div className="page-eyebrow">
					<span>{t("services.title")}</span>
					<span>{copy.eyebrow}</span>
				</div>
				<div className="accessibility-hero-row">
					<img className="accessibility-service-mark" src="/assets/images/pattyg-coding-circle.png" alt="Patty G Coding" width={68} height={68} decoding="async" />
					<div className="accessibility-hero-copy">
						<h1>{copy.title}</h1>
						<p>{copy.description}</p>
						<p className="accessibility-disclaimer">{copy.disclaimer}</p>
						<div className="accessibility-hero-actions">
							<LangAwareLink to="/contact" className="accessibility-primary">{copy.cta_url}<TbArrowUpRight aria-hidden="true" /></LangAwareLink>
							<a className="accessibility-email" href={`mailto:${email}`}>{email}</a>
						</div>
					</div>
				</div>
			</header>
			<div className="accessibility-layout">
				<aside className="accessibility-aside">
					<p className="accessibility-kicker">{copy.glance}</p>
					{copy.facts.map((fact) => (
						<div className="accessibility-fact" key={fact.label}>
							<span>{fact.label}</span>
							<strong>{fact.value}</strong>
						</div>
					))}
					<nav className="accessibility-index" aria-label={copy.on_this_page}>
						<p className="accessibility-kicker">{copy.on_this_page}</p>
						{sectionLinks.map((section) => (
							<a key={section.id} href={`#${section.id}`}>{section.label}</a>
						))}
					</nav>
					<p className="accessibility-side-note">{copy.side_note}</p>
				</aside>
				<article className="legal-document accessibility-document" lang={lang !== "en_us" ? "en" : undefined}>
					<p className="legal-intro">{copy.intro}</p>
					<section className="legal-section" aria-labelledby="accessibility-engagements">
						<h2 id="accessibility-engagements">{copy.engagements_heading}</h2>
						<p>{copy.engagements_note}</p>
						<div className="accessibility-rates">
							{copy.engagements.map((engagement) => (
								<div className="accessibility-rate" key={engagement.name}>
									<span>{engagement.name}</span>
									<strong>{engagement.price}</strong>
								</div>
							))}
						</div>
						<div className="engagement-list">
							{copy.engagements.map((engagement) => (
								<div className="engagement" key={engagement.name}>
									<div className="engagement-head">
										<h3>{engagement.name}</h3>
										<p className="engagement-price">{engagement.price}</p>
									</div>
									<p>{engagement.summary}</p>
									<ul>
										{engagement.includes.map((item) => (
											<li key={item}>{item}</li>
										))}
									</ul>
								</div>
							))}
						</div>
					</section>
					{copy.sections.map((section, index) => (
						<section key={section.heading} className="legal-section" aria-labelledby={`accessibility-section-${index}`}>
							<h2 id={`accessibility-section-${index}`}>{section.heading}</h2>
							{section.paragraphs?.map((paragraph) => (
								<p key={paragraph}>{paragraph}</p>
							))}
							{section.items && section.items.length > 0 && (
								<ul>
									{section.items.map((item) => (
										<li key={item}>{item}</li>
									))}
								</ul>
							)}
							{section.steps && section.steps.length > 0 && (
								<ol>
									{section.steps.map((step) => (
										<li key={step}>{step}</li>
									))}
								</ol>
							)}
						</section>
					))}
					<p className="legal-questions">
						{copy.closing} <a href={`mailto:${email}`}>{email}</a>.
					</p>
					<div className="accessibility-actions">
						<LangAwareLink to="/contact">{t("home.contact_button")}<TbArrowUpRight aria-hidden="true" /></LangAwareLink>
						<LangAwareLink to="/services">{t("services.title")}<TbArrowUpRight aria-hidden="true" /></LangAwareLink>
					</div>
				</article>
			</div>
		</main>
	);
};

export default AccessibilityService;
