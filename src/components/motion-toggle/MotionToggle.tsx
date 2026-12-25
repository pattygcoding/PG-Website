import React, { useState } from "react";
import { TbPlayerPause, TbPlayerPlay } from "react-icons/tb";
import { useLang } from "@/lang/languageContext";
import { applyMotionPreference, readMotionPreference, saveMotionPreference } from "@/utils/motion";
import "./MotionToggle.css";

const MotionToggle = () => {
	const { t } = useLang();
	const [paused, setPaused] = useState(readMotionPreference);

	const toggle = () => {
		const next = !paused;
		setPaused(next);
		saveMotionPreference(next);
		applyMotionPreference(next);
	};

	return (
		<button type="button" className="motion-toggle" onClick={toggle}>
			{paused ? <TbPlayerPlay aria-hidden="true" /> : <TbPlayerPause aria-hidden="true" />}
			<span>{paused ? t("motion.play") : t("motion.pause")}</span>
		</button>
	);
};

export default MotionToggle;
