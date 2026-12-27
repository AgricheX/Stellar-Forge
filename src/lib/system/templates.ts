import type {
	Body,
	CustomSystem,
	Moon,
	PreFtl,
} from '$lib/models/custom_system';
import {
	BELT_TYPES,
	IDEAL_CLASS,
	MEGASTRUCTURE_TYPES,
	PLANET_CLASSES,
	STAR_BODY_CLASSES,
	STAR_CLASSES,
	megastructure_final,
	megastructure_stages,
	planet_info,
} from './data';
import { has_shade } from './art';
import { CENTER, MAIN_STAR, center_of } from './orbits';
import {
	AUTHORITIES,
	PRE_FTL_AGES,
	PRE_FTL_ORIGINS,
	authority_allowed,
	can_host_pre_ftl,
	ethic_choices,
	ethic_points,
	make_pre_ftl,
} from './preftl';

export function uid(): string {
	return Math.random().toString(36).slice(2, 10);
}

export function make_body(partial: Partial<Body> = {}): Body {
	return {
		id: uid(),
		kind: 'planet',
		name: '',
		class: 'pc_barren',
		orbit: 60,
		angle: 0,
		size: 12,
		ring: false,
		home: false,
		parent: '',
		preftl: null,
		moons: [],
		...partial,
	};
}

export function make_moon(partial: Partial<Moon> = {}): Moon {
	return {
		id: uid(),
		name: '',
		class: 'pc_barren',
		orbit: 6,
		angle: 0,
		size: 5,
		preftl: null,
		...partial,
	};
}

export function blank_system(name: string, key: string): CustomSystem {
	return {
		key,
		name,
		star_class: 'sc_g',
		star_size: 30,
		star_orbit: 0,
		star_angle: 0,
		belts: [],
		megastructures: [],
		bodies: [
			make_body({ class: 'pc_molten', orbit: 40, angle: 30, size: 8 }),
			make_body({
				class: 'pc_continental',
				orbit: 70,
				angle: 140,
				size: 16,
				moons: [make_moon({ orbit: 6, angle: 60, size: 4 })],
			}),
			make_body({
				class: 'pc_gas_giant',
				orbit: 115,
				angle: 250,
				size: 28,
				ring: true,
			}),
		],
	};
}

export function home_system(name: string, key: string): CustomSystem {
	return {
		key,
		name,
		star_class: 'sc_g',
		star_size: 30,
		star_orbit: 0,
		star_angle: 0,
		belts: [
			{ id: uid(), type: 'rocky_asteroid_belt', radius: 100, parent: '' },
		],
		megastructures: [],
		bodies: [
			make_body({ class: 'pc_molten', orbit: 35, angle: 20, size: 7 }),
			make_body({ class: 'pc_barren', orbit: 55, angle: 200, size: 10 }),
			make_body({
				name: '',
				class: IDEAL_CLASS,
				orbit: 78,
				angle: 110,
				size: 22,
				home: true,
				moons: [make_moon({ orbit: 7, angle: 45, size: 5 })],
			}),
			make_body({
				class: 'pc_gas_giant',
				orbit: 130,
				angle: 300,
				size: 30,
				ring: true,
			}),
			make_body({ class: 'pc_frozen', orbit: 165, angle: 70, size: 12 }),
		],
	};
}

type Rng = () => number;
type Editable<T> = { -readonly [K in keyof T]: T[K] };

function random_pre_ftl(rng: Rng): PreFtl {
	const pick = <T>(items: readonly T[]): T =>
		items[Math.floor(rng() * items.length)]!;
	const result: Editable<PreFtl> = make_pre_ftl();
	if (rng() < 0.7) result.age = pick(PRE_FTL_AGES).id;
	const roll = rng();
	if (roll < 0.15) return { ...result, hive: true };
	if (roll < 0.7) {
		const ethics: string[] = [];
		while (ethic_points(ethics) < 3)
			ethics.push(pick(ethic_choices(ethics, -1)).id);
		result.ethics = ethics;
		result.authority = pick(
			AUTHORITIES.filter((a) => authority_allowed(a.id, ethics)),
		).id;
	}
	if (rng() < 0.3) result.origin = pick(PRE_FTL_ORIGINS).id;
	return result;
}

