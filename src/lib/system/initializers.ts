import type {
	Belt,
	Body,
	CustomSystem,
	Megastructure,
	Moon,
} from '$lib/models/custom_system';
import {
	IDEAL_CLASS,
	megastructure_final,
	megastructure_info,
	megastructure_stage,
	surrounds_star,
} from './data';
import {
	CENTER,
	MAIN_STAR,
	center_of,
	polar,
	relative_to,
	star_host,
	to_polar,
} from './orbits';
import { can_host_pre_ftl, pre_ftl_code } from './preftl';
import { RING_PARTS, ring_class } from './rings';

export const DATA_PREFIX = '#sf|';

function quote(value: string): string {
	return `"${value.replaceAll('\\', '\\\\').replaceAll('"', '\\"')}"`;
}

function round(value: number): number {
	return Math.round(value);
}

function normalize_angle(value: number): number {
	const angle = round(value) % 360;
	return angle < 0 ? angle + 360 : angle;
}

function precise(value: number): number {
	return Math.round(value * 10) / 10;
}

function precise_angle(value: number): number {
	const angle = precise(((value % 360) + 360) % 360);
	return angle === 360 ? 0 : angle;
}

function sorted_moons(body: Body): Moon[] {
	return body.moons.toSorted((a, b) => a.orbit - b.orbit || a.angle - b.angle);
}

function moon_code(
	moon: Moon,
	previous: { orbit: number; angle: number },
	tab: string,
): string {
	const lines = [
		`${tab}moon = {`,
		...(moon.name ? [`${tab}\tname = ${quote(moon.name)}`] : []),
		`${tab}\tclass = ${quote(moon.class)}`,
		`${tab}\tsize = ${round(moon.size)}`,
		`${tab}\torbit_distance = ${round(moon.orbit - previous.orbit)}`,
		`${tab}\torbit_angle = ${normalize_angle(moon.angle - previous.angle)}`,
		`${tab}\thas_ring = no`,
		...(moon.preftl && can_host_pre_ftl(moon.class) ?
			pre_ftl_code(moon.preftl, `${tab}\t`)
		:	[]),
		`${tab}}`,
	];
	return lines.join('\n');
}

function anchor_target(system: CustomSystem, anchor: string): string {
	return `${system.key}_${anchor.replace(/[^a-z0-9_]/gi, '_')}`;
}

function anchored(system: CustomSystem, anchor: string): boolean {
	return system.megastructures.some(
		(mega) =>
			mega.anchor === anchor &&
			megastructure_info(mega.type).placement !== 'ring' &&
			!(
				surrounds_star(mega.type) &&
				anchor === MAIN_STAR &&
				system.star_orbit === 0
			),
	);
}

type PlacedBody = Body & { entity?: string };

const NEEDLE = 'cosmogenesis_needle';

const BELT_ASTEROIDS: Record<string, string> = {
	icy_asteroid_belt: 'pc_ice_asteroid',
};

function belt_bodies(system: CustomSystem, belt: Belt, host: string): Body[] {
	const count = Math.min(12, Math.max(6, round(belt.radius / 12)));
	return Array.from({ length: count }, (_, i) => ({
		id: `${belt.id}_${i}`,
		kind: 'planet' as const,
		name: '',
		class: BELT_ASTEROIDS[belt.type] ?? 'pc_asteroid',
		orbit: Math.max(1, belt.radius + (((i * 5) % 3) - 1) * 3),
		angle: normalize_angle((i * 360) / count + (((i * 7) % 5) - 2) * 3),
		size: 2 + (i % 3),
		ring: false,
		home: false,
		parent: host,
		preftl: null,
		moons: [],
	})).filter(
		(rock) =>
			!system.bodies.some((body) => {
				if (body.parent !== host) return false;
				const a = polar(rock.orbit, rock.angle);
				const b = polar(body.orbit, body.angle);
				return Math.hypot(a.x - b.x, a.y - b.y) < 14;
			}),
	);
}

