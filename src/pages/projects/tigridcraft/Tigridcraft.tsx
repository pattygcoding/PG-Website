import React from "react";
import { TbArrowRight, TbArrowUpRight, TbBrandGithub } from "react-icons/tb";
import { Tab } from "@/components/tab";
import { CopyButton } from "@/components/copy-button";
import { LangAwareLink } from "@/components/lang-aware-link";
import { useLang } from "@/lang/languageContext";
import l from "@/assets/links/links.json";
import { tokenize } from "../tiger/highlight";
import "@/components/page-shell/PageShell.css";
import "./Tigridcraft.css";

interface ScreenshotCopy {
	id: string;
	title: string;
	caption: string;
	alt: string;
}

interface FeatureCopy {
	title: string;
	text: string;
}

const SCREENSHOT_FILES: Record<string, { src: string; width: number; height: number }> = {
	tab: { src: "/assets/images/tigridcraft/screenshot-tab.webp", width: 1917, height: 1138 },
	dialog: { src: "/assets/images/tigridcraft/screenshot-dialog.webp", width: 1907, height: 1147 },
	results: { src: "/assets/images/tigridcraft/screenshot-results.webp", width: 1917, height: 1140 },
};

const SAMPLE_SCRIPT = [
	'import * as gridcraft from "gridcraft";',
	"",
	'const data = gridcraft.get_range("D2:E13");',
	"var total = 0;",
	"var row = 2;",
	"for values in data {",
	"    const units = values[0];",
	"    const price = values[1];",
	"    total += units * price;",
	'    gridcraft.run("cell.set", {"cell": "F" + str(row), "input": str(units * price)});',
	"    row += 1;",
	"}",
	'print("Rows filled: " + str(row - 2));',
	'print("Revenue total: " + str(total));',
].join("\n");

const CLI_COMMAND = "gridcraft-cli tiger summary.tg --in sales.xlsx --out sales-summary.xlsx --print A1:D5";

