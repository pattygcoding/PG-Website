import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import "./MenuDiorama.css";

interface MenuDioramaProps {
	page: string;
	label: string;
}

interface DioramaSpinner {
	obj: THREE.Object3D;
	speed?: number;
	pulse?: number;
}

interface DioramaResult {
	initialY: number;
	spinners: DioramaSpinner[];
}

type Vec3 = [number, number, number];
interface Rotation {
	x?: number;
	y?: number;
	z?: number;
}
interface MaterialOptions {
	roughness?: number;
	metalness?: number;
	opacity?: number;
	seg?: number;
	edges?: boolean;
	edgeColor?: number;
	edgeOpacity?: number;
}

const COLORS = {
	navy: 0x0c1518,
	deep: 0x080e10,
	slate: 0x17262a,
	steel: 0x8fa39e,
	light: 0xeef4f2,
	blue: 0x3e8f79,
	cyan: 0x89e0c2,
	amber: 0xd9b36c,
	rust: 0xa07f5a,
	green: 0x5fb393,
	white: 0xf4f8f6,
};

function makeMaterial(color: number, options: MaterialOptions = {}): THREE.MeshLambertMaterial {
	return new THREE.MeshLambertMaterial({
		color,
		transparent: options.opacity != null,
		opacity: options.opacity ?? 1,
	});
}

function addEdges(mesh: THREE.Mesh, color = 0x8fdcc0, opacity = 0.55): void {
	const lines = new THREE.LineSegments(
		new THREE.EdgesGeometry(mesh.geometry, 24),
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
	if (options.edges !== false) addEdges(mesh, options.edgeColor, options.edgeOpacity);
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
	if (options.edges !== false) addEdges(mesh, options.edgeColor, options.edgeOpacity);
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
	if (options.edges !== false) addEdges(mesh, options.edgeColor, options.edgeOpacity);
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
	const mesh = new THREE.Mesh(new THREE.TorusGeometry(r, tube, 8, 48), makeMaterial(color, { ...options, roughness: 0.6 }));
	mesh.position.set(x, y, z);
	mesh.rotation.set(rotation.x ?? 0, rotation.y ?? 0, rotation.z ?? 0);
	parent.add(mesh);
	return mesh;
}

function segment(parent: THREE.Object3D, a: Vec3, b: Vec3, color = 0x7fd0b4, opacity = 0.55): void {
	const geometry = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...a), new THREE.Vector3(...b)]);
	parent.add(new THREE.Line(geometry, new THREE.LineBasicMaterial({ color, transparent: true, opacity })));
}

function baseSlab(rig: THREE.Group, width = 4.6, depth = 3.25): void {
	box(rig, width, 0.23, depth, 0, 0.115, 0, COLORS.navy, {}, { edgeColor: 0x3d6b5d, edgeOpacity: 0.7 });
	box(rig, width - 0.16, 0.05, depth - 0.16, 0, 0.255, 0, COLORS.deep, {}, { edges: false });
	const shadow = new THREE.Mesh(
		new THREE.PlaneGeometry(width * 1.35, depth * 1.35),
		new THREE.MeshBasicMaterial({ color: 0x030913, transparent: true, opacity: 0.3 }),
	);
	shadow.rotation.x = -Math.PI / 2;
	shadow.position.y = -0.01;
	rig.add(shadow);
}