function needle_body(mega: Megastructure): PlacedBody {
	return {
		id: mega.id,
		kind: 'planet',
		name: 'NAME_Cosmogenesis_Sphere',
		class: 'pc_asteroid',
		orbit: mega.orbit,
		angle: mega.angle,
		size: 5,
		ring: false,
		home: false,
		parent: mega.parent,
		preftl: null,
		moons: [],
		entity: 'monadic_qerr_entity',
	};
}

export function belt_as_rocks(system: CustomSystem, belt: Belt): boolean {
	const host = belt_host(system, belt);
	return host !== CENTER && (host !== MAIN_STAR || system.star_orbit > 0);
}

function game_layout(system: CustomSystem): CustomSystem {
	const belts: Belt[] = [];
	const bodies: PlacedBody[] = [...system.bodies];
	for (const belt of system.belts) {
		if (!belt_as_rocks(system, belt)) belts.push({ ...belt, parent: CENTER });
		else bodies.push(...belt_bodies(system, belt, belt_host(system, belt)));
	}
	bodies.push(
		...system.megastructures
			.filter((mega) => mega.type === NEEDLE)
			.map(needle_body),
	);
	return {
		...system,
		belts,
		bodies,
		megastructures: system.megastructures.filter(
			(mega) => mega.type !== NEEDLE,
		),
	};
}

function belt_code(belt: Belt, tab: string): string {
	return [
		`${tab}asteroid_belt = {`,
		`${tab}\ttype = ${belt.type}`,
		`${tab}\tradius = ${round(belt.radius)}`,
		`${tab}}`,
	].join('\n');
}

function belt_host(system: CustomSystem, belt: Belt): string {
	if (belt.parent === MAIN_STAR) return MAIN_STAR;
	const host = system.bodies.find((body) => body.id === belt.parent);
	return host?.kind === 'star' ? host.id : CENTER;
}

function star_lines(system: CustomSystem, host: string, tab: string): string[] {
	const orbits = system.bodies
		.filter((body) => body.kind === 'star' && body.parent === host)
		.map((body) => precise(body.orbit))
		.filter((orbit) => orbit > 0);
	return [...new Set(orbits)].map((orbit) =>
		[
			`${tab}orbital_line = {`,
			`${tab}\torbit_distance_from_parent = ${orbit}`,
			`${tab}}`,
		].join('\n'),
	);
}

function orbit_code(
	system: CustomSystem,
	bodies: readonly PlacedBody[],
	host: string,
	tab: string,
	legacy: boolean,
	start = { orbit: 0, angle: 0 },
): string[] {
	let previous = start;
	const lines = system.belts
		.filter((belt) => belt_host(system, belt) === host)
		.toSorted((a, b) => a.radius - b.radius)
		.map((belt) => belt_code(belt, tab));
	const placed = bodies
		.filter((body) => star_host(system, body) === host)
		.map((body) => {
			const spot =
				body.parent === host ?
					{ orbit: round(body.orbit), angle: round(body.angle) }
				:	relative_to(system, host, center_of(system, body.id));
			return {
				...body,
				orbit: precise(spot.orbit),
				angle: precise_angle(spot.angle),
			};
		})
		.toSorted((a, b) => a.orbit - b.orbit || a.angle - b.angle);
	for (const body of placed) {
		lines.push(
			body_code(
				body,
				previous,
				anchored(system, body.id) ? anchor_target(system, body.id) : null,
				tab,
				[
					...star_lines(system, body.id, `${tab}\t`),
					...(body.kind === 'star' ?
						orbit_code(system, bodies, body.id, `${tab}\t`, legacy)
					:	[]),
				],
				legacy,
			),
		);
		previous = { orbit: body.orbit, angle: body.angle };
	}
	return lines;
}

