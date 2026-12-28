import "./RouteSkeleton.css";

const cards = [0, 1, 2];

const RouteSkeleton = ({ label }: { label: string }) => (
	<div className="route-skeleton" role="status" aria-busy="true" aria-label={label}>
		<div className="route-skeleton__inner" aria-hidden="true">
			<span className="rs-block rs-title" />
			<span className="rs-block rs-line rs-line--wide" />
			<div className="rs-grid">
				{cards.map((card) => (
					<div key={card} className="rs-card">
						<span className="rs-block rs-thumb" />
						<span className="rs-block rs-line" />
						<span className="rs-block rs-line rs-line--short" />
					</div>
				))}
			</div>
		</div>
	</div>
);

export default RouteSkeleton;
