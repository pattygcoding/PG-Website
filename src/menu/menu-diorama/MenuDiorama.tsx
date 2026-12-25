import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { isMotionPaused } from "@/utils/motion";
import "./MenuDiorama.css";

interface MenuDioramaProps {
	page: string;
	label: string;
}

interface DioramaSpinner {
	obj: THREE.Object3D;
	speed?: number;
	pulse?: number;
	baseOpacity?: number;
}

interface DioramaResult {
	initialY: number;
	spinners: DioramaSpinner[];
	focusY?: number;
	scale?: number;
}

type Vec3 = [number, number, number];
interface Rotation {
	x?: number;
	y?: number;
	z?: number;
}
interface MaterialOptions {
	opacity?: number;
	seg?: number;
	edges?: boolean;
	edgeColor?: number;
	edgeOpacity?: number;
	basic?: boolean;
	emissive?: number;
	emissiveIntensity?: number;
	specular?: number;
	shininess?: number;
}

const COLORS = {
	deep: 0x081012,
	navy: 0x0f1c1f,
	slab: 0x16272b,
	slabTop: 0x101c1f,
	slate: 0x1c3034,
	slateHi: 0x24393d,
	steel: 0x8fa39e,
	steelHi: 0xb9cfc9,
	light: 0xe6efec,
	blue: 0x3e8f79,
	cyan: 0x89e0c2,
	amber: 0xd9b36c,
	rust: 0xb08a5f,
	green: 0x5fb393,
};

// Default edge lines stay quiet so only hero volumes carry a bright outline.
const EDGE = 0x6fb8a0;
const EDGE_OPACITY = 0.3;
const HERO_EDGE = 0x8fdcc0;
const SLAB_TOP = 0.29;

function makeMaterial(color: number, options: MaterialOptions = {}): THREE.Material {
	const transparent = options.opacity != null && options.opacity < 1;
	const opacity = options.opacity ?? 1;
	if (options.basic) {
		return new THREE.MeshBasicMaterial({ color, transparent, opacity });
	}
	const emissive = options.emissive != null
		? { emissive: options.emissive, emissiveIntensity: options.emissiveIntensity ?? 1 }
		: {};
	if (options.specular != null || options.shininess != null) {
		return new THREE.MeshPhongMaterial({
			color,
			transparent,
			opacity,
			specular: options.specular ?? 0x6fbfa8,
			shininess: options.shininess ?? 50,
			...emissive,
		});
	}
	return new THREE.MeshLambertMaterial({ color, transparent, opacity, ...emissive });
}

function addEdges(mesh: THREE.Mesh, color = EDGE, opacity = EDGE_OPACITY): void {
	const lines = new THREE.LineSegments(
		new THREE.EdgesGeometry(mesh.geometry, 30),
		new THREE.LineBasicMaterial({ color, transparent: true, opacity }),
	);
	mesh.add(lines);
}

function box(
	parent: THREE.Object3D,
	w: number,
	h: number,
	d: number,
	x: number,
	y: number,
	z: number,
	color: number,
	rotation: Rotation = {},
	options: MaterialOptions = {},
): THREE.Mesh {
	const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), makeMaterial(color, options));
	mesh.position.set(x, y, z);
	mesh.rotation.set(rotation.x ?? 0, rotation.y ?? 0, rotation.z ?? 0);
	parent.add(mesh);
	// Small detail boxes skip edges by default so the blueprint lines keep a hierarchy.
	if (options.edges ?? Math.max(w, h, d) >= 0.22) addEdges(mesh, options.edgeColor, options.edgeOpacity);
	return mesh;
}

function cyl(
	parent: THREE.Object3D,
	rt: number,
	rb: number,
	h: number,
	x: number,
	y: number,
	z: number,
	color: number,
	rotation: Rotation = {},
	options: MaterialOptions = {},
): THREE.Mesh {
	const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, options.seg ?? 24), makeMaterial(color, options));
	mesh.position.set(x, y, z);
	mesh.rotation.set(rotation.x ?? 0, rotation.y ?? 0, rotation.z ?? 0);
	parent.add(mesh);
	// Round forms stay edge-free unless a builder asks for a machined outline.
	if (options.edges) addEdges(mesh, options.edgeColor, options.edgeOpacity);
	return mesh;
}

function cone(
	parent: THREE.Object3D,
	r: number,
	h: number,
	x: number,
	y: number,
	z: number,
	color: number,
	rotation: Rotation = {},
	options: MaterialOptions = {},
): THREE.Mesh {
	const mesh = new THREE.Mesh(new THREE.ConeGeometry(r, h, options.seg ?? 20), makeMaterial(color, options));
	mesh.position.set(x, y, z);
	mesh.rotation.set(rotation.x ?? 0, rotation.y ?? 0, rotation.z ?? 0);
	parent.add(mesh);
	if (options.edges) addEdges(mesh, options.edgeColor, options.edgeOpacity);
	return mesh;
}

function ring(
	parent: THREE.Object3D,
	r: number,
	tube: number,
	x: number,
	y: number,
	z: number,
	color: number,
	rotation: Rotation = {},
	options: MaterialOptions = {},
): THREE.Mesh {
	const mesh = new THREE.Mesh(new THREE.TorusGeometry(r, tube, 8, 48), makeMaterial(color, options));
	mesh.position.set(x, y, z);
	mesh.rotation.set(rotation.x ?? 0, rotation.y ?? 0, rotation.z ?? 0);
	parent.add(mesh);
	return mesh;
}

function segment(parent: THREE.Object3D, a: Vec3, b: Vec3, color = 0x7fd0b4, opacity = 0.45): void {
	const geometry = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...a), new THREE.Vector3(...b)]);
	parent.add(new THREE.Line(geometry, new THREE.LineBasicMaterial({ color, transparent: true, opacity })));
}