function body_code(
	body: PlacedBody,
	previous: { orbit: number; angle: number },
	target: string | null,
	tab: string,
	satellites: string[],
	legacy: boolean,
): string {
	const lines = [`${tab}planet = {`];
	if (body.name) lines.push(`${tab}\tname = ${quote(body.name)}`);
	lines.push(
		`${tab}\tclass = ${body.class === IDEAL_CLASS ? IDEAL_CLASS : quote(body.class)}`,
		`${tab}\torbit_distance = ${precise(body.orbit - previous.orbit)}`,
		`${tab}\torbit_angle = ${precise_angle(body.angle - previous.angle)}`,
		`${tab}\tsize = ${round(body.size)}`,
		`${tab}\thas_ring = ${body.ring ? 'yes' : 'no'}`,
	);
	if (body.entity) lines.push(`${tab}\tentity = ${quote(body.entity)}`);
	if (target) {
		lines.push(
			`${tab}\tinit_effect = {`,
			`${tab}\t\tsave_event_target_as = ${target}`,
			`${tab}\t}`,
		);
	}
	if (body.kind === 'planet' && body.home) {
		lines.push(
			`${tab}\thome_planet = yes`,
			`${tab}\tstarting_planet = yes`,
			`${tab}\tdeposit_blockers = none`,
			`${tab}\tmodifiers = none`,
			`${tab}\tinit_effect = {`,
			`${tab}\t\tprevent_anomaly = yes`,
			...(body.class === IDEAL_CLASS || legacy ?
				[]
			:	[`${tab}\t\tset_planet_flag = painted_galaxy_changed_pc`]),
			`${tab}\t}`,
			`${tab}\tinit_effect = {`,
			`${tab}\t\tgenerate_empire_home_planet = yes`,
			`${tab}\t}`,
		);
	} else if (body.class === IDEAL_CLASS) {
		lines.push(
			`${tab}\tmodifiers = none`,
			`${tab}\tanomaly = none`,
			`${tab}\tinit_effect = {`,
			`${tab}\t\tprevent_anomaly = yes`,
			`${tab}\t\tset_planet_flag = prescripted_ideal`,
			`${tab}\t}`,
		);
	}
	if (
		body.kind === 'planet' &&
		!body.home &&
		body.preftl &&
		can_host_pre_ftl(body.class)
	) {
		lines.push(...pre_ftl_code(body.preftl, `${tab}\t`));
	}
	let moon_previous = { orbit: 0, angle: 0 };
	for (const moon of sorted_moons(body)) {
		lines.push(moon_code(moon, moon_previous, `${tab}\t`));
		moon_previous = { orbit: moon.orbit, angle: moon.angle };
	}
	lines.push(...satellites, `${tab}}`);
	return lines.join('\n');
}

export function has_home_planet(system: CustomSystem): boolean {
	return system.bodies.some((body) => body.kind === 'planet' && body.home);
}

export function system_code(
	design: CustomSystem,
	resized_rings = false,
	legacy = false,
): string {
	const system = legacy ? design : game_layout(design);
	const home = has_home_planet(system);
	const lines = [
		`${system.key} = {`,
		`\tname = ${quote(system.name || system.key)}`,
		`\tclass = ${quote(system.star_class)}`,
		`\tflags = { ${home && !legacy ? 'empire_home_system ' : ''}stellar_forge_custom_system }`,
	];
	if (home) {
		lines.push(
			`\tinit_effect = {`,
			`\t\tgenerate_home_system_resources = yes`,
			`\t}`,
		);
	}
	const bodies = [...system.bodies, ...ring_bodies(system, resized_rings)];
	const star_orbit = round(system.star_orbit);
	const star_angle = star_orbit === 0 ? 1 : normalize_angle(system.star_angle);
	lines.push(
		`\tplanet = {`,
		`\t\tclass = star`,
		`\t\torbit_distance = ${star_orbit}`,
		`\t\torbit_angle = ${star_angle}`,
		`\t\tsize = ${round(system.star_size)}`,
		`\t\thas_ring = no`,
		...(anchored(system, 'star') ?
			[
				`\t\tinit_effect = {`,
				`\t\t\tsave_event_target_as = ${anchor_target(system, 'star')}`,
				`\t\t}`,
			]
		:	[]),
		...star_lines(system, MAIN_STAR, '\t\t'),
		...orbit_code(system, bodies, MAIN_STAR, '\t\t', legacy),
		`\t}`,
	);
	if (star_orbit > 0) lines.push(`\tchange_orbit = ${-star_orbit}`);
	lines.push(
		...orbit_code(system, bodies, CENTER, '\t', legacy, {
			orbit: 0,
			angle: star_angle,
		}),
	);
	const megas = system.megastructures.flatMap((mega) =>
		megastructure_code(system, mega),
	);
	if (megas.length > 0) lines.push('\tinit_effect = {', ...megas, '\t}');
	lines.push('}');
	return lines.join('\n');
}

