import React, { useEffect, useId, useRef, useState } from "react";
import HCaptcha from "@hcaptcha/react-hcaptcha";
import { TbCircleCheck, TbSend } from "react-icons/tb";
import { useLang } from "@/lang/languageContext";
import "./InquiryForm.css";

// Public Web3Forms access key. It is designed to be used client-side in the
// form markup; spam protection comes from hCaptcha, the honeypot, and Web3Forms.
const WEB3FORMS_ACCESS_KEY = "e741c1ff-32e0-47ae-bb5a-1350d8fea2b5";
const WEB3FORMS_ENDPOINT = "https://api.web3forms.com/submit";
const HCAPTCHA_SITE_KEY = "50b2fe65-b00b-4b9e-ad62-3ba471098be2";
const REQUEST_TIMEOUT_MS = 15000;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type FieldName = "name" | "email" | "message";

interface FormValues {
	name: string;
	email: string;
	message: string;
}

interface FormErrors {
	name?: string;
	email?: string;
	message?: string;
	captcha?: string;
	form?: string;
}

const INITIAL_VALUES: FormValues = { name: "", email: "", message: "" };

const InquiryForm = () => {
	const { t } = useLang();
	const id = useId();
	const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
	const [errors, setErrors] = useState<FormErrors>({});
	const [captchaToken, setCaptchaToken] = useState("");
	const [captchaTheme, setCaptchaTheme] = useState<"light" | "dark">(() =>
		document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark"
	);
	const [submitting, setSubmitting] = useState(false);
	const [sent, setSent] = useState(false);
	const captchaRef = useRef<HCaptcha>(null);
	const submittingRef = useRef(false);
	const successRef = useRef<HTMLDivElement>(null);
	const fieldRefs = {
		name: useRef<HTMLInputElement>(null),
		email: useRef<HTMLInputElement>(null),
		message: useRef<HTMLTextAreaElement>(null),
	};
	const fieldId = (field: string) => `${id}-${field}`;
	const errorId = (field: string) => `${id}-${field}-error`;

	useEffect(() => {
		const root = document.documentElement;
		const syncTheme = () => setCaptchaTheme(root.getAttribute("data-theme") === "light" ? "light" : "dark");
		const observer = new MutationObserver(syncTheme);
		observer.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
		return () => observer.disconnect();
	}, []);

	useEffect(() => {
		if (sent) successRef.current?.focus();
	}, [sent]);

	const updateField = (field: FieldName, value: string) => {
		setValues((previous) => ({ ...previous, [field]: value }));
		if (errors[field]) setErrors((previous) => ({ ...previous, [field]: undefined }));
		if (errors.form) setErrors((previous) => ({ ...previous, form: undefined }));
	};

	const validate = (): FormErrors => {
		const next: FormErrors = {};
		const name = values.name.trim();
		const email = values.email.trim();
		const message = values.message.trim();
		if (!name) next.name = t("contact.form.error_name");
		if (!email) next.email = t("contact.form.error_email_required");
		else if (!EMAIL_PATTERN.test(email)) next.email = t("contact.form.error_email_invalid");
		if (!message) next.message = t("contact.form.error_message");
		if (!captchaToken) next.captcha = t("contact.form.error_captcha");
		return next;
	};

	const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		if (submittingRef.current) return;
		const nextErrors = validate();
		setErrors(nextErrors);
		const firstInvalid = (["name", "email", "message"] as const).find((field) => nextErrors[field]);
		if (firstInvalid) {
			fieldRefs[firstInvalid].current?.focus();
			return;
		}
		if (nextErrors.captcha) {
			document.querySelector<HTMLElement>(".inquiry-captcha-widget iframe")?.focus();
			return;
		}

		submittingRef.current = true;
		setSubmitting(true);
		const controller = new AbortController();
		const timeout = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
		const name = values.name.trim();
		const email = values.email.trim();
		const message = values.message.trim();

		try {
			const response = await fetch(WEB3FORMS_ENDPOINT, {
				method: "POST",
				headers: { "Content-Type": "application/json", Accept: "application/json" },
				body: JSON.stringify({
					access_key: WEB3FORMS_ACCESS_KEY,
					name,
					email,
					message,
					subject: "Portfolio inquiry",
					from_name: name,
					replyto: email,
					"h-captcha-response": captchaToken,
					botcheck: "",
				}),
				signal: controller.signal,
			});
			const result = await response.json().catch(() => ({})) as { success?: boolean };
			if (!response.ok || !result.success) {
				setErrors({ form: t("contact.form.error_generic") });
				return;
			}
			setValues(INITIAL_VALUES);
			setCaptchaToken("");
			setErrors({});
			setSent(true);
			captchaRef.current?.resetCaptcha();
		} catch (error) {
			const timedOut = error instanceof DOMException && error.name === "AbortError";
			setErrors({ form: t(timedOut ? "contact.form.error_timeout" : "contact.form.error_generic") });
		} finally {
			window.clearTimeout(timeout);
			submittingRef.current = false;
			setSubmitting(false);
		}
	};

	const sendAnother = () => {
		setSent(false);
		setErrors({});
		setCaptchaToken("");
		window.setTimeout(() => fieldRefs.name.current?.focus(), 0);
	};

	return (
		<section className="contact-inquiry" aria-labelledby={`${id}-title`}>
			<div className="contact-inquiry-head">
				<h2 id={`${id}-title`}>{t("contact.form.title")}</h2>
				<p>{t("contact.form.text")}</p>
			</div>
			{sent ? (
				<div className="inquiry-panel inquiry-success" role="status" aria-live="polite" tabIndex={-1} ref={successRef}>
					<TbCircleCheck className="inquiry-success-icon" aria-hidden="true" />
					<h3>{t("contact.form.success_title")}</h3>
					<p>{t("contact.form.success_text")}</p>
					<button type="button" className="inquiry-submit" onClick={sendAnother}>
						{t("contact.form.send_another")}
					</button>
				</div>
			) : (
				<div className="inquiry-panel">
					<form className="inquiry-form" onSubmit={handleSubmit} noValidate aria-busy={submitting}>
						<div className="inquiry-grid">
							<div className="inquiry-field">
								<label htmlFor={fieldId("name")}>
									{t("contact.form.name_label")}
									<span className="inquiry-required">{t("contact.form.required")}</span>
								</label>
								<input
									id={fieldId("name")}
									ref={fieldRefs.name}
									name="name"
									type="text"
									autoComplete="name"
									maxLength={120}
									required
									value={values.name}
									onChange={(event) => updateField("name", event.target.value)}
									aria-invalid={Boolean(errors.name)}
									aria-describedby={errors.name ? errorId("name") : undefined}
								/>
								{errors.name && <p id={errorId("name")} className="inquiry-error" role="alert">{errors.name}</p>}
							</div>
							<div className="inquiry-field">
								<label htmlFor={fieldId("email")}>
									{t("contact.form.email_label")}
									<span className="inquiry-required">{t("contact.form.required")}</span>
								</label>
								<input
									id={fieldId("email")}
									ref={fieldRefs.email}
									name="email"
									type="email"
									autoComplete="email"
									inputMode="email"
									maxLength={200}
									required
									value={values.email}
									onChange={(event) => updateField("email", event.target.value)}
									aria-invalid={Boolean(errors.email)}
									aria-describedby={errors.email ? errorId("email") : undefined}
								/>
								{errors.email && <p id={errorId("email")} className="inquiry-error" role="alert">{errors.email}</p>}
							</div>
							<div className="inquiry-field inquiry-field--full">
								<label htmlFor={fieldId("message")}>
									{t("contact.form.message_label")}
									<span className="inquiry-required">{t("contact.form.required")}</span>
								</label>
								<textarea
									id={fieldId("message")}
									ref={fieldRefs.message}
									name="message"
									rows={6}
									maxLength={4000}
									required
									value={values.message}
									onChange={(event) => updateField("message", event.target.value)}
									aria-invalid={Boolean(errors.message)}
									aria-describedby={`${fieldId("message")}-hint${errors.message ? ` ${errorId("message")}` : ""}`}
								/>
								<p id={`${fieldId("message")}-hint`} className="inquiry-hint">{t("contact.form.message_hint")}</p>
								{errors.message && <p id={errorId("message")} className="inquiry-error" role="alert">{errors.message}</p>}
							</div>
							<div className="inquiry-field inquiry-field--full">
								<span className="inquiry-label" id={`${id}-captcha-label`}>
									{t("contact.form.captcha_label")}
									<span className="inquiry-required">{t("contact.form.required")}</span>
								</span>
								<div
									className="inquiry-captcha-widget"
									role="group"
									aria-labelledby={`${id}-captcha-label`}
									aria-describedby={`${id}-captcha-help${errors.captcha ? ` ${errorId("captcha")}` : ""}`}
								>
									<HCaptcha
										ref={captchaRef}
										sitekey={HCAPTCHA_SITE_KEY}
										reCaptchaCompat={false}
										theme={captchaTheme}
										onVerify={(token) => {
											setCaptchaToken(token);
											if (errors.captcha) setErrors((previous) => ({ ...previous, captcha: undefined }));
										}}
										onExpire={() => setCaptchaToken("")}
										onError={() => {
											setCaptchaToken("");
											setErrors((previous) => ({ ...previous, captcha: t("contact.form.error_captcha") }));
										}}
									/>
								</div>
								{errors.captcha && <p id={errorId("captcha")} className="inquiry-error" role="alert">{errors.captcha}</p>}
								<p id={`${id}-captcha-help`} className="inquiry-hint">
									{t("contact.form.captcha_fallback")} <a href={`mailto:${t("contact.email")}`}>{t("contact.email")}</a>.
								</p>
							</div>
							<input type="checkbox" name="botcheck" className="inquiry-botcheck" tabIndex={-1} aria-hidden="true" autoComplete="off" />
						</div>
						{errors.form && <p className="inquiry-error inquiry-form-error" role="alert">{errors.form}</p>}
						<div className="inquiry-actions">
							<button type="submit" className="inquiry-submit" disabled={submitting}>
								{submitting ? t("contact.form.submitting") : t("contact.form.submit")}
								{!submitting && <TbSend aria-hidden="true" />}
							</button>
							<p className="inquiry-privacy">
								{t("contact.form.privacy_note")} <a href="/privacy">{t("contact.form.privacy_link")}</a>.
							</p>
						</div>
					</form>
				</div>
			)}
		</section>
	);
};

export default InquiryForm;