function buildHome(rig: THREE.Group): DioramaResult {
	baseSlab(rig);
	box(rig, 3.7, 0.1, 2.1, 0, 0.32, -0.1, COLORS.slate, {}, { edges: false });
	box(rig, 2.85, 0.12, 1.3, -0.05, 0.98, 0.2, COLORS.steel);
	([[-1.3, -0.3], [1.2, -0.3], [-1.3, 0.7], [1.2, 0.7]] as const).forEach(([dx, z]) =>
		box(rig, 0.12, 0.66, 0.12, dx, 0.65, z, COLORS.slate),
	);
	box(rig, 0.56, 0.06, 0.3, -0.15, 1.07, 0.42, COLORS.deep);
	box(rig, 0.14, 0.5, 0.14, -0.15, 1.33, 0.38, COLORS.slate);
	box(rig, 1.42, 0.86, 0.1, -0.15, 1.78, 0.34, COLORS.navy);
	box(rig, 1.24, 0.69, 0.025, -0.15, 1.78, 0.402, 0x112226, {}, { edges: false });
	const rows: Array<[number, number, number]> = [[0.48, 2.0, 0.56], [0.7, 1.86, 0.78], [0.38, 1.72, 0.48], [0.62, 1.58, 0.7]];
	rows.forEach(([w, y, xoff]) =>
		box(rig, w, 0.045, 0.015, -0.15 - 0.56 + xoff / 2 + 0.12, y, 0.42, y > 1.8 ? COLORS.cyan : 0xa5edcf, {}, { edges: false }),
	);
	box(rig, 1.06, 0.05, 0.34, -0.2, 1.045, 0.78, COLORS.light);
	box(rig, 0.14, 0.04, 0.22, 0.72, 1.035, 0.8, COLORS.steel);
	cyl(rig, 0.12, 0.11, 0.25, 1.05, 1.18, 0.48, COLORS.rust);
	ring(rig, 0.09, 0.025, 1.18, 1.18, 0.48, COLORS.rust, { y: Math.PI / 2 });
	box(rig, 0.56, 1.28, 0.68, 1.66, 1.16, -0.52, COLORS.navy);
	[1.56, 1.33, 1.1, 0.87].forEach((y, i) =>
		box(rig, 0.36, 0.09, 0.02, 1.66, y, -0.17, i === 0 ? COLORS.amber : i === 1 ? COLORS.cyan : COLORS.steel, {}, { edges: false }),
	);
	box(rig, 0.36, 0.05, 0.02, 1.66, 0.78, -0.17, 0x28423f, {}, { edges: false });
	cyl(rig, 0.15, 0.11, 0.2, -1.62, 0.56, -0.62, COLORS.rust);
	cone(rig, 0.22, 0.48, -1.62, 0.92, -0.62, COLORS.green, {}, { edgeColor: 0x9fe3c7, edgeOpacity: 0.35 });
	const nodePositions: Vec3[] = [[-1.25, 2.85, -0.45], [0.78, 3.12, -0.82], [1.38, 2.52, 0.72], [-0.45, 3.28, 0.65]];
	nodePositions.forEach((p, i) => {
		box(rig, 0.24, 0.24, 0.24, p[0], p[1], p[2], i === 1 ? COLORS.cyan : i === 2 ? COLORS.amber : COLORS.blue, { y: 0.4 * i }, { edgeColor: 0xd7ecff });
		segment(rig, [-0.15, 2.2, 0.34], p);
	});
	ring(rig, 1.55, 0.014, 0, 2.62, 0, 0x7fd0b4, { x: Math.PI / 2 }, { opacity: 0.38 });
	return { initialY: -0.55, spinners: [] };
}

