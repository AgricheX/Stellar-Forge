type StarClassInfo = {
	id: string;
	name: string;
	color: string;
	body: string;
	glow: number;
};

export const STAR_CLASSES: StarClassInfo[] = [
	{
		id: 'sc_b',
		name: 'Blue (B)',
		color: '#9cc0ff',
		body: 'pc_b_star',
		glow: 1.25,
	},
	{
		id: 'sc_a',
		name: 'White (A)',
		color: '#e6eeff',
		body: 'pc_a_star',
		glow: 1.15,
	},
	{
		id: 'sc_f',
		name: 'Yellow-White (F)',
		color: '#fff6d8',
		body: 'pc_f_star',
		glow: 1.05,
	},
	{
		id: 'sc_g',
		name: 'Yellow (G)',
		color: '#ffd76a',
		body: 'pc_g_star',
		glow: 1,
	},
	{
		id: 'sc_k',
		name: 'Orange (K)',
		color: '#ffae5a',
		body: 'pc_k_star',
		glow: 0.9,
	},
	{
		id: 'sc_m',
		name: 'Red Dwarf (M)',
		color: '#ff6e4a',
		body: 'pc_m_star',
		glow: 0.75,
	},
	{
		id: 'sc_m_giant',
		name: 'Red Giant',
		color: '#ff5533',
		body: 'pc_m_giant_star',
		glow: 1.5,
	},
	{
		id: 'sc_t',
		name: 'Brown Dwarf (T)',
		color: '#b0603a',
		body: 'pc_t_star',
		glow: 0.6,
	},
	{
		id: 'sc_neutron_star',
		name: 'Neutron Star',
		color: '#c8e6ff',
		body: 'pc_neutron_star',
		glow: 0.7,
	},
	{
		id: 'sc_pulsar',
		name: 'Pulsar',
		color: '#b0f0ff',
		body: 'pc_pulsar',
		glow: 0.8,
	},
	{
		id: 'sc_black_hole',
		name: 'Black Hole',
		color: '#1a1a1f',
		body: 'pc_black_hole',
		glow: 1.2,
	},
];

type PlanetClassInfo = {
	id: string;
	name: string;
	color: string;
	group: 'habitable' | 'uninhabitable' | 'special' | 'star';
	dlc?: string;
	size: number;
};