const Tigridcraft = () => {
	const { t } = useLang();
	const rawScreenshots = t("tigridcraft.screenshots");
	const screenshots: ScreenshotCopy[] = Array.isArray(rawScreenshots) ? rawScreenshots : [];
	const rawAdds = t("tigridcraft.adds");
	const adds: FeatureCopy[] = Array.isArray(rawAdds) ? rawAdds : [];
	const rawLimits = t("tigridcraft.limits");
	const limits: string[] = Array.isArray(rawLimits) ? rawLimits : [];
	const highlightedSample = tokenize(SAMPLE_SCRIPT);
	const title = String(t("tigridcraft.title"));
	const description = String(t("tigridcraft.description"));
	const lockupAlt = String(t("tigridcraft.lockup_alt"));

	return (
		<main className="tigridcraft-page portfolio-shell">
			<Tab title={title} description={description} />

			<header className="tigridcraft-hero">
				<h1 className="tigridcraft-brand">
					<img
						className="tigridcraft-lockup tigridcraft-lockup--light"
						src="/assets/images/tigridcraft/lockup-light.webp"
						alt={lockupAlt}
						width={2200}
						height={512}
						decoding="async"
					/>
					<img
						className="tigridcraft-lockup tigridcraft-lockup--dark"
						src="/assets/images/tigridcraft/lockup-dark.webp"
						alt={lockupAlt}
						width={2200}
						height={512}
						decoding="async"
					/>
				</h1>
				<p className="tigridcraft-lede">{String(t("tigridcraft.intro"))}</p>
				<div className="tigridcraft-actions">
					<a
						className="tigridcraft-primary"
						href={l.tigridcraft}
						target="_blank"
						rel="noopener noreferrer"
					>
						<TbBrandGithub aria-hidden="true" />
						<span>{String(t("tigridcraft.repo_link"))}</span>
						<TbArrowUpRight aria-hidden="true" />
					</a>
					<LangAwareLink className="tigridcraft-secondary" to={l.menu.tiger}>
						<span>{String(t("tigridcraft.tiger_link"))}</span>
						<TbArrowRight aria-hidden="true" />
					</LangAwareLink>
					<a
						className="tigridcraft-tertiary"
						href={l.gridcraft_upstream}
						target="_blank"
						rel="noopener noreferrer"
					>
						<span>{String(t("tigridcraft.upstream_link"))}</span>
						<TbArrowUpRight aria-hidden="true" />
					</a>
				</div>
			</header>

			<section className="tigridcraft-section" aria-labelledby="tigridcraft-screenshots-title">
				<h2 id="tigridcraft-screenshots-title">{String(t("tigridcraft.screenshots_heading"))}</h2>
				<p className="tigridcraft-section-intro">{String(t("tigridcraft.screenshots_intro"))}</p>
				<ol className="tigridcraft-gallery">
					{screenshots.map((shot, index) => {
						const asset = SCREENSHOT_FILES[shot.id];
						if (!asset) return null;
						return (
							<li className="tigridcraft-shot" key={shot.id}>
								<figure className="tigridcraft-figure">
									<div className="tigridcraft-frame">
										<img
											src={asset.src}
											alt={shot.alt}
											width={asset.width}
											height={asset.height}
											loading={index === 0 ? "eager" : "lazy"}
											decoding="async"
										/>
									</div>
									<figcaption className="tigridcraft-caption">
										<h3>{shot.title}</h3>
										<p>{shot.caption}</p>
									</figcaption>
								</figure>
							</li>
						);
					})}
				</ol>
			</section>

			<section className="tigridcraft-section" aria-labelledby="tigridcraft-sample-title">
				<h2 id="tigridcraft-sample-title">{String(t("tigridcraft.sample_heading"))}</h2>
				<p className="tigridcraft-section-intro">{String(t("tigridcraft.sample_intro"))}</p>

				<div className="tigridcraft-codeblock">
					<div className="tigridcraft-code-head">
						<span className="tigridcraft-code-name">{String(t("tigridcraft.sample_filename"))}</span>
						<div className="tigridcraft-code-tools">
							<span className="tigridcraft-code-lang">{String(t("tigridcraft.sample_language"))}</span>
							<CopyButton textToCopy={SAMPLE_SCRIPT} />
						</div>
					</div>
					<pre className="tigridcraft-code" tabIndex={0}>
						<code>
							{highlightedSample.map(({ text, kind }, index) => (
								kind === "plain"
									? <span key={index}>{text}</span>
									: <span key={index} className={`token-${kind}`}>{text}</span>
							))}
						</code>
					</pre>
				</div>

				<div className="tigridcraft-codeblock tigridcraft-cli">
					<div className="tigridcraft-code-head">
						<span className="tigridcraft-code-name">{String(t("tigridcraft.cli_label"))}</span>
						<CopyButton textToCopy={CLI_COMMAND} />
					</div>
					<pre className="tigridcraft-code tigridcraft-code--single" tabIndex={0}>
						<code>{CLI_COMMAND}</code>
					</pre>
				</div>
			</section>

			<div className="tigridcraft-details">
				<section className="tigridcraft-section tigridcraft-details-col" aria-labelledby="tigridcraft-adds-title">
					<h2 id="tigridcraft-adds-title">{String(t("tigridcraft.adds_heading"))}</h2>
					<ul className="tigridcraft-adds">
						{adds.map((item) => (
							<li key={item.title}>
								<strong>{item.title}</strong>
								<p>{item.text}</p>
							</li>
						))}
					</ul>
				</section>

				<section className="tigridcraft-section tigridcraft-details-col" aria-labelledby="tigridcraft-limits-title">
					<h2 id="tigridcraft-limits-title">{String(t("tigridcraft.limits_heading"))}</h2>
					<ul className="tigridcraft-limits">
						{limits.map((item) => (
							<li key={item}>{item}</li>
						))}
					</ul>
				</section>
			</div>
		</main>
	);
};

export default Tigridcraft;