function buildAbout(rig: THREE.Group): DioramaResult {
	baseSlab(rig);
	box(rig, 2.5, 0.1, 1.45, -0.35, 1.16, 0.05, COLORS.steel, { x: -0.2 });
	([[-1.35, -0.45], [0.65, -0.45], [-1.35, 0.55], [0.65, 0.55]] as const).forEach(([x, z]) =>
		box(rig, 0.12, 0.86, 0.12, x, 0.69, z, COLORS.slate),
	);
	box(rig, 1.55, 0.025, 1.02, -0.38, 1.3, 0.08, COLORS.light, { x: -0.2 }, { edges: false });
	(
		[
			[-0.95, 1.36, 0.35, 0.02, 0.02],
			[-0.58, 1.33, 0.02, 0.025, 0.42],
			[0.18, 1.44, 0.46, 0.018, 0.015],
			[-0.55, 1.31, 0.02, 0.02, 0.38],
		] as const
	).forEach(([x, y, w, h, d]) => box(rig, w, h, d, x, y, 0.12, COLORS.blue, { x: -0.2 }, { edges: false }));
	cyl(rig, 0.05, 0.05, 1.0, 1.35, 1.66, -0.38, COLORS.slate);
	box(rig, 0.75, 0.06, 0.06, 1.0, 2.15, -0.38, COLORS.slate, { z: 0.35 });
	cone(rig, 0.28, 0.32, 0.64, 2.1, -0.38, COLORS.navy, { z: 0.85 }, { edgeColor: 0xa5edcf });
	const glow = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 12), new THREE.MeshBasicMaterial({ color: 0xccf5e3 }));
	glow.position.set(0.63, 1.95, -0.38);
	rig.add(glow);
	cyl(rig, 0.34, 0.34, 0.1, 1.72, 0.78, 0.62, COLORS.steel);
	cyl(rig, 0.055, 0.07, 0.52, 1.72, 0.51, 0.62, COLORS.slate);
	box(rig, 1.05, 0.16, 0.62, -1.55, 0.4, -0.82, COLORS.blue);
	box(rig, 0.98, 0.13, 0.58, -1.5, 0.545, -0.8, COLORS.steel, {}, { edgeColor: 0xd7ecff });
	box(rig, 0.9, 0.12, 0.54, -1.44, 0.67, -0.78, COLORS.amber, {}, { edgeColor: 0xe6c98f });
	cyl(rig, 0.09, 0.09, 1.15, 1.25, 0.38, 1.05, COLORS.light, { z: Math.PI / 2 }, { edgeColor: 0xd7ecff });
	cyl(rig, 0.075, 0.075, 1.05, 1.1, 0.52, 1.16, 0xb9cfc9, { z: Math.PI / 2 }, { edgeColor: 0xd7ecff });
	cyl(rig, 0.16, 0.12, 0.22, -1.78, 0.43, 0.5, COLORS.rust);
	cone(rig, 0.24, 0.52, -1.78, 0.82, 0.5, COLORS.green, {}, { edgeColor: 0x9fe3c7, edgeOpacity: 0.35 });
	ring(rig, 1.18, 0.014, 0, 2.55, 0, 0x7fd0b4, { x: Math.PI / 2 }, { opacity: 0.36 });
	box(rig, 0.18, 0.18, 0.18, -0.7, 2.62, 0.5, COLORS.cyan, { y: 0.5 }, { edgeColor: 0xd7ecff });
	return { initialY: -0.5, spinners: [] };
}

function buildExperience(rig: THREE.Group): DioramaResult {
	baseSlab(rig);
	const steps = [
		{ x: -1.62, h: 0.58, color: COLORS.slate },
		{ x: -0.87, h: 0.9, color: COLORS.navy },
		{ x: -0.12, h: 1.22, color: COLORS.slate },
		{ x: 0.63, h: 1.54, color: COLORS.navy },
		{ x: 1.38, h: 1.86, color: COLORS.slate },
	];
	steps.forEach((s, i) => {
		box(rig, 0.76, s.h, 1.55, s.x, 0.28 + s.h / 2, 0, s.color, {}, { edgeColor: 0x5c9b86 });
		[1, 2].forEach((k) => box(rig, 0.73, 0.018, 1.5, s.x, 0.32 + (s.h * k) / 3, 0, 0x2c4a44, {}, { edges: false }));
		const topY = 0.28 + s.h;
		cyl(rig, 0.035, 0.035, 0.28, s.x, topY + 0.14, -0.3, COLORS.steel);
		box(rig, 0.16, 0.16, 0.16, s.x, topY + 0.34, -0.3, i === steps.length - 1 ? COLORS.amber : i === 0 ? COLORS.blue : COLORS.cyan, { y: 0.45 * i }, { edgeColor: 0xd7ecff });
	});
	const points = steps.map((s) => new THREE.Vector3(s.x, 0.28 + s.h + 0.62, -0.3));
	const curve = new THREE.CatmullRomCurve3(points);
	const tube = new THREE.Mesh(
		new THREE.TubeGeometry(curve, 40, 0.012, 6, false),
		new THREE.MeshBasicMaterial({ color: 0x7fd0b4, transparent: true, opacity: 0.55 }),
	);
	rig.add(tube);
	box(rig, 1.1, 0.08, 0.32, 0.75, 0.34, 1.28, COLORS.steel, { y: 0.1 });
	return { initialY: -0.62, spinners: [] };
}