export const PLANET_CLASSES: PlanetClassInfo[] = [
	{
		id: 'pc_continental',
		name: 'Continental',
		color: '#4f9d5a',
		group: 'habitable',
		size: 16,
	},
	{
		id: 'pc_ocean',
		name: 'Ocean',
		color: '#2f6fb8',
		group: 'habitable',
		size: 16,
	},
	{
		id: 'pc_tropical',
		name: 'Tropical',
		color: '#3fa36b',
		group: 'habitable',
		size: 16,
	},
	{
		id: 'pc_arid',
		name: 'Arid',
		color: '#c89a52',
		group: 'habitable',
		size: 16,
	},
	{
		id: 'pc_desert',
		name: 'Desert',
		color: '#d8b46a',
		group: 'habitable',
		size: 16,
	},
	{
		id: 'pc_savannah',
		name: 'Savannah',
		color: '#a8a04a',
		group: 'habitable',
		size: 16,
	},
	{
		id: 'pc_alpine',
		name: 'Alpine',
		color: '#9cb8c8',
		group: 'habitable',
		size: 16,
	},
	{
		id: 'pc_arctic',
		name: 'Arctic',
		color: '#d8ecf6',
		group: 'habitable',
		size: 16,
	},
	{
		id: 'pc_tundra',
		name: 'Tundra',
		color: '#8ca08c',
		group: 'habitable',
		size: 16,
	},
	{
		id: 'pc_gaia',
		name: 'Gaia',
		color: '#5fd08a',
		group: 'habitable',
		size: 18,
	},
	{
		id: 'pc_barren',
		name: 'Barren',
		color: '#8a8278',
		group: 'uninhabitable',
		size: 10,
	},
	{
		id: 'pc_barren_cold',
		name: 'Frozen Barren',
		color: '#a6aab4',
		group: 'uninhabitable',
		size: 10,
	},
	{
		id: 'pc_frozen',
		name: 'Frozen',
		color: '#c6e2f2',
		group: 'uninhabitable',
		size: 12,
	},
	{
		id: 'pc_molten',
		name: 'Molten',
		color: '#e0552d',
		group: 'uninhabitable',
		size: 10,
	},
	{
		id: 'pc_toxic',
		name: 'Toxic',
		color: '#9fbf3a',
		group: 'uninhabitable',
		size: 14,
	},
	{
		id: 'pc_gas_giant',
		name: 'Gas Giant',
		color: '#c99a6e',
		group: 'uninhabitable',
		size: 30,
	},
	{
		id: 'pc_asteroid',
		name: 'Asteroid',
		color: '#7a6f66',
		group: 'uninhabitable',
		size: 4,
	},
	{
		id: 'pc_ice_asteroid',
		name: 'Ice Asteroid',
		color: '#b8d8e8',
		group: 'uninhabitable',
		size: 4,
	},
	{
		id: 'pc_crystal_asteroid',
		name: 'Crystal Asteroid',
		color: '#c88cff',
		group: 'uninhabitable',
		size: 4,
	},
	{
		id: 'pc_relic',
		name: 'Relic World',
		color: '#b89a5a',
		group: 'special',
		size: 20,
	},
	{
		id: 'pc_nuked',
		name: 'Tomb World',
		color: '#7a7a4a',
		group: 'special',
		size: 16,
	},
	{
		id: 'pc_city',
		name: 'Ecumenopolis',
		color: '#d6c06a',
		group: 'special',
		size: 20,
	},
	{
		id: 'pc_hive',
		name: 'Hive World',
		color: '#a04a6a',
		group: 'special',
		size: 18,
	},
	{
		id: 'pc_machine',
		name: 'Machine World',
		color: '#6a8aa0',
		group: 'special',
		size: 18,
	},
	{
		id: 'pc_shattered',
		name: 'Shattered World',
		color: '#6a5a50',
		group: 'special',
		size: 12,
	},
	{
		id: 'pc_shielded',
		name: 'Shielded World',
		color: '#6ac8ff',
		group: 'special',
		size: 16,
	},
	{
		id: 'pc_infested',
		name: 'Infested World',
		color: '#8a3a5a',
		group: 'special',
		size: 16,
	},
	{
		id: 'pc_nanotech',
		name: 'Nanotech World',
		color: '#aee6ff',
		group: 'special',
		size: 18,
		dlc: 'Machine Age',
	},
	{
		id: 'pc_crystal_habitat',
		name: 'Crystal Habitat',
		color: '#7ad8e8',
		group: 'special',
		size: 4,
		dlc: 'First Contact',
	},
	{
		id: 'pc_shrouded',
		name: 'Shrouded World (psionic veil)',
		color: '#b060ff',
		group: 'special',
		size: 18,
	},
	{
		id: 'pc_ai',
		name: 'AI World',
		color: '#ff5a44',
		group: 'special',
		size: 18,
	},
	{
		id: 'pc_machine_broken',
		name: 'Broken AI World',
		color: '#c07038',
		group: 'special',
		size: 18,
	},
	{
		id: 'pc_gray_goo',
		name: 'Gray Goo World',
		color: '#8a948c',
		group: 'special',
		size: 18,
		dlc: 'Distant Stars',
	},
	{
		id: 'pc_astral_scar',
		name: 'Astral Scar',
		color: '#6a8cff',
		group: 'special',
		size: 20,
		dlc: 'Astral Planes',
	},
];

export const STAR_BODY_CLASSES: PlanetClassInfo[] = STAR_CLASSES.map(
	(star) => ({
		id: star.body,
		name: star.name,
		color: star.color,
		group: 'star' as const,
		size: 20,
	}),
);

export const IDEAL_CLASS = 'ideal_planet_class';

export const BELT_TYPES = [
	{ id: 'rocky_asteroid_belt', name: 'Rocky', color: '#8a7a6a' },
	{ id: 'icy_asteroid_belt', name: 'Icy', color: '#a8d0e6' },
] as const;

