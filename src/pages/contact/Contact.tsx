import React, { useEffect, useRef, useState } from "react";
import { TbArrowUpRight, TbBrandGithub, TbBrandLinkedin, TbCheck, TbCopy } from "react-icons/tb";
import { Tab } from "@/components/tab";
import { useLang } from "@/lang/languageContext";
import links from "@/assets/links/links.json";
import "@/components/page-shell/PageShell.css";
import "./ContactChannels.css";

const Contact = () => {
	const { t } = useLang();
	const [copied, setCopied] = useState(false);
	const [status, setStatus] = useState("");
	const timeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
	const email = t("contact.email");

	useEffect(() => () => clearTimeout(timeoutRef.current), []);

	const copyEmail = async () => {
		clearTimeout(timeoutRef.current);
		setStatus("");
		try {
			await navigator.clipboard.writeText(email);
			setCopied(true);
			setStatus(t("copy.copied_status"));
			timeoutRef.current = setTimeout(() => {
				setCopied(false);
				setStatus("");
			}, 1800);
		} catch {
			setCopied(false);
			setStatus(t("copy.error_status"));
		}
	};

	const meta = [
		[t("contact.based_in_label"), t("contact.based_in_value")],
		[t("contact.working_style_label"), t("contact.working_style_value")],
		[t("contact.reply_channel_label"), t("contact.reply_channel_value")],
	];

	return (
		<>
			<main className="contact-page portfolio-shell">
				<Tab title={t("contact.title")} />
				<header className="page-heading">
					<div className="page-eyebrow"><span>{t("contact.eyebrow")}</span><span>{t("name")}</span></div>
					<h1>{t("contact.title")}</h1>
					<p>{t("contact.statement")}</p>
					<p className="contact-business">
						{t("contact.business_prefix")}{" "}
						<a href="https://www.pattygtechnologies.com" target="_blank" rel="noopener noreferrer">
							{t("contact.business_link")}<TbArrowUpRight aria-hidden="true" />
						</a>
					</p>
				</header>
				<section className="contact-channels" aria-label={t("contact.header")}>
					<div className="contact-panel">
						<div className="contact-primary">
							<span className="contact-label">{t("contact.email_label")}</span>
							<a className="contact-email" href={`mailto:${email}`}>
								<span>{email}</span><TbArrowUpRight aria-hidden="true" />
							</a>
							<div className="contact-actions">
								<button type="button" className="contact-copy" onClick={copyEmail}>
									{copied ? <TbCheck aria-hidden="true" /> : <TbCopy aria-hidden="true" />}
									{copied ? t("copy.copied") : t("contact.copy_email")}
								</button>
								<span className="contact-hint">{t("contact.copy_hint")}</span>
								<span className="visually-hidden" role="status" aria-atomic="true">{status}</span>
							</div>
						</div>
						<dl className="contact-meta">
							{meta.map(([label, value]) => (
								<div key={label}><dt>{label}</dt><dd>{value}</dd></div>
							))}
						</dl>
					</div>
					<nav className="contact-socials" aria-label={t("contact.social_aria")}>
						<a href={links.social_media.linkedin} target="_blank" rel="noopener noreferrer">
							<span className="contact-social-name"><TbBrandLinkedin aria-hidden="true" />LinkedIn</span>
							<span className="contact-social-detail">linkedin.com/in/patrickgoodwin7<TbArrowUpRight aria-hidden="true" /></span>
						</a>
						<a href={links.social_media.github} target="_blank" rel="noopener noreferrer">
							<span className="contact-social-name"><TbBrandGithub aria-hidden="true" />GitHub</span>
							<span className="contact-social-detail">github.com/pattygcoding<TbArrowUpRight aria-hidden="true" /></span>
						</a>
					</nav>
				</section>
			</main>
		</>
	);
};

export default Contact;
