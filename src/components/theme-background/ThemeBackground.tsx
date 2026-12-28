import React, { useEffect, useRef, useState } from "react";
import type { CssVariables } from "@/types/css";
import { isMotionPaused } from "@/utils/motion";
import "./ThemeBackground.css";

const stars: CssVariables[] = Array.from({ length: 360 }, (_, index) => {
    const radius = 4 + Math.pow((index * 0.618034) % 1, 0.85) * 45;
    const angle = index % 3 === 0
        ? index * 2.39996
        : radius * 0.15 + (index % 2) * Math.PI + Math.sin(index * 7.31) * 0.45;
    const horizontal = 50 + Math.cos(angle) * radius;
    const vertical = 50 + Math.sin(angle) * radius;

    return {
        "--star-x": `${horizontal}%`,
        "--star-y": `${vertical}%`,
        "--star-size": `${index % 17 === 0 ? 6 : index % 4 === 0 ? 4 : 2.5}px`,
        "--star-opacity": 0.4 + (index % 6) / 10,
        "--star-delay": `${(index % 11) * -1.3}s`,
        "--star-duration": `${5 + (index % 5)}s`,
    };
});

export default function ThemeBackground() {
    const [compactScene, setCompactScene] = useState(() => window.matchMedia("(max-width: 800px), (pointer: coarse)").matches);

    useEffect(() => {
        const media = window.matchMedia("(max-width: 800px), (pointer: coarse)");
        const update = () => setCompactScene(media.matches);
        media.addEventListener("change", update);
        update();
        return () => media.removeEventListener("change", update);
    }, []);

    return <AnimatedThemeBackground compact={compactScene} />;
}

