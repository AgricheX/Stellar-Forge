import type { Body, CustomSystem } from '$lib/models/custom_system';

export const CENTER = '';
export const MAIN_STAR = 'star';

type Point = { x: number; y: number };
type Layout = Pick<CustomSystem, 'star_orbit' | 'star_angle' | 'bodies'>;

export function polar(orbit: number, angle: number): Point {
	const radians = (angle * Math.PI) / 180;
	return { x: Math.cos(radians) * orbit, y: Math.sin(radians) * orbit };
}

export function to_polar(x: number, y: number) {
	const angle = (Math.atan2(y, x) * 180) / Math.PI;
	return { orbit: Math.hypot(x, y), angle: angle < 0 ? angle + 360 : angle };
}

export function center_of(system: Layout, id: string): Point {
	const spot = { x: 0, y: 0 };
	const seen = new Set<string>();
	let next = id;
	while (next !== CENTER && !seen.has(next)) {
		seen.add(next);
		if (next === MAIN_STAR) {
			const star = polar(system.star_orbit, system.star_angle);
			return { x: spot.x + star.x, y: spot.y + star.y };
		}
		const body = system.bodies.find((b) => b.id === next);
		if (!body) break;
		const step = polar(body.orbit, body.angle);
		spot.x += step.x;
		spot.y += step.y;
		next = body.parent;
	}
	return spot;
}

export function relative_to(system: Layout, id: string, point: Point) {
	const center = center_of(system, id);
	return to_polar(point.x - center.x, point.y - center.y);
}

export function descendants(
	bodies: readonly Pick<Body, 'id' | 'parent'>[],
	id: string,
): Set<string> {
	const found = new Set<string>();
	const queue = [id];
	while (queue.length > 0) {
		const parent = queue.pop();
		for (const body of bodies) {
			if (body.parent !== parent || body.id === id || found.has(body.id))
				continue;
			found.add(body.id);
			queue.push(body.id);
		}
	}
	return found;
}

export function star_host(system: Layout, body: Body): string {
	if (body.kind === 'star') return CENTER;
	let parent = body.parent;
	const seen = new Set<string>();
	while (parent !== CENTER && parent !== MAIN_STAR && !seen.has(parent)) {
		seen.add(parent);
		const host = system.bodies.find((b) => b.id === parent);
		if (!host) return CENTER;
		if (host.kind === 'star') return host.id;
		parent = host.parent;
	}
	return seen.has(parent) ? CENTER : parent;
}

export const MAX_REACH = 500;

export function system_reach(
	system: Pick<
		CustomSystem,
		'star_orbit' | 'star_angle' | 'bodies' | 'belts' | 'megastructures'
	>,
): number {
	const distance = (id: string) => {
		const spot = center_of(system, id);
		return Math.hypot(spot.x, spot.y);
	};
	return Math.round(
		Math.max(
			system.star_orbit,
			...system.bodies.map((body) => distance(body.id)),
			...system.belts.map((belt) => distance(belt.parent) + belt.radius),
			...system.megastructures
				.filter((mega) => !mega.anchor)
				.map((mega) => {
					const center = center_of(system, mega.parent);
					const step = polar(mega.orbit, mega.angle);
					return Math.hypot(center.x + step.x, center.y + step.y);
				}),
		),
	);
}