function random_megastructures(system: CustomSystem, rng: Rng) {
	const pick = <T>(items: readonly T[]): T =>
		items[Math.floor(rng() * items.length)]!;
	const result: CustomSystem['megastructures'][number][] = [];
	const quiet = system.bodies.filter(
		(b) => !b.home && !b.preftl && !b.moons.some((m) => m.preftl),
	);
	const spots = system.bodies.map((b) => center_of(system, b.id));
	const outer = Math.max(
		60,
		...spots.map((s) => Math.hypot(s.x, s.y)),
		...system.belts.map((b) => b.radius),
	);
	const shared_center =
		system.star_orbit === 0 && system.bodies.every((b) => b.parent === CENTER);
	const free_spot = () => {
		for (let i = 0; i < 60; i++) {
			const orbit = Math.round(45 + rng() * (outer - 15));
			const angle = Math.round(rng() * 359);
			const x = Math.cos((angle * Math.PI) / 180) * orbit;
			const y = Math.sin((angle * Math.PI) / 180) * orbit;
			if (spots.some((s) => Math.hypot(s.x - x, s.y - y) < 24)) continue;
			spots.push({ x, y });
			return { orbit, angle };
		}
		return null;
	};
	const count = 1 + Math.floor(rng() * 3);
	for (let i = 0; i < count; i++) {
		const options = MEGASTRUCTURE_TYPES.flatMap((info) => {
			if (info.group === 'endgame' || result.some((m) => m.type === info.id))
				return [];
			if (info.placement === 'ring' && !shared_center) return [];
			if (
				info.id.startsWith('dyson_') &&
				result.some((m) => m.type.startsWith('dyson_'))
			)
				return [];
			if (info.placement === 'free' || info.placement === 'ring')
				return [{ info, anchors: [''] }];
			const anchors = [
				...(info.placement === 'planet' ?
					[]
				:	[{ id: 'star', class: system.star_class, kind: 'star' }]),
				...quiet.filter((b) =>
					info.placement === 'planet' ? b.kind === 'planet' : b.kind === 'star',
				),
			]
				.filter(
					(a) =>
						(info.needs ?
							info.needs.includes(a.class)
						:	!a.class.endsWith('black_hole') &&
							!a.class.endsWith('asteroid')) &&
						!result.some((m) => m.anchor === a.id),
				)
				.map((a) => a.id);
			return anchors.length > 0 ? [{ info, anchors }] : [];
		});
		if (options.length === 0) break;
		const { info, anchors } = pick(options);
		const spot =
			info.placement === 'ring' ? { orbit: outer + 30, angle: 0 }
			: info.placement === 'free' ? free_spot()
			: { orbit: outer + 30, angle: 0 };
		if (!spot) continue;
		const roll = rng();
		const stages = megastructure_stages(info.id);
		const stage =
			roll < 0.4 ? stages[0]!
			: roll < 0.7 ? stages.at(-1)!
			: pick(stages);
		result.push({
			id: uid(),
			type: info.id,
			...spot,
			anchor: pick(anchors),
			parent: '',
			complete: !info.no_complete && stage === megastructure_final(info.id),
			stage,
			offset: null,
		});
	}
	return result;
}

const COLD_CLASSES = [
	'pc_gas_giant',
	'pc_frozen',
	'pc_barren_cold',
	'pc_ice_asteroid',
	'pc_arctic',
	'pc_tundra',
	'pc_alpine',
];
const HOT_CLASSES = [
	'pc_molten',
	'pc_barren',
	'pc_toxic',
	'pc_desert',
	'pc_arid',
	'pc_savannah',
];
const MOON_CLASSES = [
	'pc_barren',
	'pc_frozen',
	'pc_molten',
	'pc_toxic',
	'pc_barren_cold',
];
const ASTEROID_CLASSES = [
	'pc_asteroid',
	'pc_ice_asteroid',
	'pc_crystal_asteroid',
];