function makeShadowTexture(): THREE.CanvasTexture | null {
	if (typeof document === "undefined") return null;
	const canvas = document.createElement("canvas");
	canvas.width = 128;
	canvas.height = 128;
	const ctx = canvas.getContext("2d");
	if (!ctx) return null;
	// Soft radial alpha for contact shadows; no hard-edged scrim plane.
	const gradient = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
	gradient.addColorStop(0, "rgba(0, 0, 0, 0.92)");
	gradient.addColorStop(0.55, "rgba(0, 0, 0, 0.4)");
	gradient.addColorStop(1, "rgba(0, 0, 0, 0)");
	ctx.fillStyle = gradient;
	ctx.fillRect(0, 0, 128, 128);
	const texture = new THREE.CanvasTexture(canvas);
	texture.colorSpace = THREE.SRGBColorSpace;
	return texture;
}

function contactShadow(
	parent: THREE.Object3D,
	shadow: THREE.Texture | null,
	x: number,
	z: number,
	width: number,
	depth: number,
	opacity = 0.42,
): void {
	if (!shadow) return;
	const mesh = new THREE.Mesh(
		new THREE.PlaneGeometry(width, depth),
		new THREE.MeshBasicMaterial({ map: shadow, transparent: true, opacity, depthWrite: false }),
	);
	mesh.rotation.x = -Math.PI / 2;
	mesh.position.set(x, SLAB_TOP + 0.004, z);
	parent.add(mesh);
}

function baseSlab(rig: THREE.Group): void {
	const width = 4.6;
	const depth = 3.25;
	// Thin underglow rim separates the tile from the starfield without a scrim plane.
	box(rig, width + 0.06, 0.04, depth + 0.06, 0, 0.03, 0, COLORS.blue, {}, { basic: true, opacity: 0.42, edges: false });
	box(rig, width, 0.23, depth, 0, 0.125, 0, COLORS.slab, {}, { edgeColor: 0x5c9b86, edgeOpacity: 0.8, edges: true });
	box(rig, width - 0.16, 0.05, depth - 0.16, 0, SLAB_TOP - 0.025, 0, COLORS.slabTop, {}, { edges: false });
}

function buildHome(rig: THREE.Group, shadow: THREE.Texture | null): DioramaResult {
	baseSlab(rig);
	contactShadow(rig, shadow, -0.05, 0.25, 3.7, 2.5, 0.45);

	// Desk: lighter top, thicker legs and a drawer pedestal instead of thin floating sticks.
	box(rig, 2.85, 0.12, 1.3, -0.05, 0.98, 0.2, COLORS.slateHi, {}, { edgeColor: 0x7fc4ae, edgeOpacity: 0.5, edges: true });
	([[-1.3, -0.3], [-1.3, 0.7]] as const).forEach(([dx, z]) =>
		box(rig, 0.15, 0.64, 0.15, dx, 0.6, z, COLORS.slate, {}, { edges: false }),
	);
	box(rig, 0.66, 0.78, 1.0, 0.9, 0.68, 0.15, COLORS.slate, {}, { edgeOpacity: 0.4, edges: true });
	[0.86, 0.58].forEach((y) => {
		box(rig, 0.5, 0.2, 0.03, 0.9, y, 0.67, COLORS.slateHi, {}, { edges: false });
		box(rig, 0.2, 0.03, 0.035, 0.9, y, 0.7, COLORS.steel, {}, { edges: false });
	});

	// Monitor: emissive screen, legible code rows and a faint front glow plane.
	box(rig, 1.42, 0.86, 0.1, -0.15, 1.78, 0.34, COLORS.slateHi, {}, { edgeColor: HERO_EDGE, edgeOpacity: 0.55, edges: true });
	box(rig, 1.24, 0.68, 0.025, -0.15, 1.78, 0.4, 0x0f2a2a, {}, { edges: false, emissive: 0x1f5a4c, emissiveIntensity: 0.9 });
	const codeRows: Array<[number, number, number, number]> = [
		[0.62, -0.39, 2.02, COLORS.cyan],
		[0.38, -0.51, 1.9, COLORS.cyan],
		[0.72, -0.34, 1.78, COLORS.amber],
		[0.46, -0.47, 1.66, COLORS.steelHi],
	];
	codeRows.forEach(([w, x, y, color]) => box(rig, w, 0.035, 0.02, x, y, 0.418, color, {}, { basic: true, opacity: 0.9, edges: false }));
	const screenGlow = new THREE.Mesh(
		new THREE.PlaneGeometry(1.22, 0.64),
		new THREE.MeshBasicMaterial({ color: 0x89e0c2, transparent: true, opacity: 0.05, depthWrite: false }),
	);
	screenGlow.position.set(-0.15, 1.78, 0.43);
	rig.add(screenGlow);
	box(rig, 0.16, 0.34, 0.14, -0.15, 1.21, 0.3, COLORS.slate, {}, { edges: false });
	box(rig, 0.56, 0.06, 0.34, -0.15, 1.07, 0.36, COLORS.slate, {}, { edgeOpacity: 0.4, edges: true });

	// Keyboard, mouse and amber mug.
	box(rig, 1.0, 0.05, 0.32, -0.3, 1.065, 0.74, COLORS.steelHi, {}, { edgeOpacity: 0.35, edges: true });
	[0.68, 0.78].forEach((z) => box(rig, 0.86, 0.015, 0.055, -0.3, 1.095, z, COLORS.deep, {}, { edges: false }));
	box(rig, 0.14, 0.04, 0.22, 0.68, 1.06, 0.78, COLORS.slateHi, {}, { edges: false });
	cyl(rig, 0.11, 0.1, 0.24, 0.32, 1.16, 0.56, COLORS.amber, {}, { seg: 20, specular: 0x9fe3c7, shininess: 30 });
	ring(rig, 0.075, 0.02, 0.44, 1.16, 0.56, COLORS.amber, { y: Math.PI / 2 }, { specular: 0x9fe3c7, shininess: 30 });

	// Amber desk lamp with arm and emissive bulb (replaces the stray cylinder).
	cyl(rig, 0.13, 0.15, 0.05, 1.08, 1.065, 0.35, COLORS.slate, {}, { seg: 20 });
	cyl(rig, 0.028, 0.028, 0.52, 1.08, 1.32, 0.35, COLORS.steel, {}, { seg: 10, specular: 0x9fe3c7, shininess: 50 });
	cyl(rig, 0.026, 0.026, 0.38, 0.96, 1.66, 0.38, COLORS.steel, { z: 0.9 }, { seg: 10, specular: 0x9fe3c7, shininess: 50 });
	cone(rig, 0.17, 0.24, 0.82, 1.7, 0.4, COLORS.amber, { z: 0.75 }, { seg: 18, emissive: 0x6a4c1f, emissiveIntensity: 0.6 });
	const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), makeMaterial(0xffe0a8, { basic: true }));
	bulb.position.set(0.75, 1.62, 0.42);
	rig.add(bulb);

	// Shelf with book spines.
	box(rig, 0.56, 1.46, 0.68, 1.66, 1.02, -0.52, COLORS.slate, {}, { edgeOpacity: 0.55, edges: true });
	box(rig, 0.62, 0.05, 0.74, 1.66, 1.77, -0.52, COLORS.steel, {}, { edges: false });
	([[1.55, COLORS.amber], [1.32, COLORS.cyan], [1.09, COLORS.steel], [0.86, COLORS.slateHi]] as const).forEach(([y, color]) =>
		box(rig, 0.36, 0.09, 0.03, 1.66, y, -0.165, color, {}, { edges: false }),
	);

	// Plant: a readable pot plus a three-cone cluster in the front-left negative space.
	cyl(rig, 0.16, 0.12, 0.26, -1.82, 0.42, 0.42, COLORS.rust, {}, { seg: 20, specular: 0x9fe3c7, shininess: 20 });
	cone(rig, 0.2, 0.5, -1.82, 0.8, 0.42, COLORS.green, {}, { seg: 16 });
	cone(rig, 0.14, 0.4, -1.94, 0.72, 0.38, COLORS.green, { z: 0.25 }, { seg: 14 });
	cone(rig, 0.14, 0.4, -1.68, 0.7, 0.5, COLORS.green, { z: -0.3 }, { seg: 14 });

	// Constellation: three nodes wired to one anchor above the monitor.
	const anchor: Vec3 = [-0.15, 2.32, 0.38];
	const nodes: Array<{ p: Vec3; color: number }> = [
		{ p: [-1.45, 2.66, -0.35], color: COLORS.cyan },
		{ p: [0.35, 2.98, -0.75], color: COLORS.blue },
		{ p: [1.35, 2.56, -0.02], color: COLORS.amber },
	];
	nodes.forEach(({ p, color }, i) => {
		box(rig, 0.22, 0.22, 0.22, p[0], p[1], p[2], color, { y: 0.4 * i }, { edgeColor: 0xd7ecff, edgeOpacity: 0.7 });
		segment(rig, anchor, p, 0x7fd0b4, 0.45);
	});
	ring(rig, 1.95, 0.014, 0, 2.72, 0, 0x7fd0b4, { x: Math.PI / 2 }, { opacity: 0.16 });
	return { initialY: -0.22, spinners: [], focusY: 1.02, scale: 1.0 };
}