function buildServices(rig: THREE.Group): DioramaResult {
	baseSlab(rig);
	const mods: Array<[number, number, number, number, number, number]> = [
		[-1.45, -0.65, 0.86, 0.62, COLORS.navy, COLORS.cyan],
		[-0.52, -0.8, 0.7, 0.92, COLORS.slate, COLORS.steel],
		[0.4, -0.7, 0.92, 0.72, COLORS.navy, COLORS.blue],
		[1.38, -0.55, 0.68, 1.08, COLORS.slate, COLORS.amber],
		[-0.95, 0.75, 0.82, 0.78, COLORS.slate, COLORS.blue],
		[0.25, 0.78, 0.78, 0.56, COLORS.navy, COLORS.cyan],
	];
	mods.forEach(([x, z, s, h, color, accent], i) => {
		box(rig, s, h, s, x, 0.28 + h / 2, z, color, {}, { edgeColor: 0x5c9b86 });
		box(rig, s * 0.58, 0.04, s * 0.58, x, 0.28 + h + 0.02, z, accent, { y: 0.25 * i }, { edges: false });
		box(rig, s * 0.22, 0.07, s * 0.22, x + s * 0.28, 0.28 + h - 0.08, z + s * 0.28, COLORS.deep, {}, { edges: false });
	});
	cyl(rig, 0.32, 0.4, 0.95, 0.78, 0.28 + 0.475, -0.02, COLORS.navy);
	box(rig, 0.12, 0.36, 0.32, 0.78, 0.28 + 0.96, -0.02, COLORS.slate, {}, { edgeColor: 0xa5edcf });
	const gear = new THREE.Group();
	gear.position.set(0.78, 1.95, -0.02);
	const gearMaterial = makeMaterial(COLORS.light, { metalness: 0.35, roughness: 0.45 });
	const core = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.13, 24), gearMaterial);
	core.rotation.x = Math.PI / 2;
	gear.add(core);
	addEdges(core, 0xd7ecff);
	for (let i = 0; i < 8; i++) {
		const a = (i / 8) * Math.PI * 2;
		const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.15, 0.12), gearMaterial);
		tooth.position.set(Math.cos(a) * 0.36, Math.sin(a) * 0.36, 0);
		tooth.rotation.z = a;
		gear.add(tooth);
		addEdges(tooth, 0xd7ecff);
	}
	rig.add(gear);
	ring(rig, 0.58, 0.018, 0.78, 1.95, -0.02, 0x7fd0b4, {}, { opacity: 0.6 });
	box(rig, 0.8, 0.52, 0.72, -1.55, 0.28 + 0.26, 1.0, COLORS.navy);
	box(rig, 0.64, 0.42, 0.58, -1.42, 0.28 + 0.73, 0.96, COLORS.blue);
	box(rig, 0.58, 0.34, 0.54, 0.95, 0.28 + 0.17, 1.05, COLORS.slate);
	return { initialY: -0.5, spinners: [{ obj: gear, speed: 0.55 }] };
}

