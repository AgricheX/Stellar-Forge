import type {
	Body,
	CustomSystem,
	Megastructure,
	Moon,
} from '$lib/models/custom_system';
import { IDEAL_CLASS, megastructure_info } from './data';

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
			!(mega.type === 'dyson_sphere_ruined' && anchor === 'star'),
	);
}

function body_code(
	body: Body,
	previous: { orbit: number; angle: number },
	target: string | null,
): string {
	const tab = '\t';
	const lines = [`${tab}planet = {`];
	if (body.name) lines.push(`${tab}\tname = ${quote(body.name)}`);
	lines.push(
		`${tab}\tclass = ${body.class === IDEAL_CLASS ? IDEAL_CLASS : quote(body.class)}`,
		`${tab}\torbit_distance = ${round(body.orbit - previous.orbit)}`,
		`${tab}\torbit_angle = ${normalize_angle(body.angle - previous.angle)}`,
		`${tab}\tsize = ${round(body.size)}`,
		`${tab}\thas_ring = ${body.ring ? 'yes' : 'no'}`,
	);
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
	let moon_previous = { orbit: 0, angle: 0 };
	for (const moon of sorted_moons(body)) {
		lines.push(moon_code(moon, moon_previous, `${tab}\t`));
		moon_previous = { orbit: moon.orbit, angle: moon.angle };
	}
	lines.push(`${tab}}`);
	return lines.join('\n');
}

export function has_home_planet(system: CustomSystem): boolean {
	return system.bodies.some((body) => body.kind === 'planet' && body.home);
}

export function system_code(system: CustomSystem): string {
	const lines = [
		`${system.key} = {`,
		`\tname = ${quote(system.name || system.key)}`,
		`\tclass = ${quote(system.star_class)}`,
		`\tflags = { stellar_forge_custom_system }`,
	];
	if (has_home_planet(system)) {
		lines.push(
			`\tinit_effect = {`,
			`\t\tgenerate_home_system_resources = yes`,
			`\t}`,
		);
	}
	lines.push(
		`\tplanet = {`,
		`\t\tclass = star`,
		`\t\torbit_distance = 0`,
		`\t\torbit_angle = 1`,
		`\t\tsize = ${round(system.star_size)}`,
		`\t\thas_ring = no`,
		...(anchored(system, 'star') ?
			[
				`\t\tinit_effect = {`,
				`\t\t\tsave_event_target_as = ${anchor_target(system, 'star')}`,
				`\t\t}`,
			]
		:	[]),
		`\t}`,
	);
	for (const belt of system.belts.toSorted((a, b) => a.radius - b.radius)) {
		lines.push(
			`\tasteroid_belt = {`,
			`\t\ttype = ${belt.type}`,
			`\t\tradius = ${round(belt.radius)}`,
			`\t}`,
		);
	}
	let previous = { orbit: 0, angle: 0 };
	const all_bodies = [...system.bodies, ...ring_bodies(system)].toSorted(
		(a, b) => a.orbit - b.orbit || a.angle - b.angle,
	);
	for (const body of all_bodies) {
		lines.push(
			body_code(
				body,
				previous,
				anchored(system, body.id) ? anchor_target(system, body.id) : null,
			),
		);
		previous = { orbit: body.orbit, angle: body.angle };
	}
	const megas = system.megastructures.flatMap((mega) =>
		megastructure_code(system, mega),
	);
	if (megas.length > 0) lines.push('\tinit_effect = {', ...megas, '\t}');
	lines.push('}');
	return lines.join('\n');
}

function complete_type(type: string): string {
	return type.replace(/_ruined$/, '_restored');
}

function ring_bodies(system: CustomSystem): Body[] {
	return system.megastructures
		.filter(
			(mega) =>
				mega.complete && megastructure_info(mega.type).placement === 'ring',
		)
		.flatMap((mega) =>
			Array.from({ length: 12 }, (_, i) => ({
				id: `${mega.id}_${i}`,
				kind: 'planet' as const,
				name: '',
				class: [
					'pc_ringworld_tech',
					'pc_ringworld_seam',
					'pc_ringworld_habitable',
				][i % 3]!,
				orbit: mega.orbit,
				angle: mega.angle + i * 30,
				size: 10,
				ring: false,
				home: false,
				moons: [],
			})),
		);
}

function megastructure_code(
	system: CustomSystem,
	mega: Megastructure,
): string[] {
	const info = megastructure_info(mega.type);
	const type = quote(mega.complete ? complete_type(mega.type) : mega.type);
	const extra =
		mega.complete && mega.type === 'gateway_ruined' ?
			' init_effect = { activate_gateway = this }'
		:	'';
	const flag =
		mega.complete && info.star_flag ?
			[`\t\tset_star_flag = ${info.star_flag}`]
		:	[];
	if (info.placement === 'ring') {
		if (mega.complete) return [];
		return [0, 90, 180, 270].map(
			(offset) =>
				`\t\tspawn_megastructure = { type = ${type} orbit_angle = ${normalize_angle(mega.angle + offset)} orbit_distance = ${round(mega.orbit)} }`,
		);
	}
	if (mega.type === 'dyson_sphere_ruined' && mega.anchor === 'star')
		return [`\t\tspawn_megastructure = { type = ${type} }`];
	const has_anchor =
		mega.anchor === 'star' ||
		system.bodies.some((body) => body.id === mega.anchor);
	if (has_anchor)
		return [
			`\t\tspawn_megastructure = { type = ${type} location = event_target:${anchor_target(system, mega.anchor)}${extra} }`,
			...flag,
		];
	return [
		`\t\tspawn_megastructure = { type = ${type} orbit_angle = ${normalize_angle(mega.angle)} orbit_distance = ${round(mega.orbit)}${extra} }`,
		...flag,
	];
}

export function initializers_file(
	systems: readonly CustomSystem[],
	header: string,
): string {
	return `\ufeff# ${header}\n\n${systems.map(system_code).join('\n\n')}\n`;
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