export function random_system(
	name: string,
	key: string,
	home = false,
	rng: Rng = Math.random,
): CustomSystem {
	const pick = <T>(items: readonly T[]): T =>
		items[Math.floor(rng() * items.length)]!;
	const between = (min: number, max: number) => min + rng() * (max - min);
	const angle = () => Math.round(between(0, 359));
	const star = pick(STAR_CLASSES);
	let star_size = Math.round(between(22, 40));
	let star_orbit = 0;
	let star_angle = 0;
	const count = 2 + Math.floor(rng() * 7);
	const companion_at = rng() < 0.25 ? Math.floor(rng() * count) : -1;
	const swarm_at = rng() < 0.2 ? Math.floor(rng() * count) : -1;
	const habitable = PLANET_CLASSES.filter((p) => p.group === 'habitable');
	const special = PLANET_CLASSES.filter((p) => p.group === 'special');
	const bodies: Editable<Body>[] = [];
	const belts: Editable<CustomSystem['belts'][number]>[] = [];
	let orbit = between(30, 45);

	const make_moons = (planet_class: string, size: number) => {
		const giant = planet_class === 'pc_gas_giant';
		const moon_count =
			giant ? Math.floor(rng() * 5)
			: rng() < 0.35 ? 1 + Math.floor(rng() * 2)
			: 0;
		const moons: Moon[] = [];
		let moon_orbit = size * 0.2 + between(3, 5);
		for (let m = 0; m < moon_count; m++) {
			const living = rng() < (giant ? 0.2 : 0.06);
			moons.push(
				make_moon({
					class: living ? pick(habitable).id : pick(MOON_CLASSES),
					orbit: Math.round(moon_orbit),
					angle: angle(),
					size: Math.round(living ? between(8, 12) : between(3, 7)),
				}),
			);
			moon_orbit += between(3, 6);
		}
		return moons;
	};

	const add_planet = (
		planet_class: string,
		at: number,
		turn: number,
		parent = CENTER,
	) => {
		const size = Math.max(
			2,
			Math.round(planet_info(planet_class).size * between(0.75, 1.25)),
		);
		const asteroid = !has_shade(planet_class);
		bodies.push(
			make_body({
				class: planet_class,
				orbit: Math.round(at),
				angle: turn,
				parent,
				size,
				ring:
					!asteroid && rng() < (planet_class === 'pc_gas_giant' ? 0.45 : 0.1),
				moons: asteroid ? [] : make_moons(planet_class, size),
			}),
		);
	};

	for (let i = 0; i < count; i++) {
		if (i === companion_at) {
			orbit += 15;
			bodies.push(
				make_body({
					kind: 'star',
					class: pick(STAR_BODY_CLASSES).id,
					orbit: Math.round(orbit),
					angle: angle(),
					size: Math.round(between(12, 20)),
				}),
			);
			orbit += between(35, 50);
			continue;
		}
		if (i === swarm_at) {
			const amount = Math.min(
				8 + Math.floor(rng() * 17),
				Math.floor((orbit * 2 * Math.PI) / 16),
			);
			const planet_class = pick(ASTEROID_CLASSES);
			const start = angle();
			for (let n = 0; n < amount; n++)
				add_planet(
					planet_class,
					orbit,
					Math.round(start + (n * 360) / amount) % 360,
				);
			orbit += between(18, 30);
			continue;
		}
		const pool = PLANET_CLASSES.filter((p) =>
			orbit > 110 ? COLD_CLASSES.includes(p.id)
			: orbit < 50 ? HOT_CLASSES.includes(p.id)
			: p.group !== 'special',
		);
		const start = angle();
		const shared = orbit > 50 && rng() < 0.12 ? 2 + Math.floor(rng() * 2) : 1;
		for (let n = 0; n < shared; n++)
			add_planet(
				rng() < 0.12 ? pick(special).id : pick(pool).id,
				orbit,
				Math.round(start + (n * 360) / shared) % 360,
			);
		orbit += between(20, 40);
		if (belts.length < 2 && rng() < 0.18) {
			belts.push({
				id: uid(),
				type: pick(BELT_TYPES).id,
				radius: Math.round(orbit - 5),
				parent: '',
			});
			orbit += 18;
		}
	}

	const companion = bodies.find((b) => b.kind === 'star');
	const layout = rng();
	if (companion && layout < 0.6) {
		const inner = Math.max(
			star_size,
			...bodies.filter((b) => b !== companion).map((b) => b.orbit),
			...belts.map((b) => b.radius),
		);
		const stars = [companion];
		if (rng() < 0.4) {
			const third = make_body({
				kind: 'star',
				class: pick(STAR_BODY_CLASSES).id,
				size: Math.round(between(12, 20)),
			});
			stars.push(third);
			bodies.push(third);
		}
		let widest = 0;
		for (const sun of stars) {
			const amount = 1 + Math.floor(rng() * 4);
			let step = between(28, 36);
			for (let n = 0; n < amount; n++) {
				add_planet(
					rng() < 0.12 ? pick(special).id
					: step < 60 ?
						pick(PLANET_CLASSES.filter((p) => p.group !== 'special')).id
					:	pick(COLD_CLASSES),
					step,
					angle(),
					sun.id,
				);
				widest = Math.max(widest, step);
				step += between(18, 28);
			}
			if (rng() < 0.2) {
				belts.push({
					id: uid(),
					type: pick(BELT_TYPES).id,
					radius: Math.round(step),
					parent: sun.id,
				});
				widest = Math.max(widest, step);
			}
		}
		const start = angle();
		stars.forEach((sun, n) => {
			sun.orbit = Math.round(inner + widest + between(35, 60));
			sun.angle = Math.round(start + n * between(120, 240)) % 360;
		});
	} else if (companion && layout < 0.8) {
		star_size = Math.min(star_size, 24);
		star_orbit = 15;
		star_angle = angle();
		for (const body of bodies) body.orbit += 15;
		for (const belt of belts) belt.radius += 15;
		companion.orbit = 15;
		companion.angle = (star_angle + 180) % 360;
	} else if (companion) {
		companion.parent = MAIN_STAR;
	}

	if (home) {
		const planets = bodies.filter(
			(b) => b.kind === 'planet' && !b.class.endsWith('asteroid'),
		);
		const world: Editable<Body> =
			planets.find((b) => b.orbit >= 55) ??
			planets.at(-1) ??
			make_body({ orbit: Math.round(orbit), angle: angle() });
		if (!bodies.includes(world)) bodies.push(world);
		world.home = true;
		world.class = IDEAL_CLASS;
		world.size = Math.round(between(20, 25));
	}

	if (rng() < 0.35) {
		const hosts = bodies.flatMap((b): Editable<Body | Moon>[] => [
			...(b.kind === 'planet' && !b.home && can_host_pre_ftl(b.class) ?
				[b]
			:	[]),
			...b.moons.filter((m) => can_host_pre_ftl(m.class)),
		]);
		if (hosts.length > 0) pick(hosts).preftl = random_pre_ftl(rng);
	}

	const system: CustomSystem = {
		key,
		name,
		star_class: star.id,
		star_size,
		star_orbit,
		star_angle,
		bodies,
		belts,
		megastructures: [],
	};
	return rng() < 0.5 ?
			{ ...system, megastructures: random_megastructures(system, rng) }
		:	system;
}

export function clone_system(system: CustomSystem): CustomSystem {
	return JSON.parse(JSON.stringify(system)) as CustomSystem;
}
