import { Option, Schema } from 'effect';
import {
	CustomSystem,
	type Belt,
	type Body,
	type Moon,
} from '$lib/models/custom_system';
import { parse_entries, tokenize } from '$lib/parse_txt';
import { make_body, make_moon, uid } from './templates';
import {
	CENTER,
	MAIN_STAR,
	center_of,
	descendants,
	relative_to,
} from './orbits';
import { STAR_CLASSES } from './data';
import { DATA_PREFIX, system_code } from './initializers';

type Entries = ReturnType<typeof parse_entries>;

function number_of(value: string | Entries | undefined, fallback = 0): number {
	if (value == null) return fallback;
	if (typeof value === 'string') {
		const parsed = Number.parseFloat(value);
		return Number.isNaN(parsed) ? fallback : parsed;
	}
	const min = value.find((entry) => entry[0] === 'min')?.[1];
	const max = value.find((entry) => entry[0] === 'max')?.[1];
	if (min == null && max == null) return fallback;
	return (number_of(min, 0) + number_of(max ?? min, 0)) / 2;
}

function get(entries: Entries, key: string): string | Entries | undefined {
	return entries.find((entry) => entry[0] === key)?.[1];
}

function text_of(entries: Entries, key: string): string {
	const value = get(entries, key);
	return typeof value === 'string' ? value : '';
}

function clean_name(value: string): string {
	if (!value) return '';
	if (/^NAME_/.test(value)) return value.slice(5).replaceAll('_', ' ');
	return value;
}

const STAR_BODIES = new Set(STAR_CLASSES.map((star) => star.body));

function tenth(value: number): number {
	return Math.round(value * 10) / 10;
}

function turn(value: number): number {
	return tenth(((value % 360) + 360) % 360);
}

function parse_moons(entries: Entries): Moon[] {
	const moons: Moon[] = [];
	let orbit = 0;
	let angle = 0;
	for (const [key, value] of entries) {
		if (key === 'change_orbit') orbit += number_of(value);
		if ((key !== 'moon' && key !== 'planet') || typeof value === 'string')
			continue;
		const count = Math.max(1, Math.round(number_of(get(value, 'count'), 1)));
		for (let i = 0; i < count; i++) {
			orbit += number_of(get(value, 'orbit_distance'), 5);
			angle += number_of(get(value, 'orbit_angle'), 0);
			moons.push(
				make_moon({
					name: clean_name(text_of(value, 'name')),
					class: text_of(value, 'class') || 'pc_barren',
					orbit: Math.round(orbit),
					angle: Math.round(angle),
					size: Math.round(number_of(get(value, 'size'), 5)),
				}),
			);
		}
	}
	return moons;
}

function parse_system(key: string, entries: Entries): CustomSystem {
	const bodies: Body[] = [];
	const belts: Belt[] = [];
	let star_size = 30;
	let star_orbit = 0;
	let star_angle = 0;
	let primary_found = false;
	const lines: { host: string; orbit: number }[] = [];

	const parse_orbits = (list: Entries, parent: string) => {
		let orbit = 0;
		let angle = 0;
		for (const [entry_key, value] of list) {
			if (entry_key === 'change_orbit') {
				orbit += number_of(value);
				continue;
			}
			if (typeof value === 'string') continue;
			if (entry_key === 'orbital_line' && parent !== CENTER) {
				lines.push({
					host: parent,
					orbit: number_of(get(value, 'orbit_distance_from_parent')),
				});
				continue;
			}
			if (entry_key === 'asteroid_belt') {
				belts.push({
					id: uid(),
					type: text_of(value, 'type') || 'rocky_asteroid_belt',
					radius: Math.round(number_of(get(value, 'radius'), 80)),
					parent,
				});
				continue;
			}
			if (entry_key !== 'planet' && (entry_key !== 'moon' || parent === CENTER))
				continue;
			const body_class = text_of(value, 'class');
			const count = Math.max(1, Math.round(number_of(get(value, 'count'), 1)));
			for (let i = 0; i < count; i++) {
				orbit += number_of(get(value, 'orbit_distance'), 0);
				angle += number_of(get(value, 'orbit_angle'), 0);
				if (body_class === 'star' && !primary_found && parent === CENTER) {
					primary_found = true;
					star_size = number_of(get(value, 'size'), 30);
					star_orbit = Math.round(orbit);
					star_angle = star_orbit === 0 ? 0 : turn(angle);
					parse_orbits(value, MAIN_STAR);
					continue;
				}
				const is_star = body_class === 'star' || STAR_BODIES.has(body_class);
				const body = make_body({
					kind: is_star ? 'star' : 'planet',
					name: clean_name(text_of(value, 'name')),
					class: body_class || 'pc_barren',
					orbit: tenth(orbit),
					angle: turn(angle),
					parent,
					size: Math.round(number_of(get(value, 'size'), is_star ? 20 : 12)),
					ring: text_of(value, 'has_ring') === 'yes',
					home:
						text_of(value, 'starting_planet') === 'yes' ||
						text_of(value, 'home_planet') === 'yes',
					moons: is_star ? [] : parse_moons(value),
				});
				bodies.push(body);
				if (is_star) parse_orbits(value, body.id);
				else
					for (const [key, line] of value)
						if (key === 'orbital_line' && typeof line !== 'string')
							lines.push({
								host: body.id,
								orbit: number_of(get(line, 'orbit_distance_from_parent')),
							});
			}
		}
	};
	parse_orbits(entries, CENTER);

	for (const { host, orbit } of lines) {
		const layout = { star_orbit, star_angle, bodies };
		for (const [index, body] of bodies.entries()) {
			if (body.kind !== 'star' || body.parent !== CENTER || body.id === host)
				continue;
			if (descendants(bodies, body.id).has(host)) continue;
			const spot = relative_to(layout, host, center_of(layout, body.id));
			if (Math.abs(spot.orbit - orbit) > 0.3) continue;
			bodies[index] = {
				...body,
				parent: host,
				orbit: tenth(spot.orbit),
				angle: turn(spot.angle),
			};
		}
	}

	const star_class = text_of(entries, 'class');
	return {
		key,
		name: clean_name(text_of(entries, 'name')) || key,
		star_class:
			STAR_CLASSES.some((star) => star.id === star_class) ? star_class : 'sc_g',
		star_size: Math.round(star_size),
		star_orbit,
		star_angle,
		bodies,
		belts,
		megastructures: [],
	};
}

function saved_systems(txt: string): Map<string, CustomSystem> {
	const saved = new Map<string, CustomSystem>();
	const lines = txt.split('\n');
	let data = '';
	for (const line of [...lines, '']) {
		if (line.startsWith(DATA_PREFIX) && line.endsWith('|')) {
			data += line.slice(DATA_PREFIX.length, -1);
			continue;
		}
		if (!data) continue;
		const system = Schema.decodeUnknownOption(Schema.parseJson(CustomSystem))(
			data,
		);
		if (
			Option.isSome(system) &&
			(txt.includes(system_code(system.value)) ||
				txt.includes(system_code(system.value, false, true)))
		)
			saved.set(system.value.key, system.value);
		data = '';
	}
	return saved;
}

export function import_initializers(txt: string): CustomSystem[] {
	const saved = saved_systems(txt.replaceAll('\r\n', '\n'));
	const entries = parse_entries(tokenize(txt));
	return entries
		.filter(
			(entry): entry is [string, Entries] =>
				Array.isArray(entry[1]) &&
				entry[1].some((child) => child[0] === 'planet'),
		)
		.map(([key, value]) => saved.get(key) ?? parse_system(key, value));
}
