import React from "react";
import { Container } from "react-bootstrap";
import { Tab } from "@/components/tab";
import { useLang } from "@/lang/languageContext";
import "./Error.css";

const Error = () => {
	const { t } = useLang();
	return (
		<>
			<Tab title={t("error.title")} />
			<main className="error-shell" aria-labelledby="error-title">
				<Container>
					<div className="error-shell__content">
						<p className="error-shell__code" aria-hidden="true">ERROR 500</p>
						<h1 id="error-title">{t("error.title")}</h1>
						<p className="error-shell__message">
							{t("error.message")}
						</p>
					</div>
				</Container>
			</main>
		</>
	);
};

export default Error;