function buildPortfolio(rig: THREE.Group, shadow: THREE.Texture | null): DioramaResult {
	baseSlab(rig);
	contactShadow(rig, shadow, 0, 0, 4.1, 3.1, 0.4);

	cyl(rig, 1.48, 1.56, 0.14, 0, 0.36, 0, COLORS.slate, {}, { seg: 40 });
	ring(rig, 1.5, 0.018, 0, 0.43, 0, 0x7fd0b4, { x: Math.PI / 2 }, { opacity: 0.7 });
	cyl(rig, 0.4, 0.44, 0.1, 0, 0.48, 0, COLORS.slateHi, {}, { seg: 28 });
	cyl(rig, 0.22, 0.29, 1.9, 0, 1.28, 0, COLORS.slateHi, {}, { seg: 28, shininess: 30 });
	ring(rig, 0.235, 0.026, 0, 1.1, 0, 0x89e0c2, { x: Math.PI / 2 }, { opacity: 0.9, basic: true });
	ring(rig, 0.23, 0.026, 0, 1.55, 0, 0x89e0c2, { x: Math.PI / 2 }, { opacity: 0.65, basic: true });
	cyl(rig, 0.3, 0.26, 0.08, 0, 2.27, 0, COLORS.slate, {}, { seg: 28, edges: true, edgeColor: 0x8fdcc0, edgeOpacity: 0.55 });
	ring(rig, 0.34, 0.03, 0, 2.36, 0, 0x89e0c2, { x: Math.PI / 2 }, { opacity: 0.85, basic: true });

	// Three cards face the viewer at rest; a fourth sits behind the core.
	const camAz = Math.atan2(8.6, 8.2);
	const initialY = -0.45;
	const cardAzimuths = [-1.0, 0, 1.0, Math.PI];
	const cardColors = [COLORS.cyan, COLORS.amber, COLORS.steel, COLORS.blue];
	const cardBars = [0.62, 0.5, 0.56, 0.46];
	cardAzimuths.forEach((offset, i) => {
		const a = camAz - initialY + offset;
		const group = new THREE.Group();
		group.position.set(Math.cos(a) * 0.98, 0, Math.sin(a) * 0.98);
		group.rotation.y = -a + Math.PI / 2;
		box(group, 0.94, 1.32, 0.09, 0, 1.08, 0, COLORS.slateHi, {}, { edgeColor: HERO_EDGE, edgeOpacity: 0.55, edges: true });
		box(group, 0.8, 1.06, 0.025, 0, 1.08, 0.052, 0x10272a, {}, { edges: false, emissive: 0x0f2a26, emissiveIntensity: 0.6 });
		box(group, 0.72, 0.15, 0.03, 0, 1.54, 0.066, cardColors[i], {}, { basic: true, opacity: 0.92, edges: false });
		const rows: Array<[number, number, number]> = [
			[cardBars[i], 1.28, 0.8],
			[0.44, 1.14, 0.5],
			[cardBars[i] - 0.12, 1.0, 0.65],
			[0.36, 0.86, 0.4],
		];
		rows.forEach(([w, y, opacity]) => box(group, w, 0.045, 0.025, -0.36 + w / 2, y, 0.07, COLORS.cyan, {}, { basic: true, opacity, edges: false }));
		box(group, 0.2, 0.16, 0.025, -0.26, 0.7, 0.068, COLORS.steel, {}, { edges: false });
		rig.add(group);
	});

	// Orbit cubes sit exactly on the r 1.78 orbit ring.
	const orbitY = 2.55;
	[COLORS.cyan, COLORS.amber, COLORS.cyan].forEach((color, i) => {
		const a = (i / 3) * Math.PI * 2 + 0.6;
		box(rig, 0.2, 0.2, 0.2, Math.cos(a) * 1.78, orbitY, Math.sin(a) * 1.78, color, { y: i * 0.6 }, { edgeColor: 0xd7ecff, edgeOpacity: 0.65 });
	});
	ring(rig, 1.78, 0.016, 0, orbitY, 0, 0x7fd0b4, { x: Math.PI / 2 }, { opacity: 0.45 });
	return { initialY, spinners: [], focusY: 1.0, scale: 1.06 };
}