function buildPortfolio(rig: THREE.Group): DioramaResult {
	baseSlab(rig);
	cyl(rig, 1.48, 1.56, 0.14, 0, 0.35, 0, COLORS.slate, {}, { seg: 40 });
	ring(rig, 1.5, 0.018, 0, 0.42, 0, 0x7fd0b4, { x: Math.PI / 2 }, { opacity: 0.65 });
	cyl(rig, 0.22, 0.28, 1.9, 0, 1.28, 0, COLORS.navy);
	ring(rig, 0.29, 0.022, 0, 1.95, 0, 0x89e0c2, { x: Math.PI / 2 });
	const slabColors = [COLORS.blue, COLORS.cyan, COLORS.steel, COLORS.amber];
	for (let i = 0; i < 4; i++) {
		const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
		const group = new THREE.Group();
		group.position.set(Math.cos(a) * 1.0, 0, Math.sin(a) * 1.0);
		group.rotation.y = -a + Math.PI / 2;
		box(group, 0.98, 1.35, 0.09, 0, 0.42 + 0.68, 0, COLORS.navy, {}, { edgeColor: 0x8fdcc0 });
		box(group, 0.8, 0.2, 0.02, 0, 0.42 + 1.16, 0.06, slabColors[i], {}, { edges: false });
		box(group, 0.8, 0.55, 0.02, 0, 0.42 + 0.75, 0.06, 0x213b38, {}, { edges: false });
		box(group, 0.3, 0.22, 0.02, -0.22, 0.42 + 0.46, 0.06, i % 2 ? COLORS.cyan : COLORS.steel, {}, { edges: false });
		box(group, 0.4, 0.06, 0.02, 0.12, 0.42 + 0.46, 0.06, COLORS.steel, {}, { edges: false });
		box(group, 0.26, 0.06, 0.02, 0.05, 0.42 + 0.35, 0.06, COLORS.steel, {}, { edges: false });
		rig.add(group);
	}
	ring(rig, 1.78, 0.014, 0, 2.55, 0, 0x7fd0b4, { x: Math.PI / 2 }, { opacity: 0.42 });
	([[1.72, 2.55, 0], [-1.1, 2.58, 1.2], [-0.4, 2.55, -1.72]] as Vec3[]).forEach((p, i) =>
		box(rig, 0.2, 0.2, 0.2, p[0], p[1], p[2], i === 1 ? COLORS.amber : COLORS.cyan, { y: i }, { edgeColor: 0xd7ecff }),
	);
	return { initialY: -0.45, spinners: [] };
}

function buildContact(rig: THREE.Group): DioramaResult {
	baseSlab(rig);
	box(rig, 1.3, 0.32, 0.85, -0.95, 0.41, 0.72, COLORS.navy);
	box(rig, 1.04, 0.05, 0.6, -0.95, 0.59, 0.72, COLORS.cyan, {}, { edges: false });
	box(rig, 0.32, 0.07, 0.02, -0.95, 0.58, 1.16, COLORS.light, {}, { edges: false });
	cyl(rig, 0.05, 0.05, 0.5, -0.43, 0.54, 1.1, COLORS.steel, { z: -Math.PI / 2 });
	cyl(rig, 0.42, 0.55, 0.34, 0.15, 0.45, -0.15, COLORS.slate);
	cyl(rig, 0.13, 0.25, 1.85, 0.15, 0.34 + 0.92, -0.15, COLORS.navy);
	cyl(rig, 0.05, 0.12, 0.65, 0.15, 2.55, -0.15, COLORS.slate);
	const tip = new THREE.Mesh(
		new THREE.SphereGeometry(0.13, 16, 16),
		new THREE.MeshStandardMaterial({ color: 0x89e0c2, emissive: 0x2f6b58, emissiveIntensity: 0.8, roughness: 0.4 }),
	);
	tip.position.set(0.15, 2.92, -0.15);
	rig.add(tip);
	const spinners: DioramaSpinner[] = [];
	([[0.42, 2.72, 0.8], [0.66, 2.86, 0.55], [0.92, 3.0, 0.34]] as Array<[number, number, number]>).forEach(([r, y, op], i) => {
		const pulse = ring(rig, r, 0.022, 0.15, y, -0.15, 0x89e0c2, { x: Math.PI / 2 }, { opacity: op });
		spinners.push({ obj: pulse, pulse: i });
	});
	const dish = new THREE.Group();
	dish.position.set(0.15, 2.02, 0.43);
	dish.rotation.set(-0.85, 0, 0);
	const dishMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.06, 0.22, 24, 1, true), makeMaterial(COLORS.steel, { roughness: 0.6 }));
	dishMesh.rotation.x = Math.PI / 2;
	dish.add(dishMesh);
	addEdges(dishMesh, 0xd7ecff);
	const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.3, 10), makeMaterial(COLORS.slate));
	stem.rotation.x = Math.PI / 2;
	stem.position.z = 0.15;
	dish.add(stem);
	rig.add(dish);
	box(rig, 0.34, 0.34, 0.06, -0.98, 1.3, 0.55, COLORS.light, { x: -0.25, y: 0.55, z: 0.4 }, { edgeColor: 0xd7ecff });
	box(rig, 0.16, 0.16, 0.16, -0.1, 2.65, 0.52, COLORS.amber, { y: 0.5 }, { edgeColor: 0xf1dcb1 });
	return { initialY: -0.5, spinners };
}

