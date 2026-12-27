import { PRE_FTL_AGES } from './preftl';

const STAR_SCENES: Record<string, string> = {
	b: 'star_white',
	a: 'star_white',
	f: 'star_yellow',
	g: 'star_yellow',
	k: 'star_yellow',
	m: 'red_giant',
	m_giant: 'red_giant',
	t: 'red_giant',
	neutron: 'star_neutron',
	pulsar: 'star_pulsar',
	black_hole: 'black_hole',
};

const PLANET_SCENES: Record<string, string> = {
	pc_continental: 'continental',
	pc_ocean: 'ocean',
	pc_tropical: 'tropical',
	pc_arid: 'arid',
	pc_desert: 'desert',
	pc_savannah: 'savannah',
	pc_alpine: 'alpine_city',
	pc_arctic: 'arctic',
	pc_tundra: 'tundra',
	pc_gaia: 'gaia',
	pc_barren: 'warm_barren',
	pc_barren_cold: 'cold_barren',
	pc_frozen: 'frozen',
	pc_molten: 'molten',
	pc_toxic: 'toxic',
	pc_gas_giant: 'gas_giant',
	pc_asteroid: 'asteroid_field',
	pc_ice_asteroid: 'ice_asteroids',
	pc_crystal_asteroid: 'crystal_asteroids',
	pc_relic: 'relic_world',
	pc_nuked: 'tomb_world',
	pc_city: 'city_planet',
	pc_hive: 'hive',
	pc_machine: 'robot_assembly_plant',
	pc_shattered: 'shattered_planet',
	pc_shielded: 'shielded_planet',
	pc_infested: 'infested',
	pc_nanotech: 'ai_planet',
	pc_crystal_habitat: 'habitat',
	pc_shrouded: 'kaleidoscopic_lights',
	pc_ai: 'ai_planet',
	pc_machine_broken: 'exploding_planet',
	pc_gray_goo: 'cold_barren',
	pc_astral_scar: 'a_rift_in_space',
};

const PLANET_ICONS = [
	'pc_alpine',
	'pc_arctic',
	'pc_arid',
	'pc_city',
	'pc_continental',
	'pc_desert',
	'pc_gaia',
	'pc_hive',
	'pc_machine',
	'pc_nuked',
	'pc_ocean',
	'pc_relic',
	'pc_savannah',
	'pc_tropical',
	'pc_tundra',
];

const MEGASTRUCTURE_SCENES: Record<string, string> = {
	ring_world_ruined: 'ringworld',
	dyson_sphere_ruined: 'dyson_sphere',
	matter_decompressor_ruined: 'matter_decompressor',
	quantum_catapult_ruined: 'quantum_catapult',
	think_tank_ruined: 'think_tank',
	spy_orb_ruined: 'spy_orb',
	strategic_coordination_center_ruined: 'strategic_coordination_center',
	mega_art_installation_ruined: 'mega_art_installation',
	interstellar_assembly_ruined: 'interstellar_assembly',
	mega_shipyard_ruined: 'megashipyard',
	gateway_ruined: 'drifting_gateway',
	hyper_relay_ruined: 'hyper_relay',
	habitat_central_complex_ruined: 'habitat',
	orbital_ring_ruined: 'orbital_ring',
	orbital_arc_furnace_destroyed: 'arc_crucible',
	dyson_swarm_2: 'dyson_swarm',
	grand_archive_0: 'grand_archive',
	shroud_seal: 'vortex',
	cosmogenesis_world_ruined: 'debris',
	behemoth_egg_ruined: 'infested',
	crisis_sphere_ruined: 'supernova',
	cosmogenesis_needle: 'a_rift_in_space',
};

const AGE_SCENES = {
	ancient: 'pre_ftl_ancient',
	medieval: 'pre_ftl_medieval',
	modern: 'pre_ftl_modern',
} as const;

export function star_scene(star_class: string): string | null {
	const key = star_class.replace(/^(sc|pc)_/, '').replace(/_star$/, '');
	return STAR_SCENES[key] ?? null;
}

export function planet_scene(planet_class: string): string | null {
	return PLANET_SCENES[planet_class] ?? star_scene(planet_class);
}

export function planet_icon(planet_class: string): string | null {
	return PLANET_ICONS.includes(planet_class) ? planet_class : null;
}

export function belt_scene(belt_type: string): string {
	return belt_type === 'icy_asteroid_belt' ? 'ice_asteroids' : 'asteroid_field';
}

export function megastructure_scene(type: string): string | null {
	return MEGASTRUCTURE_SCENES[type] ?? null;
}

export function pre_ftl_scene(age: string, hive: boolean): string | null {
	if (hive) return 'hive_mind_pre_ftl';
	if (age === 'steam_age' || age === 'industrial_age')
		return 'pre_ftl_victorian';
	const info = PRE_FTL_AGES.find((a) => a.id === age);
	return info ? AGE_SCENES[info.period] : null;
}

export function dlc_icons(dlc: string): string[] {
	return dlc
		.split(' + ')
		.map((name) => `dlc_${name.toLowerCase().replaceAll(' ', '_')}`);
}

export function star_sprite(star_class: string): string {
	const key = star_class.replace(/^(sc|pc)_/, '').replace(/_star$/, '');
	return key === 'neutron' ? 'sc_neutron_star' : `sc_${key}`;
}

export function planet_sprite(planet_class: string): string | null {
	if (planet_class === 'ideal_planet_class' || planet_class in PLANET_SCENES)
		return planet_class;
	const star = star_sprite(planet_class);
	return star.slice(3) in STAR_SCENES || star === 'sc_neutron_star' ?
			star
		:	null;
}

export function star_scale(star_class: string): number {
	const sprite = star_sprite(star_class);
	if (sprite === 'sc_black_hole') return 1 / 0.4;
	if (sprite === 'sc_neutron_star' || sprite === 'sc_pulsar') return 1 / 0.45;
	return 1 / 0.62;
}

export function has_shade(planet_class: string): boolean {
	return (
		!planet_class.endsWith('asteroid') &&
		!['pc_crystal_habitat', 'pc_astral_scar'].includes(planet_class)
	);
}

export function megastructure_sprite(type: string): string {
	return `mega_${type}`;
}

export function belt_rocks(radius: number) {
	const count = Math.min(150, Math.max(24, Math.round(radius * 0.9)));
	return Array.from({ length: count }, (_, i) => {
		const noise = (n: number) => {
			const value = Math.sin(i * 127.1 + n * 311.7) * 43758.5453;
			return value - Math.floor(value);
		};
		const angle = ((i + noise(1) * 0.9) / count) * Math.PI * 2;
		const distance = radius + (noise(2) - 0.5) * 7;
		return {
			x: Math.cos(angle) * distance,
			y: Math.sin(angle) * distance,
			size: 1.6 + noise(3) ** 2 * 3.4,
			turn: noise(4) * 360,
		};
	});
}