function buildServices(rig: THREE.Group, shadow: THREE.Texture | null): DioramaResult {
	baseSlab(rig);
	contactShadow(rig, shadow, -0.15, 0.05, 3.9, 2.9, 0.4);

	const baseY = 0.28;
	type Feature = "bars" | "mast" | "vents" | "drawers" | "screen";
	const modules: Array<{ x: number; z: number; s: number; h: number; color: number; accent: number; feature: Feature }> = [
		{ x: -1.42, z: -0.66, s: 0.86, h: 0.74, color: COLORS.slate, accent: COLORS.cyan, feature: "bars" },
		{ x: -0.46, z: -0.7, s: 0.74, h: 0.98, color: COLORS.slateHi, accent: COLORS.steel, feature: "mast" },
		{ x: 0.46, z: -0.64, s: 0.9, h: 0.68, color: COLORS.slate, accent: COLORS.blue, feature: "vents" },
		{ x: -1.42, z: 0.5, s: 0.84, h: 0.56, color: COLORS.slateHi, accent: COLORS.amber, feature: "drawers" },
		{ x: -0.46, z: 0.52, s: 0.72, h: 0.86, color: COLORS.slate, accent: COLORS.cyan, feature: "screen" },
	];
	modules.forEach((m) => {
		const top = baseY + m.h;
		const front = m.z + m.s / 2 + 0.012;
		box(rig, m.s, m.h, m.s, m.x, baseY + m.h / 2, m.z, m.color, {}, { edgeColor: 0x5c9b86, edgeOpacity: 0.42, edges: true });
		// Flush lip with a recessed accent cap instead of a floating sticky note.
		box(rig, m.s - 0.05, 0.05, m.s - 0.05, m.x, top + 0.025, m.z, COLORS.slateHi, {}, { edges: false });
		box(rig, m.s - 0.32, 0.035, m.s - 0.32, m.x, top + 0.067, m.z, m.accent, {}, { edges: false });
		if (m.feature === "bars") {
			[0.16, 0.25, 0.34].forEach((drop, k) =>
				box(rig, m.s * (0.58 - k * 0.1), 0.035, 0.025, m.x - 0.06, top - drop, front, COLORS.cyan, {}, { basic: true, opacity: 0.75, edges: false }),
			);
		} else if (m.feature === "mast") {
			cyl(rig, 0.025, 0.025, 0.5, m.x, top + 0.34, m.z, COLORS.steel, {}, { seg: 10, specular: 0x9fe3c7, shininess: 50 });
			box(rig, 0.1, 0.1, 0.1, m.x, top + 0.62, m.z, COLORS.amber, { y: 0.5 }, { edges: false, basic: true });
		} else if (m.feature === "vents") {
			[0.15, 0.23, 0.31].forEach((drop) => box(rig, m.s * 0.56, 0.035, 0.02, m.x, top - drop, front, COLORS.deep, {}, { edges: false }));
		} else if (m.feature === "drawers") {
			[0.14, 0.3].forEach((drop) => {
				box(rig, m.s * 0.62, 0.025, 0.02, m.x, top - drop, front, COLORS.steel, {}, { edges: false });
			});
		} else {
			box(rig, 0.46, 0.3, 0.025, m.x, top - 0.25, front, 0x14332f, {}, { edges: false, emissive: 0x2f7a64, emissiveIntensity: 0.9 });
			box(rig, 0.3, 0.03, 0.02, m.x - 0.04, top - 0.2, front + 0.018, COLORS.cyan, {}, { basic: true, opacity: 0.85, edges: false });
			box(rig, 0.2, 0.03, 0.02, m.x - 0.09, top - 0.29, front + 0.018, COLORS.cyan, {}, { basic: true, opacity: 0.55, edges: false });
		}
	});

	// Pedestal and steel gear sit in their own lane at the front-right.
	const px = 1.22;
	const pz = 0.12;
	cyl(rig, 0.38, 0.38, 0.06, px, baseY + 0.03, pz, COLORS.slate, {}, { seg: 28 });
	cyl(rig, 0.34, 0.42, 1.0, px, baseY + 0.5, pz, COLORS.slateHi, {}, { seg: 28, shininess: 30 });
	box(rig, 0.16, 0.36, 0.34, px, baseY + 1.18, pz, COLORS.slate, {}, { edgeOpacity: 0.4, edges: true });
	ring(rig, 0.52, 0.014, px, 1.05, pz, 0x7fd0b4, { x: Math.PI / 2 }, { opacity: 0.38 });

	const gear = new THREE.Group();
	gear.position.set(px, 1.98, pz);
	// Face the gear toward the fixed camera after the rig's initial rotation.
	gear.rotation.y = 0.9;
	const gearMaterial = makeMaterial(COLORS.steel, { specular: 0x9fe3c7, shininess: 70 });
	const core = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.13, 24), gearMaterial);
	core.rotation.x = Math.PI / 2;
	gear.add(core);
	addEdges(core, HERO_EDGE, 0.5);
	const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.15, 20), makeMaterial(COLORS.slate));
	hub.rotation.x = Math.PI / 2;
	gear.add(hub);
	for (let i = 0; i < 10; i++) {
		const a = (i / 10) * Math.PI * 2;
		const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.13, 0.11), gearMaterial);
		tooth.position.set(Math.cos(a) * 0.34, Math.sin(a) * 0.34, 0);
		tooth.rotation.z = a;
		gear.add(tooth);
		addEdges(tooth, HERO_EDGE, 0.35);
	}
	rig.add(gear);
	return { initialY: -0.42, spinners: [{ obj: gear, speed: 0.55 }], focusY: 0.92, scale: 1.08 };
}