function is_complete(mega: Megastructure): boolean {
	return (
		!megastructure_info(mega.type).no_complete &&
		megastructure_stage(mega) === megastructure_final(mega.type)
	);
}

function complete_rings(system: CustomSystem): Megastructure[] {
	return system.megastructures.filter(
		(mega) =>
			is_complete(mega) && megastructure_info(mega.type).placement === 'ring',
	);
}

export function ring_orbits(systems: readonly CustomSystem[]): number[] {
	return systems.flatMap((system) =>
		complete_rings(system).map((mega) => mega.orbit),
	);
}

function ring_bodies(system: CustomSystem, resized: boolean): Body[] {
	return complete_rings(system).flatMap((mega) =>
		Array.from({ length: 12 }, (_, i) => ({
			id: `${mega.id}_${i}`,
			kind: 'planet' as const,
			name: '',
			class: ring_class(RING_PARTS[i % 3]!, mega.orbit, resized),
			orbit: mega.orbit,
			angle: mega.angle + i * 30,
			size: 10,
			ring: false,
			home: false,
			parent: CENTER,
			preftl: null,
			moons: [],
		})),
	);
}

export function habitat_offset(
	system: CustomSystem,
	mega: Megastructure,
): { orbit: number; angle: number } {
	if (mega.offset) return mega.offset;
	const index = system.megastructures
		.filter(
			(other) =>
				is_complete(other) &&
				other.anchor === mega.anchor &&
				other.type === mega.type,
		)
		.findIndex((other) => other.id === mega.id);
	return { orbit: 9.899, angle: (135 + index * 90) % 360 };
}

function habitat_code(
	system: CustomSystem,
	mega: Megastructure,
	target: string,
): string[] {
	if (!mega.complete)
		return [
			`\t\tevent_target:${target} = { set_planet_flag = habitat_build_site }`,
			`\t\tspawn_megastructure = { type = "habitat_central_complex_ruined" coords_from = event_target:${target} }`,
		];
	const offset = habitat_offset(system, mega);
	return [
		`\t\tspawn_planet = {`,
		`\t\t\tclass = "pc_habitat"`,
		`\t\t\tlocation = event_target:${target}`,
		`\t\t\torbit_location = yes`,
		`\t\t\torbit_angle_offset = ${normalize_angle(offset.angle)}`,
		`\t\t\torbit_distance_offset = ${offset.orbit}`,
		`\t\t\tsize = 6`,
		`\t\t\thas_ring = no`,
		`\t\t\tinit_effect = {`,
		`\t\t\t\tset_planet_entity = { entity = "habitat_phase_03_entity" }`,
		`\t\t\t\tclear_blockers = yes`,
		`\t\t\t\tset_planet_flag = megastructure`,
		`\t\t\t\tset_planet_flag = habitat`,
		`\t\t\t\tset_planet_flag = habitat_level_1`,
		`\t\t\t}`,
		`\t\t}`,
		`\t\tevent_target:${target} = { set_planet_flag = has_megastructure }`,
		`\t\tset_star_flag = has_habitat`,
	];
}