function AnimatedThemeBackground({ compact }: { compact: boolean }) {
    const atmosphereRef = useRef<HTMLDivElement>(null);
    const [live, setLive] = useState(false);

    useEffect(() => {
        // Low-core devices (and single-vCPU test hosts) paint the scene fine
        // while still, so let the initial load finish before motion starts.
        if ((navigator.hardwareConcurrency || 4) > 2) {
            setLive(true);
            return undefined;
        }
        let timer: number | undefined;
        const start = () => {
            timer = window.setTimeout(() => setLive(true), 10000);
        };
        if (document.readyState === "complete") start();
        else window.addEventListener("load", start, { once: true });
        return () => {
            window.clearTimeout(timer);
            window.removeEventListener("load", start);
        };
    }, []);
    useEffect(() => {
        const atmosphere = atmosphereRef.current;
        if (!atmosphere) return undefined;
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
        let frame: number | null = null;
        let previousTime: number | null = null;
        let current = 0;
        let target = 0;
        let settleTimer: number | undefined;

        const settleTheme = () => {
            atmosphere.dataset.restingTheme = document.documentElement.dataset.theme || "dark";
        };
        const transitionTheme = () => {
            window.clearTimeout(settleTimer);
            delete atmosphere.dataset.restingTheme;
            if (reducedMotion.matches) settleTheme();
            else settleTimer = window.setTimeout(settleTheme, 1800);
        };
        const themeObserver = new MutationObserver(transitionTheme);
        themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
        settleTheme();

        const paint = () => atmosphere.style.setProperty("--scroll-depth", `${current.toFixed(2)}px`);
        const animate = (time: number) => {
            const elapsed = previousTime === null ? 16 : Math.min(time - previousTime, 64);
            previousTime = time;
            current += (target - current) * (1 - Math.exp(-elapsed / 180));
            if (Math.abs(target - current) < 0.05) {
                current = target;
                frame = null;
                previousTime = null;
            } else {
                frame = window.requestAnimationFrame(animate);
            }
            paint();
        };
        const update = () => {
            if (reducedMotion.matches || document.hidden) {
                window.cancelAnimationFrame(frame ?? 0);
                frame = null;
                previousTime = null;
                if (reducedMotion.matches) {
                    current = 0;
                    paint();
                }
                return;
            }
            if (isMotionPaused()) {
                window.cancelAnimationFrame(frame ?? 0);
                frame = null;
                previousTime = null;
                return;
            }
            target = Math.min(240, Math.log1p(Math.max(0, window.scrollY) / Math.max(1, window.innerHeight)) * 90);
            if (frame === null) frame = window.requestAnimationFrame(animate);
        };

        window.addEventListener("scroll", update, { passive: true });
        window.addEventListener("resize", update);
        window.addEventListener("motionchange", update);
        document.addEventListener("visibilitychange", update);
        reducedMotion.addEventListener("change", update);
        update();
        return () => {
            themeObserver.disconnect();
            window.clearTimeout(settleTimer);
            window.cancelAnimationFrame(frame ?? 0);
            window.removeEventListener("scroll", update);
            window.removeEventListener("resize", update);
            window.removeEventListener("motionchange", update);
            document.removeEventListener("visibilitychange", update);
            reducedMotion.removeEventListener("change", update);
        };
    }, []);

    useEffect(() => {
        const atmosphere = atmosphereRef.current;
        if (!atmosphere) return undefined;
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
        const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
        if (!finePointer.matches || reducedMotion.matches) return undefined;

        let targetX = 0;
        let targetY = 0;
        let currentX = 0;
        let currentY = 0;
        let frame: number | null = null;
        let previousTime: number | null = null;

        const paint = () => {
            atmosphere.style.setProperty("--scene-tilt-x", `${(-currentY * 2.6).toFixed(2)}deg`);
            atmosphere.style.setProperty("--scene-tilt-y", `${(currentX * 3.2).toFixed(2)}deg`);
            atmosphere.style.setProperty("--scene-shift-x", `${(currentX * 24).toFixed(1)}px`);
            atmosphere.style.setProperty("--scene-shift-y", `${(currentY * 18).toFixed(1)}px`);
        };

        const animate = (time: number) => {
            const elapsed = previousTime === null ? 16 : Math.min(time - previousTime, 64);
            previousTime = time;
            currentX += (targetX - currentX) * (1 - Math.exp(-elapsed / 140));
            currentY += (targetY - currentY) * (1 - Math.exp(-elapsed / 140));
            paint();
            if (Math.abs(targetX - currentX) < 0.002 && Math.abs(targetY - currentY) < 0.002) {
                currentX = targetX;
                currentY = targetY;
                paint();
                frame = null;
                previousTime = null;
            } else {
                frame = window.requestAnimationFrame(animate);
            }
        };

        const onPointerMove = (event: PointerEvent) => {
            if (event.pointerType === "touch" || isMotionPaused()) return;
            targetX = (event.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
            targetY = (event.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
            if (frame === null) frame = window.requestAnimationFrame(animate);
        };
        const onPointerLeave = () => {
            targetX = 0;
            targetY = 0;
            if (frame === null) frame = window.requestAnimationFrame(animate);
        };
        const onPreferenceChange = () => {
            if (reducedMotion.matches || !finePointer.matches || isMotionPaused()) {
                window.cancelAnimationFrame(frame ?? 0);
                frame = null;
                previousTime = null;
                currentX = 0;
                currentY = 0;
                paint();
            }
        };

        window.addEventListener("pointermove", onPointerMove, { passive: true });
        document.documentElement.addEventListener("pointerleave", onPointerLeave);
        reducedMotion.addEventListener("change", onPreferenceChange);
        finePointer.addEventListener("change", onPreferenceChange);
        window.addEventListener("motionchange", onPreferenceChange);
        return () => {
            window.cancelAnimationFrame(frame ?? 0);
            window.removeEventListener("pointermove", onPointerMove);
            document.documentElement.removeEventListener("pointerleave", onPointerLeave);
            reducedMotion.removeEventListener("change", onPreferenceChange);
            finePointer.removeEventListener("change", onPreferenceChange);
            window.removeEventListener("motionchange", onPreferenceChange);
        };
    }, []);

    return (
        <div className={live ? "theme-atmosphere theme-atmosphere--live" : "theme-atmosphere"} aria-hidden="true" ref={atmosphereRef}>
            <div className="theme-atmosphere__night" />
            <div
                className="theme-atmosphere__day"
                style={{
                    "--cloud-texture": `url("${import.meta.env.BASE_URL}assets/images/cirrus-clouds.webp")`,
                    "--beach-texture": `url("${import.meta.env.BASE_URL}assets/images/white_background.webp")`,
                } as CssVariables}
            >
                <div className="theme-atmosphere__beach" />
                <div className="theme-atmosphere__sunlight" />
                <div className="theme-atmosphere__sun" />
                <div className="theme-atmosphere__clouds theme-atmosphere__clouds--distant">
                    <span className="theme-atmosphere__cloud" />
                    <span className="theme-atmosphere__cloud" />
                </div>
                <div className="theme-atmosphere__clouds theme-atmosphere__clouds--near">
                    <span className="theme-atmosphere__cloud" />
                </div>
                <div className="theme-atmosphere__horizon" />
            </div>
            <div className="theme-atmosphere__orbit">
                <div className="theme-atmosphere__field">
                    <div className="theme-atmosphere__core" />
                    <div
                        className="theme-atmosphere__galaxy"
                        style={{ backgroundImage: `url("${import.meta.env.BASE_URL}assets/images/galaxy-m101.webp")` }}
                    />
                    {["far", "mid", "near"].map((depth, layer) => (
                        <div className={`theme-atmosphere__stars theme-atmosphere__stars--${depth}`} key={depth}>
                            {stars.map((style, index) => index % 3 === layer && index % 17 === 0 && (!compact || index % 10 < 4) && (
                                <span className="theme-atmosphere__star" style={style} key={index}>
                                    <span className={`is-bright${index % 5 === 0 ? " is-gold" : ""}`} />
                                </span>
                            ))}
                        </div>
                    ))}
                </div>
            </div>
            <div className="theme-atmosphere__meteors">
                <span />
                <span />
            </div>
            <div className="theme-atmosphere__veil" />
        </div>
    );
}