function buildAbout(rig: THREE.Group, shadow: THREE.Texture | null): DioramaResult {
	baseSlab(rig);
	contactShadow(rig, shadow, -0.2, 0.05, 3.5, 2.4, 0.38);

	// Tilted drafting table; sheet, strokes and pencil share the table's local frame.
	const table = new THREE.Group();
	table.position.set(-0.35, 1.16, 0.05);
	table.rotation.x = -0.2;
	box(table, 2.5, 0.1, 1.45, 0, 0, 0, COLORS.slateHi, {}, { edgeColor: 0x7fc4ae, edgeOpacity: 0.5, edges: true });
	const sheet = new THREE.Group();
	sheet.position.set(0, 0.0625, 0.02);
	box(sheet, 1.5, 0.025, 0.98, 0, 0, 0, 0xd2dfdb, {}, { edges: false });
	const strokes: Array<[number, number, number, number]> = [
		[0.62, -0.28, 0x1c3034, 1],
		[0.4, -0.12, 0x1c3034, 1],
		[0.72, 0.04, 0x1c3034, 1],
		[0.34, 0.2, COLORS.amber, 1],
	];
	strokes.forEach(([w, z, color]) => box(sheet, w, 0.022, 0.03, -0.56 + w / 2, 0.02, z, color, {}, { edges: false }));
	const pencil = new THREE.Group();
	pencil.position.set(0.38, 0.06, 0.08);
	pencil.rotation.y = 0.55;
	cyl(pencil, 0.028, 0.028, 0.6, 0, 0, 0, COLORS.amber, { z: Math.PI / 2 }, { seg: 12, specular: 0x9fe3c7, shininess: 40 });
	cone(pencil, 0.028, 0.09, 0.345, 0, 0, COLORS.deep, { z: -Math.PI / 2 }, { seg: 12 });
	sheet.add(pencil);
	table.add(sheet);
	([[-1.35, -0.45], [0.65, -0.45], [-1.35, 0.55], [0.65, 0.55]] as const).forEach(([x, z]) =>
		box(rig, 0.14, 0.86, 0.14, x, 0.69, z, COLORS.slate, {}, { edges: false }),
	);
	rig.add(table);

	// The "me" cue: a stylized bust on a plinth in the front-left negative space.
	box(rig, 0.62, 0.3, 0.5, -1.7, 0.43, 0.92, COLORS.slate, {}, { edgeColor: 0x6fb8a0, edgeOpacity: 0.5, edges: true });
	cyl(rig, 0.16, 0.3, 0.44, -1.7, 0.8, 0.92, COLORS.steel, {}, { seg: 20, specular: 0x9fe3c7, shininess: 25 });
	cyl(rig, 0.07, 0.09, 0.12, -1.7, 1.06, 0.92, COLORS.steel, {}, { seg: 14 });
	const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 20, 16), makeMaterial(COLORS.steelHi, { specular: 0x9fe3c7, shininess: 35 }));
	head.position.set(-1.7, 1.24, 0.92);
	rig.add(head);

	// Lamp: steel arm, amber emissive shade and a warm point light on the paper.
	cyl(rig, 0.14, 0.16, 0.05, 0.47, 1.16, -0.25, COLORS.slate, {}, { seg: 20 });
	cyl(rig, 0.035, 0.035, 0.72, 0.47, 1.53, -0.25, COLORS.steel, {}, { seg: 10, specular: 0x9fe3c7, shininess: 55 });
	cyl(rig, 0.03, 0.03, 0.38, 0.31, 1.9, -0.1, COLORS.steel, { x: 0.9, z: 0.9 }, { seg: 10, specular: 0x9fe3c7, shininess: 55 });
	cone(rig, 0.2, 0.24, 0.2, 1.98, 0.02, COLORS.amber, { z: 0.75 }, { seg: 18, emissive: 0x6a4c1f, emissiveIntensity: 0.7 });
	const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 12), makeMaterial(0xffe3ad, { basic: true }));
	bulb.position.set(0.12, 1.9, 0.08);
	rig.add(bulb);
	const lampLight = new THREE.PointLight(0xffd9a0, 2.2, 2.8, 2);
	lampLight.position.set(0.12, 1.9, 0.08);
	rig.add(lampLight);

	// Plant beside the bust.
	cyl(rig, 0.15, 0.12, 0.24, -1.02, 0.41, 1.18, COLORS.rust, {}, { seg: 18, specular: 0x9fe3c7, shininess: 20 });
	cone(rig, 0.18, 0.44, -1.02, 0.74, 1.18, COLORS.green, {}, { seg: 14 });
	cone(rig, 0.12, 0.34, -1.14, 0.68, 1.12, COLORS.green, { z: 0.25 }, { seg: 12 });
	cone(rig, 0.12, 0.34, -0.9, 0.66, 1.24, COLORS.green, { z: -0.3 }, { seg: 12 });

	// Upright books on the right edge of the slab, fanned so all three spines face the viewer.
	const bookRow = new THREE.Group();
	bookRow.position.set(1.36, 0.29, 0.46);
	bookRow.rotation.y = 0.65;
	([[-0.19, 0.6, 0.42, COLORS.blue], [0, 0.72, 0.46, COLORS.steel], [0.19, 0.52, 0.4, COLORS.amber]] as const).forEach(([dx, h, d, color]) =>
		box(bookRow, 0.13, h, d, dx, h / 2, 0, color, {}, { edges: true, edgeColor: 0x6fb8a0, edgeOpacity: 0.35 }),
	);
	// A slim page block on the tallest book sells the "book" read.
	box(bookRow, 0.15, 0.05, 0.4, 0, 0.745, 0, 0xd2dfdb, {}, { edges: false });
	rig.add(bookRow);
	// Stool with a thicker seat and a weighted base.
	cyl(rig, 0.3, 0.3, 0.1, 1.42, 0.74, 1.1, COLORS.slateHi, {}, { seg: 24, edges: true, edgeOpacity: 0.3 });
	cyl(rig, 0.07, 0.08, 0.42, 1.42, 0.49, 1.1, COLORS.slate, {}, { seg: 14 });
	cyl(rig, 0.22, 0.24, 0.05, 1.42, 0.315, 1.1, COLORS.slate, {}, { seg: 20 });

	// Thought cluster above the bust replaces the stray floating cube.
	const anchor: Vec3 = [-1.7, 1.45, 0.92];
	const thoughts: Array<{ p: Vec3; color: number }> = [
		{ p: [-1.4, 1.86, 0.84], color: COLORS.cyan },
		{ p: [-1.14, 2.04, 0.72], color: COLORS.amber },
		{ p: [-1.6, 2.1, 0.64], color: COLORS.blue },
	];
	thoughts.forEach(({ p, color }, i) => {
		box(rig, 0.15, 0.15, 0.15, p[0], p[1], p[2], color, { y: 0.5 * i }, { edgeColor: 0xd7ecff, edgeOpacity: 0.6 });
		segment(rig, anchor, p, 0x7fd0b4, 0.4);
	});
	return { initialY: -0.5, spinners: [], focusY: 0.95, scale: 1.02 };
}

