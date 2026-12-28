import React, { useEffect, useRef, useState } from "react";
import type { BufferGeometry, Group, LineSegments, Mesh, PerspectiveCamera, Scene, Sprite, WebGLRenderer } from "three";
import links from "@/assets/links/links.json";
import { resolveProjectImage } from "@/assets/projects/projectImage";
import { ATLAS_CONNECTIONS, ATLAS_FAMILIES, type AtlasProject } from "./atlasModel";
import "./AtlasUniverse.css";

interface AtlasUniverseProps {
	projects: AtlasProject[];
	visibleIds: string[];
	selectedId?: string | null;
	titles: Record<string, string>;
	paused?: boolean;
	onSelect: (id: string) => void;
}

interface EngineState {
	update: (visibleIds: string[], selectedId?: string | null, paused?: boolean) => void;
}

const hashString = (value: string): number => {
	let hash = 2166136261;
	for (let i = 0; i < value.length; i++) {
		hash ^= value.charCodeAt(i);
		hash = Math.imul(hash, 16777619);
	}
	return Math.abs(hash);
};

function webglAvailable(): boolean {
	try {
		if (typeof window === "undefined" || !("WebGLRenderingContext" in window)) return false;
		const canvas = document.createElement("canvas");
		return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
	} catch {
		return false;
	}
}

const projectPosition = (project: AtlasProject): [number, number, number] => {
	const familyIndex = Math.max(0, ATLAS_FAMILIES.findIndex((family) => family.id === project.family));
	const jitter = ((hashString(project.id) % 1000) / 1000 - 0.5) * 0.7;
	return [
		((project.x - 50) / 50) * 5.15,
		-((project.y - 50) / 50) * 2.68,
		((hashString(project.id) % 997) / 997 - 0.5) * 2.2 + (familyIndex - 4) * 0.14 + jitter * 0.3,
	];
};

const portfolioImages = links.portfolio as Record<string, string>;
const iconFor = (project: AtlasProject) => resolveProjectImage(portfolioImages[project.image] || portfolioImages.default);