function buildDiorama(page: string, rig: THREE.Group): DioramaResult {
	switch (page) {
		case "home": return buildHome(rig);
		case "about": return buildAbout(rig);
		case "experience": return buildExperience(rig);
		case "services": return buildServices(rig);
		case "portfolio": return buildPortfolio(rig);
		case "contact": return buildContact(rig);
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
		const halfHeight = 2.95;

		const resize = () => {
			const width = Math.max(1, stage.clientWidth);
			const height = Math.max(1, stage.clientHeight);
			const aspect = width / height;
			renderer.setSize(width, height, false);
			renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
			camera.left = -halfHeight * aspect;
			camera.right = halfHeight * aspect;
			camera.top = halfHeight;
			camera.bottom = -halfHeight;
			camera.updateProjectionMatrix();
		};

		renderer.outputColorSpace = THREE.SRGBColorSpace;
		renderer.setClearColor(0x000000, 0);
		renderer.domElement.setAttribute("aria-hidden", "true");
		stage.appendChild(renderer.domElement);
		resize();

		camera.position.set(8.2, 7.2, 8.6);
		camera.lookAt(0, 1.05, 0);
		camera.updateProjectionMatrix();

		scene.add(new THREE.AmbientLight(0xcfe0da, 0.92));
		const keyLight = new THREE.DirectionalLight(0xf8fbff, 1.25);
		keyLight.position.set(8, 12, 8);
		scene.add(keyLight);
		const fillLight = new THREE.DirectionalLight(0x7fd0b4, 0.65);
		fillLight.position.set(-7, 5, -6);
		scene.add(fillLight);
		const warmLight = new THREE.DirectionalLight(0xd9b36c, 0.22);
		warmLight.position.set(1, 3, 7);
		scene.add(warmLight);

		const rig = new THREE.Group();
		scene.add(rig);
		const { initialY, spinners } = buildDiorama(page, rig);
		rig.rotation.y = initialY;
		rig.rotation.x = 0.03;

		let targetX = 0;
		let targetY = 0;
		let pointerX = 0;
		let pointerY = 0;
		const onPointerMove = (event: PointerEvent) => {
			if (reducedMotion) return;
			const rect = stage.getBoundingClientRect();
			targetY = ((event.clientX - rect.left) / rect.width - 0.5) * 1.15;
			targetX = ((event.clientY - rect.top) / rect.height - 0.5) * 0.35;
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
			pointerX += (targetX - pointerX) * Math.min(1, dt * 5);
			pointerY += (targetY - pointerY) * Math.min(1, dt * 5);
			rig.rotation.y = initialY + elapsed * 0.16 + pointerY;
			rig.rotation.x = 0.03 + pointerX;
			spinners.forEach((spinner) => {
				if (spinner.speed) spinner.obj.rotation.z += dt * spinner.speed;
				if (spinner.pulse != null) {
					const pulse = 1 + Math.sin(elapsed * 1.3 - spinner.pulse * 1.2) * 0.045;
					spinner.obj.scale.setScalar(pulse);
				}
			});
			renderer.render(scene, camera);
		};

		const animate = (now: number) => {
			if (disposed) return;
			animationFrame = requestAnimationFrame(animate);
			if (document.hidden) return;
			if (now - lastPaint < frameInterval) return;
			const dt = lastTime ? Math.min(0.1, (now - lastTime) / 1000) : 0;
			lastTime = now;
			lastPaint = now;
			renderFrame(now, dt);
		};

		if (reducedMotion) {
			renderer.render(scene, camera);
		} else {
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
			renderer.dispose();
			if (renderer.domElement.parentNode === stage) stage.removeChild(renderer.domElement);
		};
	}, [page]);

	return (
		<div className="atlas-menu__diorama" ref={stageRef} role="img" aria-label={`${label} animated 3D scene`}>
			<span className="atlas-menu__diorama-label" aria-hidden="true">3D / {label}</span>
			<span className="atlas-menu__diorama-hint" aria-hidden="true">Slow turn · <span>pointer tilts view</span></span>
		</div>
	);
};

export default MenuDiorama;
