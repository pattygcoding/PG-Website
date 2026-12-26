import React from "react";
import { TbAppWindow, TbBrowser, TbApi, TbDatabase, TbCloudUpload, TbRobot, TbAccessible, TbSearch, TbShieldCheck, TbGauge, TbRefresh, TbTestPipe, TbClipboardText, TbCode, TbArrowUpRight } from "react-icons/tb";
import LangAwareLink from "@/components/lang-aware-link/LangAwareLink";
import "./ServicesSection.css";

interface ServiceEntry {
	key?: string;
	title: string;
	text: string;
	link?: string;
}

interface ServicesSectionProps {
	entries: ServiceEntry[];
}

const icons: Record<string, React.ComponentType> = {
	app_development: TbAppWindow,
	frontend: TbBrowser,
	backend: TbApi,
	data: TbDatabase,
	cloud: TbCloudUpload,
	ai: TbRobot,
	accessibility: TbAccessible,
	seo: TbSearch,
	security: TbShieldCheck,
	performance: TbGauge,
	modernization: TbRefresh,
	testing: TbTestPipe,
	consulting: TbClipboardText,
};

const ServicesSection = ({ entries }: ServicesSectionProps) => {
	return (
		<div className="services-grid">
			{entries.map((entry) => {
				const Icon = (entry.key && icons[entry.key]) || TbCode;
				return (
					<article className="service-box" key={entry.title}>
						<div className="service-topline">
							<Icon aria-hidden="true" />
						</div>
						<h3 className="service__title">
							{entry.link ? (
								<LangAwareLink className="service__link" to={entry.link}>
									{entry.title}
									<TbArrowUpRight aria-hidden="true" />
								</LangAwareLink>
							) : entry.title}
						</h3>
						<p className="service_desc">{entry.text}</p>
					</article>
				);
			})}
		</div>
	);
};

export default ServicesSection;