function buildExperience(rig: THREE.Group, shadow: THREE.Texture | null): DioramaResult {
	baseSlab(rig);
	contactShadow(rig, shadow, 0.05, 0, 4.0, 2.7, 0.4);
	// Tallest steps sit at the back-left so every front face and marker stays readable.
	const baseY = 0.28;
	const steps = [
		{ x: -1.42, h: 1.86, color: COLORS.slateHi, accent: COLORS.amber },
		{ x: -0.67, h: 1.54, color: COLORS.slate, accent: COLORS.cyan },
		{ x: 0.08, h: 1.22, color: COLORS.slateHi, accent: COLORS.cyan },
		{ x: 0.83, h: 0.9, color: COLORS.slate, accent: COLORS.cyan },
		{ x: 1.58, h: 0.58, color: COLORS.slateHi, accent: COLORS.blue },
	];
	steps.forEach((s) => {
		const topY = baseY + s.h;
		box(rig, 0.76, s.h, 1.5, s.x, baseY + s.h / 2, 0, s.color, {}, { edgeColor: 0x5c9b86, edgeOpacity: 0.45, edges: true });
		// Lit tread cap and a steel nosing on every stair.
		box(rig, 0.76, 0.05, 1.5, s.x, topY + 0.025, 0, 0x35505a, {}, { edges: false });
		box(rig, 0.78, 0.035, 0.06, s.x, topY + 0.03, 0.76, COLORS.steel, {}, { edges: false });
		// Front seam grooves make the step fronts legible.
		[1, 2].forEach((k) => box(rig, 0.74, 0.022, 0.02, s.x, baseY + (s.h * k) / 3, 0.755, 0x3f665d, {}, { edges: false }));
	});

	// Timeline runs through markers on the front top faces of the steps.
	const markerPoints: THREE.Vector3[] = [];
	steps.forEach((s, i) => {
		const topY = baseY + s.h + 0.05;
		cyl(rig, 0.035, 0.035, 0.26, s.x, topY + 0.13, 0.4, COLORS.steel, {}, { seg: 10, specular: 0x9fe3c7, shininess: 50 });
		box(rig, 0.2, 0.2, 0.2, s.x, topY + 0.36, 0.4, s.accent, { y: 0.45 * i }, { edgeColor: 0xd7ecff, edgeOpacity: 0.65 });
		markerPoints.push(new THREE.Vector3(s.x, topY + 0.36, 0.4));
	});
	const curve = new THREE.CatmullRomCurve3(markerPoints);
	const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.02, 6, false), makeMaterial(0x89e0c2, { basic: true, opacity: 0.85 }));
	rig.add(tube);

	// Nameplate mounted on the front face of the tallest step.
	box(rig, 0.52, 0.26, 0.04, -1.42, 0.86, 0.765, COLORS.steel, {}, { edges: true, edgeColor: 0x6fb8a0, edgeOpacity: 0.4 });
	box(rig, 0.36, 0.03, 0.016, -1.45, 0.9, 0.792, COLORS.slate, {}, { edges: false });
	box(rig, 0.26, 0.03, 0.016, -1.49, 0.83, 0.792, COLORS.slate, {}, { edges: false });
	return { initialY: -0.58, spinners: [], focusY: 1.05, scale: 1.04 };
}