function host_flags(
	mega: Megastructure,
	stage: string,
	target: string,
): string[] {
	if (mega.type === 'orbital_ring_ruined')
		return [
			`\t\tevent_target:${target} = { set_planet_flag = ruined_orbital_ring_planet }`,
		];
	if (mega.type === 'dyson_swarm_2')
		return [
			`\t\tevent_target:${target} = { set_planet_flag = has_megastructure }`,
		];
	if (mega.type === 'orbital_arc_furnace_destroyed')
		return stage !== mega.type ?
				[
					`\t\tevent_target:${target} = { set_planet_flag = has_megastructure set_planet_flag = has_arc_furnace set_planet_entity = { entity = invisible_turret_entity } }`,
				]
			:	[`\t\tevent_target:${target} = { set_planet_flag = has_megastructure }`];
	return [];
}

function mega_spot(system: CustomSystem, mega: Megastructure) {
	const center = center_of(system, mega.parent);
	const step = polar(mega.orbit, mega.angle);
	return to_polar(center.x + step.x, center.y + step.y);
}

function megastructure_code(
	system: CustomSystem,
	mega: Megastructure,
): string[] {
	const info = megastructure_info(mega.type);
	const stage = megastructure_stage(mega);
	const complete = is_complete(mega);
	const built = info.no_ruin || stage !== mega.type;
	const type = quote(stage);
	const extra =
		complete && mega.type === 'gateway_ruined' ?
			' init_effect = { activate_gateway = this }'
		:	'';
	const flag =
		built && info.star_flag ? [`\t\tset_star_flag = ${info.star_flag}`] : [];
	if (info.placement === 'ring') {
		if (complete) return [];
		return [0, 90, 180, 270].map(
			(offset) =>
				`\t\tspawn_megastructure = { type = ${type} orbit_angle = ${normalize_angle(mega.angle + offset)} orbit_distance = ${round(mega.orbit)} }`,
		);
	}
	if (
		surrounds_star(mega.type) &&
		mega.anchor === MAIN_STAR &&
		system.star_orbit === 0
	)
		return [`\t\tspawn_megastructure = { type = ${type} }`];
	const has_anchor =
		mega.anchor === 'star' ||
		system.bodies.some((body) => body.id === mega.anchor);
	if (!has_anchor) {
		if (info.placement === 'planet') return [];
		const at =
			mega.parent === CENTER ?
				{ orbit: round(mega.orbit), angle: round(mega.angle) }
			:	mega_spot(system, mega);
		return [
			`\t\tspawn_megastructure = { type = ${type} orbit_angle = ${precise_angle(at.angle)} orbit_distance = ${precise(at.orbit)}${extra} }`,
			...flag,
		];
	}
	const target = anchor_target(system, mega.anchor);
	if (mega.type === 'habitat_central_complex_ruined')
		return habitat_code(system, { ...mega, complete }, target);
	return [
		...host_flags(mega, stage, target),
		`\t\tspawn_megastructure = { type = ${type} planet = event_target:${target}${extra} }`,
		...flag,
	];
}

function data_lines(system: CustomSystem): string {
	const data = JSON.stringify(system).match(/.{1,200}/gsu) ?? [];
	return data.map((part) => `${DATA_PREFIX}${part}|`).join('\n');
}

export function initializers_file(
	systems: readonly CustomSystem[],
	header: string,
	target: 'mod' | 'editor' = 'mod',
): string {
	const blocks = systems.map((system) =>
		target === 'mod' ?
			system_code(system, true)
		:	`${system_code(system)}\n${data_lines(system)}`,
	);
	return `# ${header}\n\n${blocks.join('\n\n')}\n`;
}

export function make_system_key(name: string, taken: Iterable<string>): string {
	const used = new Set(taken);
	const base = `sf_${
		name
			.normalize('NFKD')
			.replace(/[̀-ͯ]/g, '')
			.toLowerCase()
			.replace(/[^a-z0-9]+/g, '_')
			.replace(/^_+|_+$/g, '') || 'system'
	}`;
	let key = base;
	let i = 2;
	while (used.has(key)) key = `${base}_${i++}`;
	return key;
}
