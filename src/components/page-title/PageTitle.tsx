import React from "react";
import "./PageTitle.css";

interface PageTitleProps {
	title: string;
}

const PageTitle = ({ title }: PageTitleProps) => {
	return (
		<div className="page-title">
			<div className="page-title__inner">
				<h1 className="display-4">
					{title}
				</h1>
				<hr className="t_border text-left" />
			</div>
		</div>
	);
};

export default PageTitle;