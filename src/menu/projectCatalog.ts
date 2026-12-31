import type { IconType } from "react-icons";
import { GiChessKnight, GiConsoleController, GiCube } from "react-icons/gi";
import { VscTerminal, VscGlobe, VscJson, VscFileCode } from "react-icons/vsc";
import { TbArrowsLeftRight, TbBox, TbCpu, TbDeviceGamepad2, TbFlask, TbGridDots, TbHammer, TbLock, TbShoppingCart, TbSitemap, TbTable } from "react-icons/tb";
import l from "@/assets/links/links.json";

export interface ProjectCatalogEntry {
	key: string;
	/** Omitted for a group that has no landing page of its own, e.g. Framework Trees. */
	path?: string;
	icon: IconType;
	external?: boolean;
	children?: ProjectCatalogEntry[];
}

// Kept in alphabetical order by English menu label.
export const projects: ProjectCatalogEntry[] = [
	{
		key: "arcade",
		path: l.arcade.home,
		icon: GiConsoleController,
		external: true,
		children: [
			{ key: "alkalab", path: l.arcade.alkalab, icon: TbFlask, external: true },
			{ key: "chess_engine", path: l.arcade.chess, icon: GiChessKnight, external: true },
			{ key: "reclaim_4160", path: l.arcade.reclaim, icon: TbShoppingCart, external: true },
			{ key: "rubix_cube_solver", path: l.arcade.rubik, icon: GiCube, external: true },
			{ key: "rustcraft", path: l.arcade.rustcraft, icon: TbHammer, external: true },
			{ key: "snake", path: l.arcade.snake, icon: TbDeviceGamepad2, external: true },
			{ key: "suprememc", path: l.arcade.suprememc, icon: TbBox, external: true },
		],
	},
	{
		key: "framework_trees",
		icon: TbSitemap,
		children: [
			{ key: "connect_four", path: l.framework_trees.connect_four, icon: TbGridDots, external: true },
			{ key: "interops", path: l.framework_trees.interop, icon: TbArrowsLeftRight, external: true },
			{ key: "rijndael_encryption", path: l.framework_trees.encryption, icon: TbLock, external: true },
			{ key: "turing_machines", path: l.framework_trees.turing, icon: TbCpu, external: true },
		],
	},
	{ key: "formatter", path: l.menu.formatter, icon: VscJson },
	{ key: "portfolio_translator", path: l.menu.languages, icon: VscGlobe },
	{ key: "scripting_library", path: l.scripts.home, icon: VscFileCode, external: true },
	{ key: "tiger", path: l.menu.tiger, icon: VscTerminal },
	{ key: "tigridcraft", path: l.menu.tigridcraft, icon: TbTable },
];
