import React from "react";
import LangAwareLink from "@/components/lang-aware-link/LangAwareLink";
import { useLang } from "@/lang/languageContext";
import links from "@/assets/links/links.json";
import { TbArrowUpRight } from "react-icons/tb";
import MotionToggle from "@/components/motion-toggle/MotionToggle";
import "./SiteFooter.css";

const pages = [
	{ to: "/", key: "menu.home" },
	{ to: "/experience", key: "menu.experience" },
	{ to: "/about", key: "menu.about" },
	{ to: "/services", key: "menu.services" },
	{ to: "/portfolio", key: "menu.portfolio" },
	{ to: "/contact", key: "contact.eyebrow" },
];

const SiteFooter = () => {
	const { t } = useLang();

	return (
		<footer className="site-footer">
			<div className="site-footer-top">
				<div className="site-footer-brand">
					<strong>{t("name")}</strong>
					<span>{t("contact.footer_tagline")}</span>
				</div>
				<nav aria-label={t("contact.footer_aria")}>
					{pages.map(({ to, key }) => (
						<LangAwareLink key={to} to={to}>{t(key)}</LangAwareLink>
					))}
				</nav>
			</div>
			<div className="site-footer-bottom">
				<div className="site-footer-meta">
					<a href={`mailto:${t("contact.email")}`}>{t("contact.email")}</a>
					<nav className="site-footer-legal" aria-label={t("legal.nav_label")}>
						<LangAwareLink to="/privacy">{t("legal.privacy.link")}</LangAwareLink>
						<LangAwareLink to="/terms">{t("legal.terms.link")}</LangAwareLink>
						<LangAwareLink to="/accessibility">{t("legal.accessibility.link")}</LangAwareLink>
					</nav>
					<MotionToggle />
				</div>
				<div className="site-footer-socials">
					<a href={links.social_media.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn<TbArrowUpRight aria-hidden="true" /></a>
					<a href={links.social_media.github} target="_blank" rel="noopener noreferrer">GitHub<TbArrowUpRight aria-hidden="true" /></a>
				</div>
			</div>
		</footer>
	);
};

export default SiteFooter;
