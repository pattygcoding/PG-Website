import React from "react";
import { Tab } from "@/components/tab";
import { useLang } from "@/lang/languageContext";
import "@/components/page-shell/PageShell.css";
import "./LegalPage.css";

interface LegalSection {
	heading: string;
	paragraphs: string[];
	items?: string[];
}

interface LegalDocument {
	title: string;
	description: string;
	updated: string;
	version: string;
	intro: string;
	sections: LegalSection[];
}

const URL_PATTERN = /(https?:\/\/[^\s]+)/g;

const renderText = (text: string): React.ReactNode[] =>
	text.split(URL_PATTERN).map((part, index) => {
		if (!/^https?:\/\//.test(part)) return <React.Fragment key={index}>{part}</React.Fragment>;
		const trailing = part.match(/[.,;:)]+$/)?.[0] ?? "";
		const href = trailing ? part.slice(0, -trailing.length) : part;
		return (
			<React.Fragment key={index}>
				<a href={href} target="_blank" rel="noopener noreferrer">{href}</a>{trailing}
			</React.Fragment>
		);
	});

const LegalPage = ({ docKey }: { docKey: "privacy" | "terms" | "accessibility" }) => {
	const { t, lang } = useLang();
	const doc = t(`legal.${docKey}`) as LegalDocument;
	const email = t("contact.email");

	return (
		<main className="legal-page portfolio-shell">
			<Tab title={doc.title} description={doc.description} />
			<header className="page-heading legal-heading">
				<div className="page-eyebrow">
					<span>{t("legal.eyebrow")}</span>
					<span>{t("name")}</span>
				</div>
				{docKey === "accessibility" && (
					<img className="legal-brand-mark" src="/assets/images/pattyg-coding-circle.png" alt="Patty G Coding" width={88} height={88} decoding="async" />
				)}
				<h1>{doc.title}</h1>
				<p>{doc.description}</p>
			</header>
			<article className="legal-document" lang={lang !== "en_us" ? "en" : undefined}>
				<p className="legal-meta">
					{t("legal.updated_label")}: {doc.updated}
					<span aria-hidden="true"> · </span>
					{t("legal.version_label")} {doc.version}
				</p>
				<p className="legal-intro">{doc.intro}</p>
				{doc.sections.map((section, index) => (
					<section key={section.heading} className="legal-section" aria-labelledby={`legal-section-${docKey}-${index}`}>
						<h2 id={`legal-section-${docKey}-${index}`}>{section.heading}</h2>
						{section.paragraphs.map((paragraph) => (
							<p key={paragraph}>{renderText(paragraph)}</p>
						))}
						{section.items && section.items.length > 0 && (
							<ul>
								{section.items.map((item) => (
									<li key={item}>{renderText(item)}</li>
								))}
							</ul>
						)}
					</section>
				))}
				<p className="legal-questions">
					{t("legal.questions")} <a href={`mailto:${email}`}>{email}</a>.
				</p>
			</article>
		</main>
	);
};

export default LegalPage;
