import React from "react";
import { FiArrowUpRight } from "react-icons/fi";
import { Tab } from "@/components/tab";
import { useLang } from "@/lang/languageContext";
import "@/components/page-shell/PageShell.css";
import "./Credits.css";

interface CreditSource {
	label: string;
	url: string;
}

interface CreditEntry {
	id: string;
	file: string;
	title: string;
	credit: string;
	acknowledgements: string[];
	source: CreditSource;
	license: CreditSource;
	adaptations: string;
}

const CREDITS: CreditEntry[] = [
	{
		id: "galaxy-m101",
		file: "assets/images/galaxy-m101.webp",
		title: "Pinwheel Galaxy background",
		credit: "Image: European Space Agency & NASA",
		acknowledgements: [
			"Acknowledgements: Project Investigators for the original Hubble data: K.D. Kuntz (GSFC), F. Bresolin (University of Hawaii), J. Trauger (JPL), J. Mould (NOAO), and Y.-H. Chu (University of Illinois, Urbana)",
			"Image processing: Davide De Martin (ESA/Hubble)",
			"CFHT image: Canada-France-Hawaii Telescope/J.-C. Cuillandre/Coelum",
			"NOAO image: George Jacoby, Bruce Bohannan, Mark Hanna/NOAO/AURA/NSF",
		],
		source: { label: "ESA/Hubble · heic0602a", url: "https://esahubble.org/images/heic0602a/" },
		license: { label: "ESA/Hubble image usage terms (CC BY 4.0)", url: "https://esahubble.org/copyright/" },
		adaptations:
			"Displayed cropped, dimmed, desaturated, tilted, and animated as the dark-mode background and menu scenery. The Hubble observations were superimposed over ground-based images from the Canada-France-Hawaii Telescope.",
	},
	{
		id: "cirrus-clouds",
		file: "assets/images/cirrus-clouds.webp",
		title: "Cirrus cloud texture",
		credit: 'Photo: "Cirrus clouds2.jpg" by Fir0002',
		acknowledgements: [],
		source: { label: "Wikimedia Commons · Cirrus clouds2.jpg", url: "https://commons.wikimedia.org/wiki/File:Cirrus_clouds2.jpg" },
		license: { label: "Creative Commons Attribution-ShareAlike 3.0 Unported", url: "https://creativecommons.org/licenses/by-sa/3.0/" },
		adaptations:
			"Displayed as cropped, grayscale, contrast-adjusted, softly masked versions of the photograph for the day-mode clouds. These photographic adaptations are also available under CC BY-SA 3.0.",
	},
];

const Credits = () => {
	const { t } = useLang();

	return (
		<main className="credits-page portfolio-shell">
			<Tab title={t("credits.title")} />
			<header className="page-heading">
				<div className="page-eyebrow"><span>{t("credits.title")}</span><span>Patrick Goodwin</span></div>
				<h1>{t("credits.title")}</h1>
				<p>{t("credits.description")}</p>
			</header>
			<div className="credits-list">
				{CREDITS.map((entry) => (
					<article className="credit-entry" aria-labelledby={`credit-${entry.id}`} key={entry.id}>
						<header className="credit-entry__head">
							<span className="credit-entry__file">{entry.file}</span>
							<h2 id={`credit-${entry.id}`}>{entry.title}</h2>
						</header>
						<dl className="credit-entry__details">
							<div className="credit-entry__detail">
								<dt>{t("credits.labels.credit")}</dt>
								<dd>
									<p>{entry.credit}</p>
									{entry.acknowledgements.length > 0 && (
										<ul>
											{entry.acknowledgements.map((note) => <li key={note}>{note}</li>)}
										</ul>
									)}
								</dd>
							</div>
							<div className="credit-entry__detail">
								<dt>{t("credits.labels.source")}</dt>
								<dd>
									<a href={entry.source.url} target="_blank" rel="noopener noreferrer" title={`${entry.source.label} (opens in a new tab)`}>
										{entry.source.label}<FiArrowUpRight aria-hidden="true" />
									</a>
								</dd>
							</div>
							<div className="credit-entry__detail">
								<dt>{t("credits.labels.license")}</dt>
								<dd>
									<a href={entry.license.url} target="_blank" rel="noopener noreferrer" title={`${entry.license.label} (opens in a new tab)`}>
										{entry.license.label}<FiArrowUpRight aria-hidden="true" />
									</a>
								</dd>
							</div>
							<div className="credit-entry__detail">
								<dt>{t("credits.labels.adaptations")}</dt>
								<dd>{entry.adaptations}</dd>
							</div>
						</dl>
					</article>
				))}
			</div>
		</main>
	);
};

export default Credits;
