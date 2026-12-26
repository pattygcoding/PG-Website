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
}

const AccessibilityService = () => {
	const { t, lang } = useLang();
	const copy = t("services.accessibility") as AccessibilityCopy;
	const email = t("contact.email");

	return (
		<main className="legal-page portfolio-shell accessibility-service">
			<Tab title={copy.title} description={copy.description} />
			<header className="page-heading legal-heading">
				<div className="page-eyebrow">
					<span>{t("services.title")}</span>
					<span>{t("name")}</span>
				</div>
				<img className="accessibility-service-mark" src="/assets/images/pattyg-coding-circle.png" alt="Patty G Coding" width={88} height={88} decoding="async" />
				<h1>{copy.title}</h1>
				<p>{copy.description}</p>
			</header>
			<article className="legal-document" lang={lang !== "en_us" ? "en" : undefined}>
				<p className="legal-intro">{copy.intro}</p>
				<section className="legal-section" aria-labelledby="accessibility-engagements">
					<h2 id="accessibility-engagements">{copy.engagements_heading}</h2>
					<p>{copy.engagements_note}</p>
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
		</main>
	);
};

export default AccessibilityService;
