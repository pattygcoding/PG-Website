import React, { useLayoutEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import {
	BrowserRouter as Router,
	useLocation,
} from "react-router-dom";
import withRouter from "../hooks/withRouter";
import { AppRoutes } from "@/routes";
import { Menu } from "@/menu";
import ThemeBackground from "../components/theme-background/ThemeBackground";
import { useLang } from "@/lang/languageContext";
import "./App.css";

function _ScrollToTop(props: { children: React.ReactNode }) {
	const { pathname } = useLocation();
	useLayoutEffect(() => {
		window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
	}, [pathname]);
	return <>{props.children}</>;
}
const ScrollToTop = withRouter(_ScrollToTop);

export default function App() {
	const { t } = useLang();
	return (
		<Router basename={import.meta.env.BASE_URL}>
			<ThemeBackground />
			<a className="visually-hidden-focusable skip-link" href="#main-content">{t("common.skip_to_content")}</a>
			<ScrollToTop>
				<Menu />
				<AppRoutes />
			</ScrollToTop>
		</Router>
	);
}