type MegastructureInfo = {
	id: string;
	name: string;
	color: string;
	placement: 'free' | 'star' | 'body' | 'ring' | 'planet';
	needs?: readonly string[];
	dlc?: string;
	star_flag?: string;
	group?: 'mid' | 'scenery' | 'endgame';
	complete_id?: string;
	no_complete?: boolean;
	stages?: readonly string[];
	no_ruin?: boolean;
};

function steps(chain: string, from: number, to: number): string[] {
	return Array.from(
		{ length: to - from + 1 },
		(_, i) => `${chain}_${from + i}`,
	);
}

export const MEGASTRUCTURE_TYPES: MegastructureInfo[] = [
	{
		id: 'ring_world_ruined',
		dlc: 'Utopia',
		name: 'Ring World',
		color: '#9ad08a',
		placement: 'ring',
	},
	{
		id: 'dyson_sphere_ruined',
		stages: steps('dyson_sphere', 0, 4),
		dlc: 'Utopia',
		name: 'Dyson Sphere',
		color: '#ffcf5a',
		placement: 'star',
	},
	{
		id: 'matter_decompressor_ruined',
		stages: steps('matter_decompressor', 0, 3),
		star_flag: 'matter_decompressor_built',
		dlc: 'MegaCorp',
		name: 'Matter Decompressor',
		color: '#c58cff',
		placement: 'body',
		needs: ['sc_black_hole', 'pc_black_hole'],
	},
	{
		id: 'quantum_catapult_ruined',
		stages: steps('quantum_catapult', 0, 2),
		dlc: 'Overlord',
		name: 'Quantum Catapult',
		color: '#7fe3ff',
		placement: 'body',
		needs: ['sc_neutron_star', 'sc_pulsar', 'pc_neutron_star', 'pc_pulsar'],
	},
	{
		id: 'think_tank_ruined',
		stages: steps('think_tank', 0, 2),
		dlc: 'Utopia',
		name: 'Science Nexus',
		color: '#6fb6ff',
		placement: 'free',
	},
	{
		id: 'spy_orb_ruined',
		stages: steps('spy_orb', 0, 3),
		dlc: 'Utopia',
		name: 'Sentry Array',
		color: '#ff8f6a',
		placement: 'free',
	},
	{
		id: 'strategic_coordination_center_ruined',
		stages: steps('strategic_coordination_center', 0, 2),
		star_flag: 'strategic_coordination_center_built',
		dlc: 'MegaCorp',
		name: 'Strategic Coordination Center',
		color: '#ff5a5a',
		placement: 'free',
	},
	{
		id: 'mega_art_installation_ruined',
		stages: steps('mega_art_installation', 0, 3),
		star_flag: 'mega_art_installation_built',
		dlc: 'MegaCorp',
		name: 'Mega Art Installation',
		color: '#ff7ad9',
		placement: 'free',
	},
	{
		id: 'interstellar_assembly_ruined',
		stages: steps('interstellar_assembly', 0, 3),
		star_flag: 'interstellar_assembly_built',
		dlc: 'MegaCorp',
		name: 'Interstellar Assembly',
		color: '#8ef0b8',
		placement: 'free',
	},
	{
		id: 'mega_shipyard_ruined',
		stages: steps('mega_shipyard', 0, 2),
		star_flag: 'mega_shipyard_built',
		dlc: 'Federations',
		name: 'Mega Shipyard',
		color: '#b8c4d6',
		placement: 'free',
	},
	{
		id: 'gateway_ruined',
		stages: ['gateway_0'],
		name: 'Gateway',
		color: '#a08cff',
		placement: 'free',
	},
	{
		id: 'hyper_relay_ruined',
		dlc: 'Overlord',
		name: 'Hyper Relay',
		color: '#5ad8c8',
		placement: 'free',
	},
	{
		id: 'habitat_central_complex_ruined',
		group: 'mid',
		name: 'Habitat',
		color: '#f0c27a',
		placement: 'planet',
		complete_id: 'pc_habitat',
	},
	{
		id: 'orbital_ring_ruined',
		group: 'mid',
		dlc: 'Overlord',
		name: 'Orbital Ring',
		color: '#9fb4ff',
		placement: 'planet',
		no_complete: true,
	},
	{
		id: 'orbital_arc_furnace_destroyed',
		stages: steps('orbital_arc_furnace', 1, 3),
		group: 'mid',
		dlc: 'Machine Age',
		name: 'Arc Furnace',
		color: '#ff9a4a',
		placement: 'planet',
		needs: ['pc_molten'],
		complete_id: 'orbital_arc_furnace_restored',
	},
	{
		id: 'dyson_swarm_2',
		stages: steps('dyson_swarm', 1, 2),
		no_ruin: true,
		group: 'mid',
		dlc: 'Machine Age',
		name: 'Dyson Swarm',
		color: '#ffe08a',
		placement: 'star',
		complete_id: 'dyson_swarm_3',
	},
	{
		id: 'grand_archive_0',
		no_ruin: true,
		dlc: 'Grand Archive',
		name: 'Grand Archive',
		color: '#58c0ff',
		placement: 'free',
		complete_id: 'grand_archive_0',
	},
	{
		id: 'shroud_seal',
		no_ruin: true,
		dlc: 'Shadows of the Shroud',
		name: 'Shroud Seal',
		color: '#ff78d8',
		placement: 'free',
		complete_id: 'shroud_seal',
	},
	{
		id: 'cosmogenesis_world_ruined',
		group: 'scenery',
		dlc: 'Machine Age',
		name: 'Synaptic Lathe',
		color: '#9a5cff',
		placement: 'free',
		no_complete: true,
	},
	{
		id: 'behemoth_egg_ruined',
		stages: ['behemoth_big_egg_ruined'],
		group: 'scenery',
		dlc: 'BioGenesis',
		name: 'Shattered Behemoth Egg',
		color: '#e0704a',
		placement: 'free',
		no_complete: true,
	},
	{
		id: 'crisis_sphere_ruined',
		stages: steps('crisis_sphere', 0, 3),
		group: 'endgame',
		dlc: 'Nemesis',
		name: 'Aetherophasic Engine',
		color: '#b060ff',
		placement: 'star',
		complete_id: 'crisis_sphere_4',
	},
	{
		id: 'cosmogenesis_needle',
		no_ruin: true,
		group: 'endgame',
		dlc: 'Machine Age',
		name: 'Horizon Needle',
		color: '#ffd080',
		placement: 'free',
		complete_id: 'cosmogenesis_needle',
	},
];

