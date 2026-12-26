import React, { Suspense, lazy, useEffect, useRef } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { SocialMedia } from "@/components/social-media";
import SiteFooter from "@/components/site-footer";
import links from "@/assets/links/links.json";
import { useLang } from "@/lang/languageContext";

// Lazy-load all page components so heavy deps (react-simple-maps, prismjs,
// large JSON data) are split into separate chunks.
const Home = lazy(() => import("@/pages/home/Home"));
const About = lazy(() => import("@/pages/about/About"));
const Experience = lazy(() => import("@/pages/experience/Experience"));
const Portfolio = lazy(() => import("@/pages/portfolio/Portfolio"));
const Contact = lazy(() => import("@/pages/contact/Contact"));
const ErrorPage = lazy(() => import("@/pages/error/Error"));
const Tiger = lazy(() => import("@/pages/projects/tiger/Tiger"));
const Languages = lazy(() => import("@/pages/projects/languages/Languages"));
const Formatter = lazy(() => import("@/pages/projects/formatter/Formatter"));
const Credits = lazy(() => import("@/pages/credits/Credits"));
const Privacy = lazy(() => import("@/pages/legal/Privacy"));
const Terms = lazy(() => import("@/pages/legal/Terms"));
const Accessibility = lazy(() => import("@/pages/legal/Accessibility"));

// The arcade projects now live on their own subdomain, so their old on-site
// routes redirect there. window.location.replace is used instead of <Navigate>
// because history.pushState cannot cross origins. Kept in sync with the stubs
// built by scripts/generate-redirects.js.
const arcadeRedirects = (Object.keys(links.arcade) as Array<keyof typeof links.arcade>)
	.filter((key) => key !== "home")
	.map((key) => ({ path: `/${key}`, to: links.arcade[key] }));

// Legacy `.html` aliases (built as static OG pages) must land on the matching
// clean route instead of falling through to the wildcard Home fallback.
const htmlAliases = ["about", "experience", "portfolio", "contact", "tiger", "languages", "formatter", "credits", "privacy", "terms", "accessibility"];

function ArcadeRedirect({ to }: { to: string }) {
	const { t } = useLang();
	useEffect(() => {
		window.location.replace(to);
	}, [to]);
	return <p className="visually-hidden">{t("common.redirecting")} <a href={to}>{to}</a></p>;
}

function AppRoutes() {
	const { t } = useLang();
	const { pathname } = useLocation();
	const previousPath = useRef(pathname);
	const contentRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (previousPath.current === pathname) return;
		previousPath.current = pathname;
		const timeout = window.setTimeout(() => contentRef.current?.focus({ preventScroll: true }), 0);
		return () => window.clearTimeout(timeout);
	}, [pathname]);

	return (
		<div className="s_c" id="main-content" tabIndex={-1} ref={contentRef}>
			<Suspense fallback={<div role="status" className="visually-hidden">{t("common.loading_page")}</div>}>
				<Routes>
					<Route path="/" element={<Home />} />
					<Route path="/about" element={<About />} />
					<Route path="/experience" element={<Experience />} />
					<Route path="/services" element={<ArcadeRedirect to="https://www.pattygtechnologies.com/services" />} />
					<Route path="/services/accessibility" element={<ArcadeRedirect to="https://www.pattygtechnologies.com/services/accessibility" />} />
					<Route path="/services.html" element={<ArcadeRedirect to="https://www.pattygtechnologies.com/services" />} />
					<Route path="/services/accessibility.html" element={<ArcadeRedirect to="https://www.pattygtechnologies.com/services/accessibility" />} />
					<Route path="/portfolio" element={<Portfolio />} />
					<Route path="/contact" element={<Contact />} />
					<Route path="/error" element={<ErrorPage />} />
					<Route path="/tiger" element={<Tiger />} />
					<Route path="/languages" element={<Languages />} />
					<Route path="/formatter" element={<Formatter />} />
					<Route path="/credits" element={<Credits />} />
					<Route path="/privacy" element={<Privacy />} />
					<Route path="/terms" element={<Terms />} />
					<Route path="/accessibility" element={<Accessibility />} />
					{arcadeRedirects.map(({ path: routePath, to }) => <Route key={routePath} path={routePath} element={<ArcadeRedirect to={to} />} />)}
					{htmlAliases.map((page) => <Route key={page} path={`/${page}.html`} element={<Navigate to={`/${page}`} replace />} />)}
					<Route path="*" element={<Home />} />
				</Routes>
			</Suspense>
			<SiteFooter />
			<SocialMedia />
		</div>
	);
}

export default AppRoutes;