function buildContact(rig: THREE.Group, shadow: THREE.Texture | null): DioramaResult {
	baseSlab(rig);
	contactShadow(rig, shadow, -0.15, 0.05, 3.9, 2.8, 0.42);

	// Stepped base and a two-tone mast (slate foot, steel upper) with collars.
	cyl(rig, 0.44, 0.56, 0.3, 0.15, 0.43, -0.12, COLORS.slate, {}, { seg: 28 });
	cyl(rig, 0.34, 0.4, 0.12, 0.15, 0.63, -0.12, COLORS.slateHi, {}, { seg: 28, shininess: 30 });
	cyl(rig, 0.18, 0.26, 0.86, 0.15, 1.12, -0.12, COLORS.slate, {}, { seg: 20 });
	cyl(rig, 0.1, 0.17, 0.94, 0.15, 2.02, -0.12, COLORS.steel, {}, { seg: 20, specular: 0x9fe3c7, shininess: 55 });
	ring(rig, 0.2, 0.03, 0.15, 1.57, -0.12, COLORS.steelHi, { x: Math.PI / 2 }, { opacity: 0.95, specular: 0x9fe3c7, shininess: 50 });
	ring(rig, 0.27, 0.035, 0.15, 0.67, -0.12, COLORS.steel, { x: Math.PI / 2 }, { opacity: 0.95 });
	cyl(rig, 0.13, 0.13, 0.07, 0.15, 2.32, -0.12, COLORS.amber, {}, { seg: 20, basic: true });
	const tip = new THREE.Mesh(
		new THREE.SphereGeometry(0.14, 18, 16),
		makeMaterial(0x89e0c2, { emissive: 0x2f6b58, emissiveIntensity: 0.8, specular: 0x9fe3c7, shininess: 40 }),
	);
	tip.position.set(0.15, 2.58, -0.12);
	rig.add(tip);

	// Signal rings spread upward and fade; the pulse also animates opacity.
	const spinners: DioramaSpinner[] = [];
	const pulseRadii = [0.5, 0.86, 1.22];
	const pulseYs = [2.4, 2.62, 2.84];
	const pulseOpacities = [0.78, 0.48, 0.26];
	pulseRadii.forEach((r, i) => {
		const pulse = ring(rig, r, 0.018, 0.15, pulseYs[i], -0.12, 0x89e0c2, { x: Math.PI / 2 }, { opacity: pulseOpacities[i], basic: true });
		spinners.push({ obj: pulse, pulse: i, baseOpacity: pulseOpacities[i] });
	});

	// Dish on a bracket, rimmed and aimed up toward the viewer.
	box(rig, 0.42, 0.06, 0.07, 0.42, 2.0, -0.08, COLORS.steel, {}, { edges: false });
	const dish = new THREE.Group();
	dish.position.set(0.66, 2.04, 0.04);
	dish.rotation.set(-0.65, 0.35, 0);
	const dishMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.08, 0.24, 24, 1, true), makeMaterial(COLORS.steelHi, { specular: 0x9fe3c7, shininess: 55 }));
	dishMesh.rotation.x = Math.PI / 2;
	dish.add(dishMesh);
	addEdges(dishMesh, HERO_EDGE, 0.35);
	const rim = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.018, 8, 36), makeMaterial(COLORS.steel, { specular: 0x9fe3c7, shininess: 60 }));
	rim.position.z = 0.12;
	dish.add(rim);
	const feed = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.32, 10), makeMaterial(COLORS.slateHi));
	feed.rotation.x = Math.PI / 2;
	feed.position.z = 0.2;
	dish.add(feed);
	const feedTip = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 12), makeMaterial(COLORS.amber, { basic: true }));
	feedTip.position.z = 0.37;
	dish.add(feedTip);
	rig.add(dish);

	// Angled console: bezel, emissive screen, text bars and keys.
	const consoleGroup = new THREE.Group();
	consoleGroup.position.set(-0.62, 0.28, 0.52);
	consoleGroup.rotation.y = 0.2;
	box(consoleGroup, 1.2, 0.36, 0.76, 0, 0.18, 0, COLORS.slateHi, {}, { edgeColor: 0x7fc4ae, edgeOpacity: 0.5, edges: true });
	box(consoleGroup, 0.92, 0.05, 0.52, 0, 0.385, 0, COLORS.navy, {}, { edges: false });
	box(consoleGroup, 0.82, 0.025, 0.42, 0, 0.42, 0, 0x1c4440, {}, { edges: false, emissive: 0x2f7a64, emissiveIntensity: 0.9 });
	([[0.56, 0.09, 0.75], [0.64, 0, 0.9], [0.38, -0.09, 0.55]] as Array<[number, number, number]>).forEach(([w, z, opacity]) =>
		box(consoleGroup, w, 0.02, 0.035, -0.32 + w / 2, 0.436, z, COLORS.cyan, {}, { basic: true, opacity, edges: false }),
	);
	box(consoleGroup, 0.2, 0.035, 0.12, -0.24, 0.39, 0.3, COLORS.amber, {}, { edges: false });
	box(consoleGroup, 0.2, 0.035, 0.12, 0.02, 0.39, 0.3, COLORS.steel, {}, { edges: false });
	box(consoleGroup, 0.05, 0.03, 0.05, 0.48, 0.39, 0.3, COLORS.amber, {}, { basic: true, edges: false });
	rig.add(consoleGroup);

	// Envelope with a folded flap and seam, tilted above the console.
	const envelope = new THREE.Group();
	envelope.position.set(-0.86, 1.48, 0.72);
	envelope.rotation.set(0, 0.35, 0.5);
	box(envelope, 0.52, 0.36, 0.05, 0, 0, 0, COLORS.light, {}, { edges: true, edgeColor: HERO_EDGE, edgeOpacity: 0.5 });
	box(envelope, 0.3, 0.028, 0.014, -0.125, 0.105, 0.034, COLORS.slate, { z: -0.57 }, { edges: false });
	box(envelope, 0.3, 0.028, 0.014, 0.125, 0.105, 0.034, COLORS.slate, { z: 0.57 }, { edges: false });
	box(envelope, 0.36, 0.02, 0.014, 0, -0.14, 0.034, COLORS.steel, {}, { edges: false });
	rig.add(envelope);
	return { initialY: -0.5, spinners, focusY: 1.02, scale: 0.98 };
}

function buildDiorama(page: string, rig: THREE.Group, shadow: THREE.Texture | null): DioramaResult {
	switch (page) {
		case "home": return buildHome(rig, shadow);
		case "about": return buildAbout(rig, shadow);
		case "experience": return buildExperience(rig, shadow);
		case "services": return buildServices(rig, shadow);
		case "portfolio": return buildPortfolio(rig, shadow);
		case "contact": return buildContact(rig, shadow);
		default: return { initialY: -0.5, spinners: [] };
	}
}

function disposeScene(scene: THREE.Scene): void {
	scene.traverse((object) => {
		const mesh = object as THREE.Mesh;
		if (mesh.geometry) mesh.geometry.dispose();
		const material = mesh.material;
		if (Array.isArray(material)) material.forEach((entry) => entry.dispose());
		else if (material) material.dispose();
	});
}