export function surrounds_star(type: string): boolean {
	return type === 'dyson_sphere_ruined' || type === 'crisis_sphere_ruined';
}

export function megastructure_final(id: string): string {
	const info = megastructure_info(id);
	return info.complete_id ?? id.replace(/_ruined$/, '_restored');
}

export function megastructure_stages(id: string): string[] {
	const info = megastructure_info(id);
	return [
		...(info.no_ruin ? [] : [info.id]),
		...(info.stages ?? []),
		...(info.no_complete ? [] : [megastructure_final(id)]),
	];
}

export function megastructure_stage(mega: {
	type: string;
	stage: string;
	complete: boolean;
}): string {
	const stages = megastructure_stages(mega.type);
	if (mega.stage && stages.includes(mega.stage)) return mega.stage;
	if (mega.complete && !megastructure_info(mega.type).no_complete)
		return megastructure_final(mega.type);
	return mega.type;
}

export function megastructure_info(id: string): MegastructureInfo {
	return (
		MEGASTRUCTURE_TYPES.find((type) => type.id === id) ??
		MEGASTRUCTURE_TYPES[0]!
	);
}

export function star_info(id: string): StarClassInfo {
	return STAR_CLASSES.find((star) => star.id === id) ?? STAR_CLASSES[4]!;
}

export function planet_info(id: string): PlanetClassInfo {
	if (id === IDEAL_CLASS)
		return {
			id,
			name: 'Species ideal class',
			color: '#4fd1c5',
			group: 'habitable',
			size: 16,
		};
	return (
		PLANET_CLASSES.find((planet) => planet.id === id) ??
		STAR_BODY_CLASSES.find((planet) => planet.id === id) ?? {
			id,
			name: id,
			color: '#888888',
			group: 'special',
			size: 12,
		}
	);
}