const AtlasUniverse = ({ projects, visibleIds, selectedId, titles, paused = false, onSelect }: AtlasUniverseProps) => {
	const wrapRef = useRef<HTMLDivElement>(null);
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const labelRefs = useRef<Record<string, HTMLButtonElement | null>>({});
	const engineRef = useRef<EngineState | null>(null);
	const [staticFallback, setStaticFallback] = useState(false);
	const propsRef = useRef({ visibleIds, selectedId, paused, onSelect, titles });
	propsRef.current = { visibleIds, selectedId, paused, onSelect, titles };

	useEffect(() => {
		const wrap = wrapRef.current;
		const canvas = canvasRef.current;
		if (!wrap || !canvas) return;
		if (!webglAvailable()) {
			setStaticFallback(true);
			return;
		}
		let cancelled = false;
		let cleanup: (() => void) | undefined;
		let observer: IntersectionObserver | null = null;

		const start = async () => {
			if (cancelled) return;
			const THREE = await import("three");
			if (cancelled) return;
			if (!canvas.isConnected) return;

			let renderer: WebGLRenderer;
			try {
				renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
			} catch {
				setStaticFallback(true);
				return;
			}
			if (renderer.getContext()?.isContextLost?.()) {
				renderer.dispose();
				setStaticFallback(true);
				return;
			}
			renderer.outputColorSpace = THREE.SRGBColorSpace;
			renderer.setClearColor(0x000000, 0);
			renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.35));

			const scene: Scene = new THREE.Scene();
			const camera: PerspectiveCamera = new THREE.PerspectiveCamera(34, 1, 0.1, 80);
			camera.position.set(0, 0.15, 9.4);
			camera.lookAt(0, 0, 0);
			const group: Group = new THREE.Group();
			group.rotation.set(0.04, 0.1, 0);
			scene.add(group);

			const reducedMotion = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

			// Faint depth stars so the map reads as a volume, not a flat canvas.
			const depthPositions: number[] = [];
			for (let i = 0; i < 130; i++) {
				const h1 = Math.sin((i + 1) * 12.9898) * 43758.5453;
				const h2 = Math.sin((i + 1) * 78.233) * 12543.123;
				const h3 = Math.sin((i + 1) * 39.425) * 9817.231;
				depthPositions.push((h1 - Math.floor(h1) - 0.5) * 12, (h2 - Math.floor(h2) - 0.5) * 6, (h3 - Math.floor(h3) - 0.5) * 7 - 2.5);
			}
			const depthGeometry = new THREE.BufferGeometry();
			depthGeometry.setAttribute("position", new THREE.Float32BufferAttribute(depthPositions, 3));
			scene.add(new THREE.Points(depthGeometry, new THREE.PointsMaterial({ color: 0xbfe0d5, size: 0.024, transparent: true, opacity: 0.5, depthWrite: false })));

			const glowCanvas = document.createElement("canvas");
			glowCanvas.width = glowCanvas.height = 96;
			const glowCtx = glowCanvas.getContext("2d");
			if (!glowCtx) {
				renderer.dispose();
				return;
			}
			const gradient = glowCtx.createRadialGradient(48, 48, 0, 48, 48, 48);
			gradient.addColorStop(0, "rgba(255,255,255,1)");
			gradient.addColorStop(0.16, "rgba(225,255,244,.98)");
			gradient.addColorStop(0.34, "rgba(137,224,194,.72)");
			gradient.addColorStop(0.62, "rgba(80,170,150,.18)");
			gradient.addColorStop(1, "rgba(0,0,0,0)");
			glowCtx.fillStyle = gradient;
			glowCtx.fillRect(0, 0, 96, 96);
			const glowTex = new THREE.CanvasTexture(glowCanvas);
			glowTex.colorSpace = THREE.SRGBColorSpace;

			const ringCanvas = document.createElement("canvas");
			ringCanvas.width = ringCanvas.height = 96;
			const ringCtx = ringCanvas.getContext("2d");
			if (ringCtx) {
				ringCtx.strokeStyle = "rgba(137,224,194,.95)";
				ringCtx.lineWidth = 3;
				ringCtx.beginPath();
				ringCtx.arc(48, 48, 39, 0, Math.PI * 2);
				ringCtx.stroke();
			}
			const ringTex = new THREE.CanvasTexture(ringCanvas);
			ringTex.colorSpace = THREE.SRGBColorSpace;
			const selectionRing = new THREE.Sprite(new THREE.SpriteMaterial({ map: ringTex, transparent: true, opacity: 0.95, depthWrite: false, depthTest: false }));
			selectionRing.scale.setScalar(0.56);
			selectionRing.visible = false;
			scene.add(selectionRing);

			const degree = new Map<string, number>(projects.map((project) => [project.id, 0]));
			ATLAS_CONNECTIONS.forEach(({ source, target }) => {
				degree.set(source, (degree.get(source) ?? 0) + 1);
				degree.set(target, (degree.get(target) ?? 0) + 1);
			});

			const positions = new Map<string, [number, number, number]>(projects.map((project) => [project.id, projectPosition(project)]));
			const nodeObjects = new Map<string, { glow: Sprite; core: Mesh }>();

			projects.forEach((project) => {
				const position = positions.get(project.id)!;
				const isHub = project.id === "portfolio_website";
				const size = 0.26 + Math.min(1.15, (degree.get(project.id) ?? 1) * 0.05) + (isHub ? 0.22 : 0);
				const glow = new THREE.Sprite(new THREE.SpriteMaterial({
					map: glowTex,
					color: isHub ? 0xffffff : 0xc8f5e5,
					transparent: true,
					opacity: isHub ? 1 : 0.86,
					depthWrite: false,
					blending: THREE.AdditiveBlending,
				}));
				glow.position.set(position[0], position[1], position[2]);
				glow.scale.setScalar(size);
				group.add(glow);
				const core = new THREE.Mesh(
					new THREE.SphereGeometry(isHub ? 0.05 : 0.028, 10, 10),
					new THREE.MeshBasicMaterial({ color: isHub ? 0xffffff : 0xdffcf2 }),
				);
				core.position.set(position[0], position[1], position[2]);
				group.add(core);
				nodeObjects.set(project.id, { glow, core });
			});

			const baseLineGeometry = new THREE.BufferGeometry();
			const baseLineMaterial = new THREE.LineBasicMaterial({ color: 0x89e0c2, transparent: true, opacity: 0.2 });
			const baseLines: LineSegments = new THREE.LineSegments(baseLineGeometry, baseLineMaterial);
			group.add(baseLines);
			const highlightGeometry = new THREE.BufferGeometry();
			const highlightMaterial = new THREE.LineBasicMaterial({ color: 0xa5edcf, transparent: true, opacity: 0.85 });
			const highlightLines: LineSegments = new THREE.LineSegments(highlightGeometry, highlightMaterial);
			group.add(highlightLines);

			let visibleSet = new Set(propsRef.current.visibleIds);
			let currentSelected = propsRef.current.selectedId ?? null;
			let isPaused = propsRef.current.paused;
			let dirty = true;
			let cachedWidth = Math.max(1, wrap.clientWidth);
			let cachedHeight = Math.max(1, wrap.clientHeight);
			let cachedInspectorLeft = 0;
			let cachedAvoid: { left: number; top: number; right: number; bottom: number } | null = null;
			const measureLayout = () => {
				const wrapRect = wrap.getBoundingClientRect();
				cachedWidth = Math.max(1, wrapRect.width || wrap.clientWidth);
				cachedHeight = Math.max(1, wrapRect.height || wrap.clientHeight);
				cachedInspectorLeft = 0;
				cachedAvoid = null;
				const inspector = wrap.closest(".atlas-workspace")?.querySelector<HTMLElement>(".atlas-inspector");
				if (inspector && cachedWidth > 800) {
					const rect = inspector.getBoundingClientRect();
					if (rect.width > 0) {
						cachedInspectorLeft = rect.left - wrapRect.left;
						cachedAvoid = { left: rect.left - wrapRect.left - 10, top: rect.top - wrapRect.top - 10, right: rect.right - wrapRect.left + 10, bottom: rect.bottom - wrapRect.top + 30 };
					}
				}
			};

			const setLineGeometry = (target: BufferGeometry, edges: typeof ATLAS_CONNECTIONS) => {
				const coords: number[] = [];
				edges.forEach(({ source, target: destination }) => {
					if (!visibleSet.has(source) || !visibleSet.has(destination)) return;
					const a = positions.get(source);
					const b = positions.get(destination);
					if (a && b) coords.push(...a, ...b);
				});
				target.setAttribute("position", new THREE.Float32BufferAttribute(coords, 3));
				target.computeBoundingSphere();
			};

			const update = (nextVisibleIds: string[], nextSelectedId?: string | null, nextPaused?: boolean) => {
				visibleSet = new Set(nextVisibleIds);
				const selectionChanged = currentSelected !== (nextSelectedId ?? null);
				currentSelected = nextSelectedId ?? null;
				if (selectionChanged) labelMetrics.clear();
				if (nextPaused != null) isPaused = nextPaused;
				nodeObjects.forEach(({ glow, core }, id) => {
					const visible = visibleSet.has(id);
					glow.visible = visible;
					core.visible = visible;
				});
				setLineGeometry(baseLineGeometry, ATLAS_CONNECTIONS);
				setLineGeometry(highlightGeometry, ATLAS_CONNECTIONS.filter(({ source, target }) => source === currentSelected || target === currentSelected));
				selectionRing.visible = Boolean(currentSelected && visibleSet.has(currentSelected));
				dirty = true;
			};
			engineRef.current = { update };
			update(propsRef.current.visibleIds, propsRef.current.selectedId, propsRef.current.paused);

			let panWorld = 0;
			const updateCameraPan = () => {
				let shiftPx = 0;
				if (cachedInspectorLeft > 0) {
					const available = Math.max(240, cachedInspectorLeft - 16);
					shiftPx = (cachedWidth - available) / 2;
				}
				const halfHeight = camera.position.z * Math.tan((camera.fov * Math.PI / 180) / 2);
				const worldWidth = halfHeight * 2 * camera.aspect;
				panWorld = (shiftPx / Math.max(1, cachedWidth)) * worldWidth;
				camera.lookAt(panWorld, 0, 0);
				dirty = true;
			};
			const resize = () => {
				measureLayout();
				renderer.setSize(cachedWidth, cachedHeight, false);
				camera.aspect = cachedWidth / cachedHeight;
				camera.updateProjectionMatrix();
				updateCameraPan();
				dirty = true;
			};
			resize();
			const resizeObserver = typeof ResizeObserver === "function" ? new ResizeObserver(resize) : null;
			resizeObserver?.observe(wrap);
			const inspectorElement = wrap.closest(".atlas-workspace")?.querySelector<HTMLElement>(".atlas-inspector");
			if (inspectorElement) resizeObserver?.observe(inspectorElement);

			const tempVec = new THREE.Vector3();
			const projectToScreen = (id: string): { x: number; y: number } | null => {
				const pos = positions.get(id);
				const label = labelRefs.current[id];
				if (!pos || !label) return null;
				tempVec.set(pos[0], pos[1], pos[2]);
				group.localToWorld(tempVec);
				tempVec.project(camera);
				return { x: (tempVec.x * 0.5 + 0.5) * cachedWidth, y: (-tempVec.y * 0.5 + 0.5) * cachedHeight };
			};
			const screenPositions = new Map<string, { x: number; y: number }>();
			const labelMetrics = new Map<string, { width: number; height: number }>();
			const labelSize = (id: string, selected: boolean, element: HTMLButtonElement) => {
				const key = `${id}:${selected ? 1 : 0}`;
				const existing = labelMetrics.get(key);
				if (existing) return existing;
				const title = propsRef.current.titles?.[id] ?? id;
				const measuredWidth = element.offsetWidth;
				const measuredHeight = element.offsetHeight;
				const metrics = {
					width: measuredWidth || title.length * (selected ? 6.2 : 5.7) + (selected ? 34 : 28),
					height: measuredHeight || (selected ? 23 : 20),
				};
				labelMetrics.set(key, metrics);
				return metrics;
			};
			const updateLabels = () => {
				screenPositions.clear();
				const width = cachedWidth;
				const height = cachedHeight;
				const avoid = cachedAvoid;
				const items: { id: string; x: number; y: number; label: HTMLButtonElement; selected: boolean }[] = [];
				visibleSet.forEach((id) => {
					const screen = projectToScreen(id);
					const label = labelRefs.current[id];
					if (!screen) return;
					screenPositions.set(id, screen);
					if (label) items.push({ id, x: screen.x, y: screen.y, label, selected: id === currentSelected });
				});
				items.sort((a, b) => Number(b.selected) - Number(a.selected) || a.y - b.y);
				const placed: { left: number; top: number; right: number; bottom: number }[] = [];
				const placements = [[0, 10], [0, -6], [0, 26], [-18, 10], [18, 10], [-18, -6], [18, -6], [0, -22], [0, 42], [-32, 10], [32, 10]];
				items.forEach(({ id, x, y, label, selected }) => {
					const size = labelSize(id, selected, label);
					let chosenX = x;
					let chosenTop = y + 10;
					let fitted = false;
					for (const [dx, dy] of placements) {
						const left = Math.max(size.width / 2 + 4, Math.min(width - size.width / 2 - 4, x + dx));
						const top = y + dy;
						const rect = { left: left - size.width / 2, top, right: left + size.width / 2, bottom: top + size.height };
						const hitsInspector = avoid && rect.right > avoid.left && rect.left < avoid.right && rect.bottom > avoid.top && rect.top < avoid.bottom;
						const hitsLabel = placed.some((other) => rect.right > other.left - 8 && rect.left < other.right + 8 && rect.bottom > other.top - 6 && rect.top < other.bottom + 6);
						if (!hitsInspector && !hitsLabel) {
							placed.push(rect);
							chosenX = left;
							chosenTop = top;
							fitted = true;
							break;
						}
					}
					label.style.left = `${chosenX}px`;
					label.style.top = `${chosenTop}px`;
					label.style.visibility = fitted || selected ? "visible" : "hidden";
				});
			};

			let elapsed = 0;
			let lastTime = 0;
			let lastPaint = 0;
			let animationFrame = 0;
			let onScreen = true;
			let destroyed = false;
			let dragging = false;
			let dragged = false;
			let lastPointerX = 0;
			let lastPointerY = 0;
			let dragY = 0;
			let dragX = 0;
			let pointerTargetX = 0;
			let pointerTargetY = 0;
			let pointerX = 0;
			let pointerY = 0;
			let zoom = camera.position.z;
			const frameInterval = 1000 / 24;

			const updateRing = () => {
				if (!currentSelected) return;
				const pos = positions.get(currentSelected);
				if (!pos) return;
				tempVec.set(pos[0], pos[1], pos[2]);
				group.localToWorld(tempVec);
				selectionRing.position.copy(tempVec);
			};

			const render = () => {
				updateRing();
				renderer.render(scene, camera);
				updateLabels();
				dirty = false;
			};

			const animate = (now: number) => {
				if (destroyed) return;
				animationFrame = requestAnimationFrame(animate);
				if (!onScreen || document.hidden) return;
				if (now - lastPaint < frameInterval) return;
				const dt = lastTime ? Math.min(0.1, (now - lastTime) / 1000) : 0;
				lastTime = now;
				lastPaint = now;
				if (!reducedMotion && !isPaused) elapsed += dt;
				pointerX += (pointerTargetX - pointerX) * Math.min(1, dt * 4);
				pointerY += (pointerTargetY - pointerY) * Math.min(1, dt * 4);
				group.rotation.y = 0.1 + dragY + elapsed * 0.035 + (reducedMotion || isPaused ? 0 : pointerY * 0.16);
				group.rotation.x = 0.04 + dragX + (reducedMotion || isPaused ? 0 : pointerX * 0.1);
				if (dirty || !isPaused) render();
			};

			const onPointerDown = (event: PointerEvent) => {
				if ((event.target as Element | null)?.closest("button, a")) return;
				dragging = true;
				dragged = false;
				lastPointerX = event.clientX;
				lastPointerY = event.clientY;
				wrap.setPointerCapture?.(event.pointerId);
				wrap.classList.add("is-dragging");
				event.preventDefault();
			};
			const onPointerMove = (event: PointerEvent) => {
				if (dragging) {
					const dx = event.clientX - lastPointerX;
					const dy = event.clientY - lastPointerY;
					if (Math.abs(dx) + Math.abs(dy) > 1) dragged = true;
					lastPointerX = event.clientX;
					lastPointerY = event.clientY;
					dragY += dx * 0.004;
					dragX = Math.max(-0.35, Math.min(0.35, dragX + dy * 0.002));
					dirty = true;
					return;
				}
				const rect = wrap.getBoundingClientRect();
				pointerTargetY = ((event.clientX - rect.left) / rect.width - 0.5) * 1.2;
				pointerTargetX = ((event.clientY - rect.top) / rect.height - 0.5) * 0.7;
			};
			const endDrag = (event?: PointerEvent) => {
				if (!dragging) return;
				const wasDragged = dragged;
				dragging = false;
				dragged = false;
				if (event) {
					try { wrap.releasePointerCapture?.(event.pointerId); } catch { /* ignore */ }
				}
				wrap.classList.remove("is-dragging");
				if (event && !wasDragged) {
					const rect = wrap.getBoundingClientRect();
					const x = event.clientX - rect.left;
					const y = event.clientY - rect.top;
					let nearest: string | null = null;
					let nearestDistance = 38;
					screenPositions.forEach((point, id) => {
						const distance = Math.hypot(point.x - x, point.y - y);
						if (distance < nearestDistance) {
							nearest = id;
							nearestDistance = distance;
						}
					});
					if (nearest) propsRef.current.onSelect(nearest);
				}
			};
			const onPointerLeave = () => {
				if (dragging) return;
				pointerTargetX = 0;
				pointerTargetY = 0;
			};
			const onWheel = (event: WheelEvent) => {
				event.preventDefault();
				zoom = Math.max(7.2, Math.min(13, zoom + event.deltaY * 0.0025));
				camera.position.z = zoom;
				updateCameraPan();
				dirty = true;
			};
			const onContextLost = (event: Event) => {
				event.preventDefault();
				cancelAnimationFrame(animationFrame);
				setStaticFallback(true);
			};

			wrap.addEventListener("pointerdown", onPointerDown);
			wrap.addEventListener("pointermove", onPointerMove);
			wrap.addEventListener("pointerup", endDrag);
			wrap.addEventListener("pointercancel", endDrag);
			wrap.addEventListener("pointerleave", onPointerLeave);
			wrap.addEventListener("wheel", onWheel, { passive: false });
			canvas.addEventListener("webglcontextlost", onContextLost);

			const visibilityObserver = typeof IntersectionObserver === "function" ? new IntersectionObserver(([entry]) => {
				onScreen = entry.isIntersecting;
				if (onScreen) dirty = true;
			}, { threshold: 0.02 }) : null;
			visibilityObserver?.observe(wrap);

			render();
			document.fonts?.ready?.then(() => {
				if (destroyed) return;
				labelMetrics.clear();
				dirty = true;
			});
			if (!reducedMotion) animationFrame = requestAnimationFrame(animate);

			cleanup = () => {
				destroyed = true;
				cancelAnimationFrame(animationFrame);
				visibilityObserver?.disconnect();
				resizeObserver?.disconnect();
				wrap.removeEventListener("pointerdown", onPointerDown);
				wrap.removeEventListener("pointermove", onPointerMove);
				wrap.removeEventListener("pointerup", endDrag);
				wrap.removeEventListener("pointercancel", endDrag);
				wrap.removeEventListener("pointerleave", onPointerLeave);
				wrap.removeEventListener("wheel", onWheel);
				canvas.removeEventListener("webglcontextlost", onContextLost);
				engineRef.current = null;
				scene.traverse((object) => {
					const mesh = object as Mesh;
					if (mesh.geometry) mesh.geometry.dispose();
					const material = mesh.material;
					if (Array.isArray(material)) material.forEach((entry) => entry.dispose());
					else if (material) material.dispose();
				});
				glowTex.dispose();
				ringTex.dispose();
				renderer.dispose();
			};
		};

		if (typeof IntersectionObserver === "function") {
			observer = new IntersectionObserver((entries) => {
				if (entries.some((entry) => entry.isIntersecting)) {
					observer?.disconnect();
					observer = null;
					void start();
				}
			}, { threshold: 0.05, rootMargin: "220px" });
			observer.observe(wrap);
		} else {
			void start();
		}

		return () => {
			cancelled = true;
			observer?.disconnect();
			cleanup?.();
		};
	}, [projects]);

	useEffect(() => {
		engineRef.current?.update(visibleIds, selectedId, paused);
	}, [visibleIds, selectedId, paused]);

	const visibleProjects = projects.filter((project) => visibleIds.includes(project.id));
	const selectedVisible = Boolean(selectedId && visibleIds.includes(selectedId));

	return (
		<div className={`atlas-universe${staticFallback ? " is-static" : ""}`} ref={wrapRef}>
			<canvas ref={canvasRef} className="atlas-universe-canvas" aria-hidden="true" />
			<div className="atlas-universe-labels">
				{visibleProjects.map((project) => (
					<button
						key={project.id}
						type="button"
						ref={(element) => { labelRefs.current[project.id] = element; }}
						className={`atlas-star-label${project.id === selectedId ? " is-selected" : ""}${project.id === "portfolio_website" ? " is-hub" : ""}`}
						data-project-id={project.id}
						aria-pressed={project.id === selectedId}
						style={staticFallback ? undefined : { left: `${project.x}%`, top: `${project.y}%` }}
						onClick={() => onSelect(project.id)}
					>
						<img className="atlas-star-icon" src={iconFor(project)} alt="" width={15} height={15} loading="lazy" decoding="async" />
						<span>{titles[project.id] || project.id}</span>
					</button>
				))}
				{!selectedVisible && selectedId && <span className="atlas-universe-selection-note" aria-live="polite" />}
			</div>
		</div>
	);
};

export default AtlasUniverse;