const MenuDiorama = ({ page, label }: MenuDioramaProps) => {
	const stageRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const stage = stageRef.current;
		if (!stage || typeof window === "undefined") return;

		let renderer: THREE.WebGLRenderer;
		try {
			renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
		} catch {
			return;
		}
		if (!renderer.getContext()) {
			renderer.dispose();
			return;
		}
		if (renderer.getContext()?.isContextLost()) {
			renderer.dispose();
			return;
		}

		const reducedMotion = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		const scene = new THREE.Scene();
		const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
		const baseHalfHeight = 2.64;
		const minHalfWidth = 2.86;
		let sceneScale = 1;

		const resize = () => {
			const width = Math.max(1, stage.clientWidth);
			const height = Math.max(1, stage.clientHeight);
			const aspect = width / height;
			renderer.setSize(width, height, false);
			renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
			// Fit the slab width so narrow desktop panels never crop the rotated corners.
			const half = Math.max(baseHalfHeight / sceneScale, minHalfWidth / aspect);
			camera.left = -half * aspect;
			camera.right = half * aspect;
			camera.top = half;
			camera.bottom = -half;
			camera.updateProjectionMatrix();
		};

		renderer.outputColorSpace = THREE.SRGBColorSpace;
		renderer.setClearColor(0x000000, 0);
		renderer.domElement.setAttribute("aria-hidden", "true");
		stage.appendChild(renderer.domElement);

		const shadowTexture = makeShadowTexture();
		const rig = new THREE.Group();
		scene.add(rig);
		const { initialY, spinners, focusY = 1.02, scale = 1 } = buildDiorama(page, rig, shadowTexture);
		sceneScale = scale;
		rig.rotation.y = initialY;
		rig.rotation.x = 0.03;
		resize();

		// Keep the original camera direction while the per-scene framing shifts the target.
		camera.position.set(8.2, focusY + 6.15, 8.6);
		camera.lookAt(0, focusY, 0);
		camera.updateProjectionMatrix();

		// Lower ambient, strong key, cool fill, mint rim: real lit/shadowed faces.
		scene.add(new THREE.AmbientLight(0xcfe0da, 0.5));
		scene.add(new THREE.HemisphereLight(0xd7f5e8, 0x06100f, 0.38));
		const keyLight = new THREE.DirectionalLight(0xf8fbff, 1.85);
		keyLight.position.set(8, 12, 8);
		scene.add(keyLight);
		const fillLight = new THREE.DirectionalLight(0x7fd0b4, 0.35);
		fillLight.position.set(-7, 4, -6);
		scene.add(fillLight);
		const rimLight = new THREE.DirectionalLight(0x9fe3c7, 0.85);
		rimLight.position.set(-4, 9, -9);
		scene.add(rimLight);
		const warmLight = new THREE.DirectionalLight(0xd9b36c, 0.15);
		warmLight.position.set(1, 3, 7);
		scene.add(warmLight);

		let targetX = 0;
		let targetY = 0;
		let pointerX = 0;
		let pointerY = 0;
		const onPointerMove = (event: PointerEvent) => {
			if (reducedMotion || isMotionPaused()) return;
			const rect = stage.getBoundingClientRect();
			targetY = ((event.clientX - rect.left) / rect.width - 0.5) * 0.84;
			targetX = ((event.clientY - rect.top) / rect.height - 0.5) * 0.24;
		};
		const onPointerLeave = () => {
			targetX = 0;
			targetY = 0;
		};
		if (!reducedMotion) {
			stage.addEventListener("pointermove", onPointerMove);
			stage.addEventListener("pointerleave", onPointerLeave);
		}

		let animationFrame = 0;
		let disposed = false;
		let elapsed = 0;
		let lastTime = 0;
		let lastPaint = 0;
		const frameInterval = 1000 / 24;

		const renderFrame = (now: number, dt: number) => {
			elapsed += dt;
			pointerX += (targetX - pointerX) * Math.min(1, dt * 3.5);
			pointerY += (targetY - pointerY) * Math.min(1, dt * 3.5);
			rig.rotation.y = initialY + elapsed * 0.15 + pointerY;
			rig.rotation.x = 0.03 + pointerX;
			spinners.forEach((spinner) => {
				if (spinner.speed) spinner.obj.rotation.z += dt * spinner.speed;
				if (spinner.pulse != null) {
					const wave = Math.sin(elapsed * 1.3 - spinner.pulse * 1.2);
					spinner.obj.scale.setScalar(1 + wave * 0.06);
					if (spinner.baseOpacity != null) {
						const material = (spinner.obj as THREE.Mesh).material as THREE.MeshBasicMaterial | undefined;
						if (material) material.opacity = spinner.baseOpacity * (0.55 + 0.45 * (0.5 + 0.5 * wave));
					}
				}
			});
			renderer.render(scene, camera);
		};

		const animate = (now: number) => {
			if (disposed) return;
			animationFrame = requestAnimationFrame(animate);
			if (document.hidden || isMotionPaused()) return;
			if (now - lastPaint < frameInterval) return;
			const dt = lastTime ? Math.min(0.1, (now - lastTime) / 1000) : 0;
			lastTime = now;
			lastPaint = now;
			renderFrame(now, dt);
		};

		renderer.render(scene, camera);
		if (!reducedMotion) {
			animationFrame = requestAnimationFrame(animate);
		}

		const resizeObserver = typeof ResizeObserver === "function" ? new ResizeObserver(() => {
			resize();
			if (reducedMotion) renderer.render(scene, camera);
		}) : null;
		resizeObserver?.observe(stage);

		const onContextLost = (event: Event) => {
			event.preventDefault();
			cancelAnimationFrame(animationFrame);
		};
		renderer.domElement.addEventListener("webglcontextlost", onContextLost);

		return () => {
			disposed = true;
			cancelAnimationFrame(animationFrame);
			resizeObserver?.disconnect();
			stage.removeEventListener("pointermove", onPointerMove);
			stage.removeEventListener("pointerleave", onPointerLeave);
			renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
			disposeScene(scene);
			shadowTexture?.dispose();
			renderer.dispose();
			if (renderer.domElement.parentNode === stage) stage.removeChild(renderer.domElement);
		};
	}, [page]);

	return <div className="atlas-menu__diorama" ref={stageRef} role="img" aria-label={`${label} animated 3D scene`} />;
};

export default MenuDiorama;
