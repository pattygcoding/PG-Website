import React, { Component, type ErrorInfo, type ReactNode } from "react";
import { allowChunkReload, isChunkLoadError } from "@/utils/chunkRecovery";
import "./RouteErrorBoundary.css";

interface Props {
	children: ReactNode;
}

interface State {
	failed: boolean;
}

class RouteErrorBoundary extends Component<Props, State> {
	state: State = { failed: false };

	static getDerivedStateFromError(): State {
		return { failed: true };
	}

	componentDidCatch(error: Error, info: ErrorInfo): void {
		if (isChunkLoadError(error) && allowChunkReload()) {
			window.location.reload();
			return;
		}
		console.error("Route failed to render", error, info.componentStack);
	}

	render(): ReactNode {
		if (!this.state.failed) {
			return this.props.children;
		}
		const homeHref = import.meta.env.BASE_URL || "/";
		return (
			<main className="route-error" role="alert">
				<h1>This page did not finish loading.</h1>
				<p>Reload the page to try again. If it keeps happening, go back to the home page.</p>
				<div className="route-error__actions">
					<button type="button" onClick={() => window.location.reload()}>Reload page</button>
					<a href={homeHref}>Go to home</a>
				</div>
			</main>
		);
	}
}

export default RouteErrorBoundary;
