<script lang="ts">
	import Modal from '$lib/components/modal.svelte';
	import { Icons } from '$lib/components/icons';
	import { get_editor } from '$lib/editor.svelte';
	import { asset } from '$app/paths';
	import { t } from '$lib/i18n/index.svelte';
	import { ui } from '$lib/ui.svelte';
	import { toaster } from '$lib/toaster';
	import { download_blob } from '$lib/blob';
	import { Action } from '$lib/models/action';
	import { SolarSystem, SolarSystemId } from '$lib/models/solar_system';
	import type { CustomSystem } from '$lib/models/custom_system';
	import {
		BELT_TYPES,
		IDEAL_CLASS,
		MEGASTRUCTURE_TYPES,
		megastructure_final,
		megastructure_info,
		surrounds_star,
		megastructure_stage,
		megastructure_stages,
		PLANET_CLASSES,
		STAR_BODY_CLASSES,
		STAR_CLASSES,
		planet_info,
		star_info,
	} from '$lib/system/data';
	import {
		blank_system,
		clone_system,
		home_system,
		make_body,
		make_moon,
		random_system,
		uid,
	} from '$lib/system/templates';
	import {
		habitat_offset,
		has_home_planet,
		belt_as_rocks,
		initializers_file,
		make_system_key,
		system_code,
	} from '$lib/system/initializers';
	import {
		CENTER,
		MAIN_STAR,
		MAX_REACH,
		center_of,
		descendants,
		polar,
		relative_to,
		system_reach,
		to_polar,
	} from '$lib/system/orbits';
	import { import_initializers } from '$lib/system/import';
	import { can_host_pre_ftl } from '$lib/system/preftl';
	import type { PreFtl } from '$lib/models/custom_system';
	import PreFtlEditor from './pre_ftl_editor.svelte';
	import SceneBanner from '$lib/components/scene_banner.svelte';
	import DlcWarning from './dlc_warning.svelte';
	import {
		belt_rocks,
		belt_scene,
		has_shade,
		megastructure_scene,
		megastructure_sprite,
		planet_icon,
		planet_scene,
		planet_sprite,
		star_scale,
		star_scene,
		star_sprite,
	} from '$lib/system/art';
	import { untrack } from 'svelte';
	import { Option } from 'effect';

	type Draft = {
		key: string;
		name: string;
		star_class: string;
		star_size: number;
		star_orbit: number;
		star_angle: number;
		bodies: {
			id: string;
			kind: 'star' | 'planet';
			name: string;
			class: string;
			orbit: number;
			angle: number;
			size: number;
			ring: boolean;
			home: boolean;
			parent: string;
			preftl: PreFtl | null;
			moons: {
				id: string;
				name: string;
				class: string;
				orbit: number;
				angle: number;
				size: number;
				preftl: PreFtl | null;
			}[];
		}[];
		belts: { id: string; type: string; radius: number; parent: string }[];
		megastructures: {
			id: string;
			type: string;
			orbit: number;
			angle: number;
			anchor: string;
			parent: string;
			complete: boolean;
			stage: string;
			offset: { orbit: number; angle: number } | null;
		}[];
	};
	type Kind = 'body' | 'belt' | 'mega' | 'star';

	const editor = get_editor();
	const project = $derived(editor().project);
	const open = $derived(ui.panel === 'system');

	let systems = $state<Draft[]>([]);
	let current_key = $state<string | null>(null);
	let selected = $state<{ kind: Kind; id: string } | null>(null);
	let group = $state<{ kind: Kind; id: string }[]>([]);
	let view_zoom = $state(1);
	let fit_radius = $state(140);
	let pan = $state({ x: 0, y: 0 });
	let pan_keys = $state<string[]>([]);
	let fingers: { id: number; x: number; y: number }[] = [];
	const coarse = matchMedia('(pointer: coarse)').matches;
	let show_code = $state(false);
	let dragging = $state<{ kind: Kind | 'moon'; id: string } | null>(null);
	let drag_start: { x: number; y: number } | null = null;
	let drag_point = $state<{ x: number; y: number } | null>(null);
	let svg = $state<SVGSVGElement>();
	let file_input = $state<HTMLInputElement>();
	let commit_timer: ReturnType<typeof setTimeout> | null = null;
	let was_open = false;
	let last_committed = '[]';
	let last_commit: Promise<void> = Promise.resolve();
	let undo_left = 0;
	let redo_left = 0;
	let stepping = false;

	const current = $derived(
		systems.find((system) => system.key === current_key) ?? systems[0],
	);
	const reach = $derived(current ? system_reach(current as CustomSystem) : 0);
	const picks = $derived.by(() => {
		const main = selected;
		if (!main) return [];
		return group.some((item) => item.id === main.id) ? group : [main];
	});
	const selected_body = $derived(
		selected?.kind === 'body' ?
			current?.bodies.find((body) => body.id === selected?.id)
		:	undefined,
	);
	const selected_belt = $derived(
		selected?.kind === 'belt' ?
			current?.belts.find((belt) => belt.id === selected?.id)
		:	undefined,
	);
	const selected_mega = $derived(
		selected?.kind === 'mega' ?
			current?.megastructures.find((mega) => mega.id === selected?.id)
		:	undefined,
	);
	const assign_target = $derived(
		ui.system_assign == null ?
			Option.none()
		:	project.get_solar_system(SolarSystemId.make(ui.system_assign)),
	);

	function to_draft(system: CustomSystem): Draft {
		return clone_system(system) as Draft;
	}

	function load_systems() {
		systems = editor().project.custom_systems.map(to_draft);
		last_committed = JSON.stringify($state.snapshot(systems));
	}

	$effect(() => {
		if (open && !was_open) {
			load_systems();
			undo_left = 0;
			redo_left = 0;
			pan_keys = [];
			current_key =
				ui.system_focus && systems.some((s) => s.key === ui.system_focus) ?
					ui.system_focus
				:	(systems[0]?.key ?? null);
			untrack(reset_view);
			selected = null;
			show_code = false;
		}
		if (!open && was_open) flush();
		was_open = open;
	});

	function usage_count(key: string): number {
		return project.solar_systems.filter((system) =>
			system.initializer.pipe(Option.contains(key)),
		).length;
	}

	function schedule_commit() {
		if (commit_timer) clearTimeout(commit_timer);
		commit_timer = setTimeout(flush, 400);
	}

	function flush(extra: Action[] = []) {
		if (commit_timer) {
			clearTimeout(commit_timer);
			commit_timer = null;
		}
		const new_value = $state.snapshot(systems) as CustomSystem[];
		const serialized = JSON.stringify(new_value);
		if (serialized === last_committed && extra.length === 0) return;
		const old_value = JSON.parse(last_committed) as CustomSystem[];
		last_committed = serialized;
		last_commit = editor()
			.apply_actions([
				new Action.SetCustomSystemsAction({ old_value, new_value }),
				...extra,
			])
			.then(() => {
				undo_left += 1;
				redo_left = 0;
			});
	}

	async function step_history(direction: 'undo' | 'redo') {
		if (stepping || dragging) return;
		stepping = true;
		try {
			flush();
			await last_commit;
			if (direction === 'undo') {
				if (undo_left === 0) return;
				await editor().undo();
				undo_left -= 1;
				redo_left += 1;
			} else {
				if (redo_left === 0) return;
				await editor().redo();
				redo_left -= 1;
				undo_left += 1;
			}
			const index = systems.findIndex((s) => s.key === current_key);
			load_systems();
			if (!systems.some((s) => s.key === current_key))
				current_key =
					systems[Math.min(Math.max(index, 0), systems.length - 1)]?.key ??
					null;
		} finally {
			stepping = false;
		}
	}

	function update_assignments(
		old_key: string,
		new_key: string | null,
	): Action[] {
		return editor()
			.project.solar_systems.filter((system) =>
				system.initializer.pipe(Option.contains(old_key)),
			)
			.map(
				(system) =>
					new Action.UpdateSolarSystemAction({
						old_value: system,
						new_value: new SolarSystem({
							...system,
							locked: false,
							initializer:
								new_key == null ? Option.none() : Option.some(new_key),
						}),
					}),
			);
	}

	function add_system(kind: 'blank' | 'home' | 'random') {
		const name =
			kind === 'home' ? t('Home System')
			: kind === 'random' ? t('Random System')
			: t('New System');
		const key = make_system_key(
			`${name} ${systems.length + 1}`,
			systems.map((s) => s.key),
		);
		const system =
			kind === 'home' ? home_system(name, key)
			: kind === 'random' ? random_system(name, key)
			: blank_system(name, key);
		systems.push(to_draft(system));
		current_key = key;
		reset_view();
		selected = null;
		schedule_commit();
	}

	function duplicate_system() {
		if (!current) return;
		const copy = to_draft(current as CustomSystem);
		copy.name = `${current.name} 2`;
		copy.key = make_system_key(
			copy.name,
			systems.map((s) => s.key),
		);
		for (const body of copy.bodies) body.id = uid();
		for (const belt of copy.belts) belt.id = uid();
		for (const mega of copy.megastructures) {
			const body_index = current.bodies.findIndex((b) => b.id === mega.anchor);
			mega.id = uid();
			if (body_index >= 0) mega.anchor = copy.bodies[body_index]?.id ?? '';
		}
		for (const item of [
			...copy.bodies,
			...copy.belts,
			...copy.megastructures,
		]) {
			const host = current.bodies.findIndex((b) => b.id === item.parent);
			if (host >= 0) item.parent = copy.bodies[host]?.id ?? CENTER;
		}
		systems.push(copy);
		current_key = copy.key;
		reset_view();
		schedule_commit();
	}

	function delete_system() {
		if (!current) return;
		const key = current.key;
		const used = usage_count(key);
		if (
			used > 0 &&
			!confirm(
				t('{n} systems on the map use this design. Delete it anyway?', {
					n: used,
				}),
			)
		)
			return;
		systems = systems.filter((s) => s.key !== key);
		current_key = systems[0]?.key ?? null;
		reset_view();
		selected = null;
		flush(update_assignments(key, null));
	}

	function reroll() {
		if (!current) return;
		const fresh = to_draft(
			random_system(
				current.name,
				current.key,
				current.bodies.some((b) => b.home),
			),
		);
		current.star_class = fresh.star_class;
		current.star_size = fresh.star_size;
		current.star_orbit = fresh.star_orbit;
		current.star_angle = fresh.star_angle;
		current.bodies = fresh.bodies;
		current.belts = fresh.belts;
		current.megastructures = fresh.megastructures;
		reset_view();
		selected = null;
		schedule_commit();
	}

	function rename_key(value: string) {
		if (!current) return;
		const old_key = current.key;
		const cleaned = value
			.toLowerCase()
			.replace(/[^a-z0-9_]+/g, '_')
			.replace(/^_+|_+$/g, '');
		if (!cleaned || cleaned === old_key) return;
		const new_key = make_system_key(
			cleaned.replace(/^sf_/, ''),
			systems.filter((s) => s !== current).map((s) => s.key),
		);
		current.key = new_key;
		current_key = new_key;
		flush(update_assignments(old_key, new_key));
	}

	function host_size(id: string) {
		if (id === CENTER)
			return current ? current.star_orbit + current.star_size : 0;
		if (id === MAIN_STAR) return current?.star_size ?? 0;
		return current?.bodies.find((b) => b.id === id)?.size ?? 0;
	}

	function outer_orbit(parent: string) {
		if (!current) return 0;
		return Math.max(
			host_size(parent) + 10,
			...current.bodies
				.filter(
					(b) =>
						b.parent === parent && (parent !== CENTER || b.kind !== 'star'),
				)
				.map((b) =>
					b.kind === 'star' && parent !== CENTER ?
						b.orbit + family_radius(b.id)
					:	b.orbit,
				),
			...current.belts.filter((b) => b.parent === parent).map((b) => b.radius),
		);
	}

	function parent_for_new() {
		if (selected?.kind === 'star') return MAIN_STAR;
		if (selected_body?.kind === 'star') return selected_body.id;
		return (selected_body ?? selected_belt ?? selected_mega)?.parent ?? CENTER;
	}

	function belt_parent(id: string) {
		if (id === CENTER || id === MAIN_STAR) return id;
		const host = current?.bodies.find((b) => b.id === id);
		return host?.kind === 'star' ? id : CENTER;
	}

	function in_view({ x, y }: { x: number; y: number }) {
		return (
			Math.abs(x - pan.x) < view_radius * 0.92 &&
			Math.abs(y - pan.y) < view_radius * 0.8
		);
	}

	function clearance({ x, y }: { x: number; y: number }) {
		if (!current) return 0;
		const system = current;
		return Math.min(
			Math.hypot(
				x - center_of(system, MAIN_STAR).x,
				y - center_of(system, MAIN_STAR).y,
			) - host_size(MAIN_STAR),
			...system.bodies.map((b) => {
				const spot = center_of(system, b.id);
				return Math.hypot(x - spot.x, y - spot.y) - body_radius(b.size);
			}),
			...system.megastructures
				.filter((m) => !m.anchor)
				.map((m) => {
					const spot = mega_position(m);
					return Math.hypot(x - spot.x, y - spot.y) - 10;
				}),
		);
	}

	function free_angle(parent: string, orbit: number) {
		if (!current) return 0;
		const center = center_of(current, parent);
		const start = Math.random() * 360;
		const options = Array.from({ length: 24 }, (_, i) => {
			const angle = Math.round(start + i * 15) % 360;
			const step = polar(orbit, angle);
			const spot = { x: center.x + step.x, y: center.y + step.y };
			return { angle, visible: in_view(spot), room: clearance(spot) };
		});
		return (
			options.find((o) => o.visible && o.room > 14) ??
			options.find((o) => o.visible) ??
			options.find((o) => o.room > 14) ??
			options[0]!
		).angle;
	}

	function free_corner() {
		const spots = [
			[-1, -1],
			[1, -1],
			[-1, 1],
			[1, 1],
		].map(([x, y]) => ({
			x: pan.x + x! * view_radius * 0.74,
			y: pan.y + y! * view_radius * 0.74,
		}));
		const best = spots.toSorted((a, b) => clearance(b) - clearance(a))[0]!;
		const { orbit, angle } = to_polar(best.x, best.y);
		return { orbit: Math.round(orbit), angle: Math.round(angle) % 360 };
	}

	function add_body(kind: 'star' | 'planet', host = CENTER) {
		if (!current) return;
		const parent = kind === 'star' ? host : parent_for_new();
		const gap =
			kind === 'star' ? 50
			: parent ? 15
			: 25;
		const orbit = Math.round(outer_orbit(parent) + gap);
		const spot =
			kind === 'star' && !parent ?
				free_corner()
			:	{ orbit, angle: free_angle(parent, orbit) };
		const body = make_body(
			kind === 'star' ?
				{ kind, class: 'pc_m_star', size: 14, parent, ...spot }
			:	{ parent, ...spot },
		);
		current.bodies.push(body as Draft['bodies'][number]);
		selected = { kind: 'body', id: body.id };
		if (!in_view(center_of(current, body.id)))
			toaster.info({
				title: t('It was placed outside the view. Zoom out to see it.'),
			});
		schedule_commit();
	}

	function add_belt() {
		if (!current) return;
		const parent = belt_parent(parent_for_new());
		const belt = {
			id: uid(),
			type: 'rocky_asteroid_belt',
			radius: parent ? Math.round(outer_orbit(parent) + 15) : 90,
			parent,
		};
		current.belts.push(belt);
		selected = { kind: 'belt', id: belt.id };
		schedule_commit();
	}

	function body_label(body: Draft['bodies'][number]) {
		return (
			body.name ||
			(body.home ? t('Home world') : t(planet_info(body.class).name))
		);
	}

	function parent_options(ids: string[]) {
		if (!current) return [];
		const { bodies, belts } = current;
		const only_stars = belts.some((b) => ids.includes(b.id));
		const blocked = [
			...ids,
			...ids.flatMap((id) => [...descendants(bodies, id)]),
		];
		const names = bodies.map(body_label);
		return [
			{ id: CENTER, label: t('Center of the system') },
			{ id: MAIN_STAR, label: t('Main star') },
			...bodies
				.map((b, i) => {
					const repeated = names.filter((name) => name === names[i]).length > 1;
					return {
						id: b.id,
						star: b.kind === 'star',
						label:
							repeated ?
								`${names[i]} ${names.slice(0, i + 1).filter((name) => name === names[i]).length}`
							:	names[i]!,
					};
				})
				.filter((b) => !blocked.includes(b.id) && (b.star || !only_stars))
				.toSorted((a, b) => Number(b.star) - Number(a.star)),
		];
	}

	function orbiting_items() {
		if (!current) return [];
		return [
			...current.bodies,
			...current.belts,
			...current.megastructures.filter(
				(m) => !m.anchor && megastructure_info(m.type).placement !== 'ring',
			),
		].filter((item) => is_picked(item.id));
	}

	function set_parent(
		item:
			| Draft['bodies'][number]
			| Draft['belts'][number]
			| Draft['megastructures'][number],
		parent: string,
	) {
		if (!current || item.parent === parent) return;
		if ('orbit' in item) {
			const center = center_of(current, item.parent);
			const step = polar(item.orbit, item.angle);
			const spot = relative_to(current, parent, {
				x: center.x + step.x,
				y: center.y + step.y,
			});
			item.orbit = Math.round(spot.orbit);
			item.angle = Math.round(spot.angle) % 360;
		}
		item.parent = parent;
	}

	function set_parents(parent: string) {
		for (const item of orbiting_items()) set_parent(item, parent);
		schedule_commit();
	}

	function take_center() {
		if (!current) return;
		const items = [
			...current.bodies.filter((b) => b.kind === 'planet'),
			...current.belts,
			...current.megastructures,
		];
		for (const item of items) {
			if (item.parent !== CENTER) continue;
			if (
				'anchor' in item &&
				(item.anchor || megastructure_info(item.type).placement === 'ring')
			)
				continue;
			item.parent = MAIN_STAR;
		}
		schedule_commit();
	}

	function mega_anchors(type: string) {
		if (!current) return [];
		const info = megastructure_info(type);
		if (info.placement === 'ring') return [];
		if (info.placement === 'star') {
			return [
				{ id: 'star', label: t('Main star'), class: current.star_class },
				...current.bodies
					.filter((b) => b.kind === 'star' && b.class !== 'pc_black_hole')
					.map((b) => ({
						id: b.id,
						label: b.name || t(planet_info(b.class).name),
						class: b.class,
					})),
			];
		}
		if (info.placement === 'planet') {
			return current.bodies
				.filter(
					(b) =>
						b.kind === 'planet' &&
						(!info.needs || info.needs.includes(b.class)),
				)
				.map((b) => ({
					id: b.id,
					label: body_label(b),
					class: b.class,
				}));
		}
		const all = [
			{ id: 'star', label: t('Main star'), class: current.star_class },
			...current.bodies.map((b) => ({
				id: b.id,
				label: body_label(b),
				class: b.class,
			})),
		];
		return info.needs ? all.filter((a) => info.needs?.includes(a.class)) : all;
	}

	function default_anchor(type: string): string {
		const info = megastructure_info(type);
		if (info.placement === 'free' || info.placement === 'ring') return '';
		const anchors = mega_anchors(type);
		const free = anchors.find(
			(a) => !current?.megastructures.some((m) => m.anchor === a.id),
		);
		return (free ?? anchors[0])?.id ?? '';
	}

	function add_megastructure() {
		if (!current) return;
		const parent = parent_for_new();
		const outer = outer_orbit(parent);
		const type =
			MEGASTRUCTURE_TYPES.find(
				(info) =>
					(parent === CENTER || info.placement === 'free') &&
					!current?.megastructures.some((m) => m.type === info.id),
			)?.id ?? 'think_tank_ruined';
		const mega = {
			id: uid(),
			type,
			orbit: Math.round(outer + 30),
			angle: free_angle(parent, Math.round(outer + 30)),
			anchor: default_anchor(type),
			parent: megastructure_info(type).placement === 'ring' ? CENTER : parent,
			complete: false,
			stage: '',
			offset: null,
		};
		current.megastructures.push(mega);
		selected = { kind: 'mega', id: mega.id };
		schedule_commit();
	}

	function mega_done(mega: Draft['megastructures'][number]) {
		return megastructure_stage(mega) === megastructure_final(mega.type);
	}

	function stage_label(type: string, stage: string) {
		const info = megastructure_info(type);
		if (type === 'behemoth_egg_ruined')
			return stage === type ? t('Small egg') : t('Large egg');
		if (stage === type && !info.no_ruin)
			return type.endsWith('_destroyed') ? t('Destroyed') : t('Ruined');
		if (stage === megastructure_final(type)) return t('Complete');
		const n = /_(\d+)$/.exec(stage)?.[1] ?? '';
		return n === '0' ?
				t('Stage {n} (construction site)', { n })
			:	t('Stage {n}', { n });
	}

	function set_mega_stage(
		mega: Draft['megastructures'][number],
		stage: string,
	) {
		mega.stage = stage;
		mega.complete = stage === megastructure_final(mega.type);
		schedule_commit();
	}

	function set_mega_type(mega: Draft['megastructures'][number], type: string) {
		mega.type = type;
		mega.stage = '';
		mega.offset = null;
		mega.complete = false;
		const info = megastructure_info(type);
		const valid = mega_anchors(type).some((a) => a.id === mega.anchor);
		if (info.placement === 'ring') {
			mega.anchor = '';
			mega.parent = CENTER;
		}
		if (info.placement === 'ring') return schedule_commit();
		if (info.placement !== 'free' && !valid) mega.anchor = default_anchor(type);
		else if (info.placement === 'free' && mega.anchor && !valid)
			mega.anchor = '';
		schedule_commit();
	}

	function mega_position(mega: Draft['megastructures'][number]) {
		if (!current) return { x: 0, y: 0 };
		if (mega.anchor) return center_of(current, mega.anchor);
		const center = center_of(current, mega.parent);
		const step = polar(mega.orbit, mega.angle);
		return { x: center.x + step.x, y: center.y + step.y };
	}

	function mega_orbit_key(mega: Draft['megastructures'][number]) {
		if (mega.anchor === MAIN_STAR) return MAIN_STAR;
		const host = current?.bodies.find((b) => b.id === mega.anchor) ?? mega;
		return `${host.parent} ${host.orbit}`;
	}

	const items = $derived.by(() => {
		if (!current) return [];
		const { bodies, belts, megastructures } = current;
		return [
			...bodies.map((b) => ({
				kind: 'body' as Kind,
				id: b.id,
				type: `${b.kind} ${b.class}`,
				orbit: `${b.parent} ${b.orbit}`,
			})),
			...belts.map((b) => ({
				kind: 'belt' as Kind,
				id: b.id,
				type: b.type,
				orbit: `${b.parent} ${b.radius}`,
			})),
			...megastructures.map((m) => ({
				kind: 'mega' as Kind,
				id: m.id,
				type: m.type,
				orbit: mega_orbit_key(m),
			})),
		];
	});

	function similar_items(key: 'type' | 'orbit') {
		const values = items
			.filter((item) => is_picked(item.id))
			.map((item) => item[key]);
		return items.filter((item) => values.includes(item[key]));
	}

	function select_similar(key: 'type' | 'orbit') {
		group = similar_items(key).map(({ kind, id }) => ({ kind, id }));
	}

	const orbits = $derived.by(() => {
		if (!current) return [];
		const rows: Record<string, { x: number; y: number; r: number }> = {};
		for (const body of current.bodies) {
			if (body.kind === 'star' && body.parent === CENTER) continue;
			rows[`${body.parent} ${body.orbit}`] ??= {
				...center_of(current, body.parent),
				r: body.orbit,
			};
		}
		return Object.entries(rows).map(([key, orbit]) => ({ key, ...orbit }));
	});

	const body_tree = $derived.by(() => {
		const list = current?.bodies ?? [];
		const known = new Set([MAIN_STAR, ...list.map((b) => b.id)]);
		const rows: { body: Draft['bodies'][number]; depth: number }[] = [];
		const add = (parent: string, depth: number) => {
			for (const body of list
				.filter((b) => (known.has(b.parent) ? b.parent : CENTER) === parent)
				.toSorted((a, b) => a.orbit - b.orbit)) {
				if (rows.some((row) => row.body.id === body.id)) continue;
				rows.push({ body, depth });
				add(body.id, depth + 1);
			}
		};
		add(MAIN_STAR, 0);
		add(CENTER, 0);
		return rows;
	});

	const quiet_labels = $derived.by(() => {
		const rows: Record<string, string[]> = {};
		for (const body of current?.bodies ?? []) {
			if (body.name || body.home) continue;
			(rows[`${body.parent} ${body.orbit} ${body.class}`] ??= []).push(body.id);
		}
		return new Set(
			Object.values(rows).flatMap((ids) =>
				ids.length > 6 ? ids.slice(1) : [],
			),
		);
	});

	function is_picked(id: string) {
		return picks.some((item) => item.id === id);
	}

	function pick(e: MouseEvent, kind: Kind, id: string) {
		if (e.button !== 0) return false;
		if (e.ctrlKey || e.metaKey) {
			const next =
				is_picked(id) ?
					picks.filter((item) => item.id !== id)
				:	[...picks, { kind, id }];
			group = next;
			selected = next.at(-1) ?? null;
			return false;
		}
		if (!is_picked(id)) group = [];
		selected = { kind, id };
		return true;
	}

	function remove_selected() {
		if (!current) return;
		const ids = picks
			.filter((item) => item.kind !== 'star')
			.map((item) => item.id);
		if (ids.length === 0) return;
		for (const item of [
			...current.bodies,
			...current.belts,
			...current.megastructures,
		]) {
			if (ids.includes(item.id)) continue;
			let parent = item.parent;
			while (ids.includes(parent))
				parent = current.bodies.find((b) => b.id === parent)?.parent ?? CENTER;
			set_parent(item, 'radius' in item ? belt_parent(parent) : parent);
		}
		current.bodies = current.bodies.filter((b) => !ids.includes(b.id));
		current.belts = current.belts.filter((b) => !ids.includes(b.id));
		current.megastructures = current.megastructures.filter(
			(m) => !ids.includes(m.id),
		);
		for (const mega of current.megastructures)
			if (ids.includes(mega.anchor)) mega.anchor = default_anchor(mega.type);
		selected = null;
		schedule_commit();
	}

	function next_name(name: string) {
		if (!name) return '';
		const base = name.replace(/\s+\d+$/, '');
		let number = 2;
		while (current?.bodies.some((b) => b.name === `${base} ${number}`))
			number++;
		return `${base} ${number}`;
	}

	function family_radius(id: string) {
		if (!current) return 0;
		const system = current;
		const middle = center_of(system, id);
		const reach = (spot: { x: number; y: number }, r: number) =>
			Math.hypot(spot.x - middle.x, spot.y - middle.y) + r;
		const family = [id, ...descendants(system.bodies, id)];
		return Math.max(
			...system.bodies
				.filter((b) => family.includes(b.id))
				.map((b) => reach(center_of(system, b.id), body_radius(b.size))),
			...system.belts
				.filter((b) => family.includes(b.parent))
				.map((b) => reach(center_of(system, b.parent), b.radius + 5)),
		);
	}

	function free_spot(
		items: { orbit: number; angle: number; r: number; parent: string }[],
	) {
		if (!current || items.length === 0) return { orbit: 0, angle: 0 };
		const system = current;
		const taken = [
			...current.bodies.map((b) => ({
				...center_of(system, b.id),
				r: body_radius(b.size),
			})),
			...current.megastructures
				.filter(
					(m) => !m.anchor && megastructure_info(m.type).placement !== 'ring',
				)
				.map((m) => ({ ...mega_position(m), r: 9 })),
		];
		const step = Math.max(
			2,
			...items.map((item) =>
				Math.min(
					90,
					((item.r * 2 + 12) / Math.max(item.orbit, 1)) * (180 / Math.PI),
				),
			),
		);
		for (let orbit = 0; ; orbit += 15) {
			for (let angle = orbit ? 0 : step; angle < 360; angle += step) {
				const fits = items.every((item) => {
					const step = polar(item.orbit + orbit, item.angle + angle);
					const center = center_of(system, item.parent);
					const spot = { x: center.x + step.x, y: center.y + step.y };
					return taken.every(
						(other) =>
							Math.hypot(spot.x - other.x, spot.y - other.y) >=
							item.r + other.r + 4,
					);
				});
				if (fits) return { orbit, angle: Math.round(angle) };
			}
		}
	}

	function duplicate_selected() {
		if (!current || picks.length === 0) return;
		const ids = picks.map((item) => item.id);
		for (const id of [...ids]) {
			if (!current.bodies.some((b) => b.id === id)) continue;
			const family = [id, ...descendants(current.bodies, id)];
			ids.push(
				...family,
				...current.belts
					.filter((b) => family.includes(b.parent))
					.map((b) => b.id),
			);
		}
		const bodies = current.bodies.filter((b) => ids.includes(b.id));
		const belts = current.belts.filter((b) => ids.includes(b.id));
		const megas = current.megastructures.filter((m) => ids.includes(m.id));
		if (bodies.length + belts.length + megas.length === 0) return;
		const follows = (item: { parent: string }) => ids.includes(item.parent);
		const shift = free_spot([
			...bodies
				.filter((b) => !follows(b))
				.map((b) => ({
					parent: b.parent,
					orbit: b.orbit,
					angle: b.angle,
					r: family_radius(b.id),
				})),
			...megas
				.filter(
					(m) =>
						!m.anchor &&
						!follows(m) &&
						megastructure_info(m.type).placement !== 'ring',
				)
				.map((m) => ({
					parent: m.parent,
					orbit: m.orbit,
					angle: m.angle,
					r: 9,
				})),
		]);
		const copies: typeof picks = [];
		const new_ids: Record<string, string> = {};
		for (const body of bodies) {
			const copy = $state.snapshot(body) as Draft['bodies'][number];
			copy.id = uid();
			copy.name = next_name(copy.name);
			copy.home = false;
			if (!follows(body)) {
				copy.orbit += shift.orbit;
				copy.angle = (copy.angle + shift.angle) % 360;
			}
			for (const moon of copy.moons) moon.id = uid();
			new_ids[body.id] = copy.id;
			current.bodies.push(copy);
			if (!follows(body)) copies.push({ kind: 'body', id: copy.id });
		}
		for (const id of Object.values(new_ids)) {
			const copy = current.bodies.find((b) => b.id === id);
			if (copy) copy.parent = new_ids[copy.parent] ?? copy.parent;
		}
		for (const belt of belts) {
			const parent = new_ids[belt.parent] ?? belt.parent;
			let radius = belt.radius + (follows(belt) ? 0 : 15);
			while (
				current.belts.some(
					(b) => b.parent === parent && Math.abs(b.radius - radius) < 10,
				)
			)
				radius += 5;
			const copy = { ...$state.snapshot(belt), id: uid(), radius, parent };
			current.belts.push(copy);
			if (!follows(belt)) copies.push({ kind: 'belt', id: copy.id });
		}
		for (const mega of megas) {
			const copy = $state.snapshot(mega) as Draft['megastructures'][number];
			copy.id = uid();
			if (megastructure_info(mega.type).placement === 'ring') copy.orbit += 30;
			else if (follows(mega) && !mega.anchor)
				copy.parent = new_ids[mega.parent] ?? mega.parent;
			else if (!mega.anchor) {
				copy.orbit += shift.orbit;
				copy.angle = (copy.angle + shift.angle) % 360;
			} else if (new_ids[mega.anchor]) copy.anchor = new_ids[mega.anchor]!;
			else {
				copy.anchor = default_anchor(mega.type) || mega.anchor;
				copy.offset = null;
			}
			current.megastructures.push(copy);
			copies.push({ kind: 'mega', id: copy.id });
		}
		group = copies;
		selected = copies[0] ?? null;
		schedule_commit();
	}

	function duplicate_moon(body: Draft['bodies'][number], id: string) {
		const moon = body.moons.find((m) => m.id === id);
		if (!moon) return;
		body.moons.push({
			...($state.snapshot(moon) as typeof moon),
			id: uid(),
			angle: (moon.angle + 40) % 360,
		});
		schedule_commit();
	}

	function move_group(lead: string, orbit: number, angle: number) {
		if (!current || picks.length < 2) return;
		for (const { id } of picks) {
			if (id === lead) continue;
			if (id === MAIN_STAR) {
				current.star_orbit = Math.max(0, current.star_orbit + orbit);
				current.star_angle = (((current.star_angle + angle) % 360) + 360) % 360;
				continue;
			}
			const item =
				current.bodies.find((b) => b.id === id) ??
				current.megastructures.find((m) => m.id === id && !m.anchor);
			if (item) {
				item.orbit = Math.max(0, item.orbit + orbit);
				item.angle = (((item.angle + angle) % 360) + 360) % 360;
			}
			const belt = current.belts.find((b) => b.id === id);
			if (belt) belt.radius = Math.max(10, belt.radius + orbit);
		}
	}

	function set_home(body: Draft['bodies'][number], value: boolean) {
		if (!current) return;
		for (const other of current.bodies) other.home = false;
		body.home = value;
		if (value) body.preftl = null;
		if (value && body.kind === 'planet') {
			body.class = IDEAL_CLASS;
			body.size = Math.max(body.size, 20);
		}
		schedule_commit();
	}

	function pointer_position(e: MouseEvent) {
		return screen_to_map(e.clientX, e.clientY);
	}

	function screen_to_map(x: number, y: number) {
		if (!svg) return { x: 0, y: 0 };
		const point = svg.createSVGPoint();
		point.x = x;
		point.y = y;
		const matrix = svg.getScreenCTM();
		if (!matrix) return { x: 0, y: 0 };
		const local = point.matrixTransform(matrix.inverse());
		return { x: local.x, y: local.y };
	}

	function anchor_circle(anchor: string) {
		const body = current?.bodies.find((b) => b.id === anchor);
		if (!current) return { x: 0, y: 0, r: 0 };
		if (body)
			return { ...center_of(current, body.id), r: body_radius(body.size) };
		return { ...center_of(current, MAIN_STAR), r: current.star_size * 0.42 };
	}

	function around(
		anchor: string,
		point: { x: number; y: number },
		snap: boolean,
	) {
		const host = anchor_circle(anchor);
		const { orbit, angle } = to_polar(point.x - host.x, point.y - host.y);
		const step = snap ? 5 : 1;
		const turn = snap ? 15 : 1;
		return {
			orbit: Math.max(step, Math.round((orbit - host.r) / 0.9 / step) * step),
			angle: (Math.round(angle / turn) * turn) % 360,
		};
	}

	function drop_anchor(
		mega: Draft['megastructures'][number],
		point: { x: number; y: number },
	) {
		let best = '';
		let best_distance = Infinity;
		for (const { id } of mega_anchors(mega.type)) {
			const host = anchor_circle(id);
			const distance = Math.hypot(point.x - host.x, point.y - host.y) - host.r;
			if (distance < best_distance) {
				best = id;
				best_distance = distance;
			}
		}
		const free = megastructure_info(mega.type).placement === 'free';
		const reach = 20 * Math.max(1, view_radius / 180);
		return free && best_distance > reach ? '' : best;
	}

	function is_finished_habitat(mega: Draft['megastructures'][number]) {
		return mega.type === 'habitat_central_complex_ruined' && mega_done(mega);
	}

	function icon_position(mega: Draft['megastructures'][number], index: number) {
		if (dragging?.id === mega.id && drag_point) return drag_point;
		const base = mega_position(mega);
		if (!current || !mega.anchor) return base;
		let offset = polar(18 * Math.max(1, view_radius / 180), index * 47 - 60);
		if (is_finished_habitat(mega)) {
			const spot = habitat_offset(current, mega);
			offset = polar(
				anchor_circle(mega.anchor).r + spot.orbit * 0.9,
				spot.angle,
			);
		}
		return { x: base.x + offset.x, y: base.y + offset.y };
	}

	const drop_target = $derived.by(() => {
		if (dragging?.kind !== 'mega' || !drag_point) return null;
		const mega = current?.megastructures.find((m) => m.id === dragging?.id);
		const anchor = mega?.anchor ? drop_anchor(mega, drag_point) : '';
		return anchor ? anchor_circle(anchor) : null;
	});

	function start_drag(e: PointerEvent, kind: Kind | 'moon', id: string) {
		if (e.button !== 0 || fingers.length > 1) return;
		dragging = { kind, id };
		drag_start = { x: e.clientX, y: e.clientY };
		drag_point = null;
	}

	function on_finger_down(e: PointerEvent) {
		if (e.pointerType !== 'touch') return;
		if (e.isPrimary) fingers = [];
		fingers = [
			...fingers.filter((finger) => finger.id !== e.pointerId),
			{ id: e.pointerId, x: e.clientX, y: e.clientY },
		];
		if (fingers.length > 1) stop_drag();
	}

	function on_finger_move(e: PointerEvent) {
		const moved = fingers.find((finger) => finger.id === e.pointerId);
		if (!moved || !svg) return false;
		const other = fingers.find((finger) => finger !== moved);
		const old = { ...moved };
		moved.x = e.clientX;
		moved.y = e.clientY;
		if (!other) return false;
		const old_gap = Math.hypot(old.x - other.x, old.y - other.y);
		const gap = Math.hypot(moved.x - other.x, moved.y - other.y);
		zoom_at(
			screen_to_map((old.x + other.x) / 2, (old.y + other.y) / 2),
			gap / Math.max(1, old_gap),
		);
		const box = svg.getBoundingClientRect();
		const unit = (view_radius * 2) / Math.min(box.width, box.height);
		set_pan(
			pan.x - ((moved.x - old.x) / 2) * unit,
			pan.y - ((moved.y - old.y) / 2) * unit,
		);
		return true;
	}

	function on_pointer_move(e: PointerEvent) {
		if (on_finger_move(e)) return;
		if (!dragging || !current) return;
		if (
			drag_start &&
			Math.hypot(e.clientX - drag_start.x, e.clientY - drag_start.y) < 3
		)
			return;
		drag_start = null;
		const point = pointer_position(e);
		const moving =
			dragging.kind === 'star' ?
				undefined
			:	[...current.bodies, ...current.belts, ...current.megastructures].find(
					(item) => item.id === dragging?.id,
				);
		const { orbit, angle } = relative_to(
			current,
			moving?.parent ?? CENTER,
			point,
		);
		const snap = e.shiftKey ? 5 : 1;
		if (dragging.kind === 'star') {
			const before = { orbit: current.star_orbit, angle: current.star_angle };
			current.star_orbit = orbit < 4 ? 0 : Math.round(orbit / snap) * snap;
			current.star_angle =
				Math.round(angle / (e.shiftKey ? 15 : 1)) * (e.shiftKey ? 15 : 1);
			move_group(
				MAIN_STAR,
				current.star_orbit - before.orbit,
				current.star_angle - before.angle,
			);
		} else if (dragging.kind === 'body') {
			const body = current.bodies.find((b) => b.id === dragging?.id);
			if (!body) return;
			const before = { orbit: body.orbit, angle: body.angle };
			body.orbit = Math.round(orbit / snap) * snap;
			body.angle =
				Math.round(angle / (e.shiftKey ? 15 : 1)) * (e.shiftKey ? 15 : 1);
			move_group(body.id, body.orbit - before.orbit, body.angle - before.angle);
		} else if (dragging.kind === 'moon') {
			for (const body of current.bodies) {
				const moon = body.moons.find((m) => m.id === dragging?.id);
				if (moon) Object.assign(moon, around(body.id, point, e.shiftKey));
			}
		} else if (dragging.kind === 'mega') {
			const mega = current.megastructures.find((m) => m.id === dragging?.id);
			if (!mega) return;
			if (mega.anchor) {
				drag_point = point;
				return;
			}
			const before = { orbit: mega.orbit, angle: mega.angle };
			mega.orbit = Math.round(orbit / snap) * snap;
			mega.angle =
				Math.round(angle / (e.shiftKey ? 15 : 1)) * (e.shiftKey ? 15 : 1);
			move_group(mega.id, mega.orbit - before.orbit, mega.angle - before.angle);
		} else {
			const belt = current.belts.find((b) => b.id === dragging?.id);
			if (!belt) return;
			const before = belt.radius;
			belt.radius = Math.max(10, Math.round(orbit / snap) * snap);
			move_group(belt.id, belt.radius - before, 0);
		}
	}

	function drop_mega(point: { x: number; y: number }, snap: boolean) {
		if (!current) return;
		const mega = current.megastructures.find((m) => m.id === dragging?.id);
		if (!mega) return;
		mega.anchor = drop_anchor(mega, point);
		if (!mega.anchor) {
			const { orbit, angle } = relative_to(current, mega.parent, point);
			mega.orbit = Math.round(orbit);
			mega.angle = Math.round(angle) % 360;
		} else if (is_finished_habitat(mega))
			mega.offset = around(mega.anchor, point, snap);
	}

	function on_pointer_up(e: PointerEvent) {
		fingers = fingers.filter((finger) => finger.id !== e.pointerId);
		if (dragging && drag_start && e.type === 'pointerup') group = [];
		if (drag_point && e.type === 'pointerup') drop_mega(drag_point, e.shiftKey);
		stop_drag();
	}

	function stop_drag() {
		if (dragging && !drag_start) schedule_commit();
		dragging = null;
		drag_start = null;
		drag_point = null;
	}

	const system_radius = $derived.by(() => {
		if (!current) return 120;
		const system = current;
		const far = (id: string) => {
			const { x, y } = center_of(system, id);
			return Math.hypot(x, y);
		};
		return Math.max(
			120,
			system.star_orbit + system.star_size / 2 + 20,
			...system.bodies.map((b) => far(b.id) + b.size / 2 + 20),
			...system.belts.map((b) => far(b.parent) + b.radius + 20),
			...system.megastructures.map((m) =>
				m.anchor ? 0 : far(m.parent) + m.orbit + 20,
			),
		);
	});

	const view_radius = $derived(fit_radius / view_zoom);

	const min_zoom = $derived(Math.min(0.4, fit_radius / (system_radius * 2.5)));

	const touch_radius = $derived(coarse ? view_radius * 0.08 : 0);

	function body_radius(size: number) {
		return Math.max(2.5, size * 0.32);
	}

	function moon_position(
		body: Draft['bodies'][number],
		moon: Draft['bodies'][number]['moons'][number],
	) {
		if (!current) return { x: 0, y: 0 };
		const center = center_of(current, body.id);
		const offset = polar(body_radius(body.size) + moon.orbit * 0.9, moon.angle);
		return { x: center.x + offset.x, y: center.y + offset.y };
	}

	function download_txt() {
		if (systems.length === 0) return;
		flush();
		const txt = initializers_file(
			$state.snapshot(systems) as CustomSystem[],
			`${project.name} · custom systems made with Stellar Forge`,
			'editor',
		);
		download_blob(
			new Blob([txt], { type: 'text/plain' }),
			'stellar_forge_systems.txt',
		);
	}

	async function copy_code() {
		if (!current) return;
		await navigator.clipboard.writeText(
			system_code($state.snapshot(current) as CustomSystem),
		);
		toaster.success({ title: t('Copied') });
	}

	async function import_file(file: File) {
		try {
			const imported = import_initializers(await file.text());
			if (imported.length === 0) {
				toaster.error({ title: t('No star systems found in this file.') });
				return;
			}
			for (const system of imported) {
				const draft = to_draft(system);
				const taken = systems.map((s) => s.key);
				draft.key =
					/^[a-z0-9_]+$/i.test(system.key) && !taken.includes(system.key) ?
						system.key
					:	make_system_key(system.key.replace(/^sf_/, ''), taken);
				systems.push(draft);
			}
			current_key = systems.at(-1)?.key ?? null;
			reset_view();
			selected = null;
			schedule_commit();
			toaster.success({
				title: t('Imported {n} systems', { n: imported.length }),
			});
		} catch (e) {
			toaster.error({
				title: t('Import failed'),
				description: e instanceof Error ? e.message : String(e),
			});
		}
	}

	function assign_to_target() {
		if (!current || Option.isNone(assign_target)) return;
		const target = assign_target.value;
		flush([
			new Action.UpdateSolarSystemAction({
				old_value: target,
				new_value: new SolarSystem({
					...target,
					locked: false,
					initializer: Option.some(current.key),
				}),
			}),
		]);
		toaster.success({
			title: t('System design applied'),
			description: `${current.name} → #${target.id}`,
		});
		ui.system_assign = null;
		ui.close();
	}

	function set_pan(x: number, y: number) {
		const limit = Math.max(fit_radius, system_radius) * 1.2;
		pan = {
			x: Math.min(Math.max(x, -limit), limit),
			y: Math.min(Math.max(y, -limit), limit),
		};
	}

	function reset_view() {
		fit_radius = Math.max(140, system_radius * 1.15);
		pan = { x: 0, y: 0 };
		view_zoom = 1;
	}

	const PAN_KEYS: Record<string, [number, number]> = {
		KeyW: [0, -1],
		KeyA: [-1, 0],
		KeyS: [0, 1],
		KeyD: [1, 0],
	};

	$effect(() => {
		const directions = pan_keys.flatMap((code) =>
			PAN_KEYS[code] ? [PAN_KEYS[code]] : [],
		);
		const dx = Math.sign(directions.reduce((sum, [x]) => sum + x, 0));
		const dy = Math.sign(directions.reduce((sum, [, y]) => sum + y, 0));
		if (!open || (dx === 0 && dy === 0)) return;
		let last_time = performance.now();
		let frame = requestAnimationFrame(function step(time) {
			const distance = (view_radius * Math.max(0, time - last_time)) / 900;
			last_time = time;
			set_pan(pan.x + dx * distance, pan.y + dy * distance);
			frame = requestAnimationFrame(step);
		});
		return () => cancelAnimationFrame(frame);
	});

	function on_key_up(e: KeyboardEvent) {
		pan_keys = pan_keys.filter((code) => code !== e.code);
	}

	function on_wheel(e: WheelEvent) {
		e.preventDefault();
		zoom_at(pointer_position(e), e.deltaY < 0 ? 1.12 : 1 / 1.12);
	}

	function zoom_at(point: { x: number; y: number }, factor: number) {
		const old_radius = view_radius;
		view_zoom = Math.min(Math.max(view_zoom * factor, min_zoom), 6);
		const ratio = view_radius / old_radius;
		set_pan(
			point.x + (pan.x - point.x) * ratio,
			point.y + (pan.y - point.y) * ratio,
		);
	}

	function on_key(e: KeyboardEvent) {
		if (!open) return;
		const target = e.target as HTMLElement | null;
		if (e.ctrlKey || e.metaKey) {
			if (e.code === 'KeyD' && !e.shiftKey && !e.altKey) {
				e.preventDefault();
				duplicate_selected();
				return;
			}
			const typing =
				target?.tagName === 'TEXTAREA' ||
				(target instanceof HTMLInputElement &&
					['text', 'number', 'search'].includes(target.type));
			if (typing || e.altKey) return;
			const key = e.key.toLowerCase();
			const undo = (key === 'z' || key === 'я') && !e.shiftKey;
			const redo =
				((key === 'z' || key === 'я') && e.shiftKey) ||
				key === 'y' ||
				key === 'н';
			if (!undo && !redo) return;
			e.preventDefault();
			void step_history(undo ? 'undo' : 'redo');
			return;
		}
		if (e.code in PAN_KEYS && !e.altKey) {
			const busy =
				target instanceof HTMLInputElement ?
					['text', 'number', 'search'].includes(target.type)
				:	target?.tagName === 'SELECT' || target?.tagName === 'TEXTAREA';
			if (busy) return;
			e.preventDefault();
			if (!pan_keys.includes(e.code)) pan_keys = [...pan_keys, e.code];
			return;
		}
		if (
			target &&
			(target.tagName === 'INPUT' ||
				target.tagName === 'SELECT' ||
				target.tagName === 'TEXTAREA')
		)
			return;
		if ((e.key === 'Delete' || e.key === 'Backspace') && selected) {
			e.preventDefault();
			remove_selected();
		}
		if (e.key === 'p' || e.key === 'P') add_body('planet');
		if (e.key === 'b' || e.key === 'B') add_belt();
		if (e.key === 'm' || e.key === 'M') add_megastructure();
		if (e.key === 'r' || e.key === 'R') reroll();
	}
</script>

{#snippet planet_ring(r: number, sweep: 0 | 1)}
	{#each [[1.55, 0.16, 0.5], [1.82, 0.22, 0.75], [2.08, 0.07, 0.4]] as [scale, width, opacity] (scale)}
		<path
			d="M {-r * scale!} 0 A {r * scale!} {r * scale! * 0.3} 0 0 {sweep ? 0 : (
				1
			)} {r * scale!} 0"
			fill="none"
			stroke="#dcc9a4"
			stroke-opacity={opacity}
			stroke-width={r * width!}
			transform="rotate(-14)"
			pointer-events="none"
		/>
	{/each}
{/snippet}

{#snippet item_actions()}
	<div class="flex items-center gap-1">
		<button
			class="btn btn-sm preset-tonal h-7 px-2 text-xs"
			title="Ctrl D"
			onclick={duplicate_selected}
		>
			<Icons.Copy class="size-3.5 shrink-0" />{t('Duplicate')}
		</button>
		<button
			class="sf-icon-btn size-7! hover:text-error-500"
			title={t('Delete')}
			onclick={remove_selected}
		>
			<Icons.Trash class="size-3.5 shrink-0" />
		</button>
	</div>
{/snippet}

{#snippet planet_dlc(planet_class: string)}
	{@const dlc = planet_info(planet_class).dlc}
	{#if dlc}
		<DlcWarning
			{dlc}
			text={t(
				'Requires the {dlc} DLC. Without it, the game may not create this planet correctly.',
				{ dlc },
			)}
		/>
	{/if}
{/snippet}

{#snippet orbit_parent()}
	{@const items = orbiting_items()}
	{@const options = parent_options(items.map((item) => item.id))}
	{@const parents = new Set(
		items.map((item) =>
			options.some((o) => o.id === item.parent) ? item.parent : CENTER,
		),
	)}
	{@const only_stars = items.every(
		(item) => 'kind' in item && item.kind === 'star',
	)}
	{#if items.length > 0}
		<label class="flex flex-col gap-1">
			<span class="label-text text-xs">
				{t('Orbits around')}
			</span>
			<select
				class="select bg-surface-100-900 ring-surface-200-800 text-sm"
				value={parents.size === 1 ? [...parents][0] : 'mixed'}
				onchange={(e) => set_parents(e.currentTarget.value)}
			>
				{#if parents.size > 1}
					<option value="mixed" disabled>{t('Different places')}</option>
				{/if}
				{#each options as option (option.id)}
					<option value={option.id}>
						{only_stars && option.id === CENTER ?
							t('Nothing, it is on its own')
						:	option.label}
					</option>
				{/each}
			</select>
		</label>
	{/if}
{/snippet}

{#snippet star_actions()}
	<div
		class="flex flex-col gap-1.5 rounded-md border border-primary-500/40 bg-primary-500/5 p-2.5"
	>
		<span class="text-xs font-medium">{t('Put in orbit of this star')}</span>
		<div class="flex flex-wrap gap-1.5">
			<button
				class="btn btn-sm preset-filled-primary-500 px-2 text-xs grow"
				onclick={() => add_body('planet')}
			>
				<Icons.Plus class="size-3.5 shrink-0" />{t('Planet')}
			</button>
			<button
				class="btn btn-sm preset-tonal px-2 text-xs grow"
				onclick={() => add_body('star', parent_for_new())}
			>
				<Icons.Plus class="size-3.5 shrink-0" />{t('Star')}
			</button>
			<button
				class="btn btn-sm preset-tonal px-2 text-xs grow"
				onclick={add_belt}
			>
				<Icons.Plus class="size-3.5 shrink-0" />{t('Asteroid belt')}
			</button>
			<button
				class="btn btn-sm preset-tonal px-2 text-xs grow"
				onclick={add_megastructure}
			>
				<Icons.Plus class="size-3.5 shrink-0" />{t('Megastructure')}
			</button>
		</div>
	</div>
{/snippet}

{#snippet select_actions()}
	<div class="grid grid-cols-2 gap-1.5">
		{#each [['type', 'Same type', 'Select everything of the same type'], ['orbit', 'Same orbit', 'Select everything on the same orbit']] as const as [key, label, title] (key)}
			{@const count = similar_items(key).length}
			<button
				class="btn btn-sm preset-tonal px-2 text-xs"
				title={t(title)}
				disabled={count <= picks.length}
				onclick={() => select_similar(key)}
			>
				{#if key === 'type'}
					<Icons.Layers class="size-3.5 shrink-0" />
				{:else}
					<Icons.Orbit class="size-3.5 shrink-0" />
				{/if}
				{t(label)}
				<span class="font-mono text-surface-500">{count}</span>
			</button>
		{/each}
	</div>
{/snippet}

{#snippet sprite_icon(name: string, size = 'size-5')}
	<img
		src={asset(`/art/sprites/${name}.webp`)}
		alt=""
		class="{size} shrink-0 object-contain"
		draggable="false"
	/>
{/snippet}

<svelte:window
	onkeydown={on_key}
	onpointermove={on_pointer_move}
	onpointerup={on_pointer_up}
	onpointercancel={on_pointer_up}
	onkeyup={on_key_up}
/>

<input
	bind:this={file_input}
	type="file"
	accept=".txt"
	class="hidden"
	onchange={(e) => {
		const file = e.currentTarget.files?.[0];
		if (file) void import_file(file);
		e.currentTarget.value = '';
	}}
/>

<Modal
	scene="inhabited_solar_system"
	{open}
	title={t('System Forge')}
	subtitle={t(
		'Design star systems planet by planet and use them anywhere on your map.',
	)}
	tag={t('System mode')}
	width="full"
	flush
	on_close={() => {
		flush();
		ui.system_assign = null;
		ui.close();
	}}
>
	<div
		class="grid grid-cols-1 md:grid-cols-[16.5rem_1fr_23rem] h-full min-h-0 max-md:auto-rows-max max-md:overflow-y-auto"
	>
		<aside
			class="flex flex-col min-h-0 max-md:max-h-72 md:border-e max-md:border-b border-surface-200-800 bg-surface-100-900/40"
		>
			<div class="grid grid-cols-3 gap-1 p-2 border-b border-surface-200-800">
				<button
					class="btn btn-sm preset-filled-primary-500 px-1 text-xs"
					onclick={() => add_system('blank')}
				>
					<Icons.Plus class="size-3.5 shrink-0" />{t('New')}
				</button>
				<button
					class="btn btn-sm preset-tonal px-1 text-xs"
					title={t('Home system template')}
					onclick={() => add_system('home')}
				>
					<Icons.House class="size-3.5 shrink-0" />{t('Home')}
				</button>
				<button
					class="btn btn-sm preset-tonal px-1 text-xs"
					onclick={() => add_system('random')}
				>
					<Icons.Dices class="size-3.5 shrink-0" />{t('Random')}
				</button>
			</div>
			<ul class="grow overflow-auto p-1.5 flex flex-col gap-1">
				{#each systems as system (system.key)}
					{@const used = usage_count(system.key)}
					<li>
						<button
							class={[
								'w-full text-left rounded-md px-2.5 py-2 flex items-center gap-2.5 border transition-colors',
								system.key === current?.key ?
									'border-primary-500/70 bg-primary-500/10'
								:	'border-transparent hover:bg-surface-200-800/60',
							]}
							onclick={() => {
								current_key = system.key;
								reset_view();
								selected = null;
							}}
						>
							{@render sprite_icon(star_sprite(system.star_class), 'size-7')}
							<span class="min-w-0 grow">
								<span class="block text-sm font-semibold truncate">
									{system.name || system.key}
								</span>
								<span
									class="block font-mono text-[0.65rem] text-surface-500 truncate"
								>
									{system.bodies.length}
									{t('bodies')}{used ? ` · ${used} ${t('on map')}` : ''}
								</span>
							</span>
							{#if has_home_planet(system as CustomSystem)}
								<Icons.House class="size-3.5 text-primary-500 shrink-0" />
							{/if}
						</button>
					</li>
				{:else}
					<li class="text-sm text-surface-500 p-3 leading-relaxed">
						{t(
							'No systems yet. Create one, pick the home template or roll a random one.',
						)}
					</li>
				{/each}
			</ul>
			<div class="p-2 border-t border-surface-200-800 flex flex-col gap-1">
				<button
					class="btn btn-sm preset-tonal text-xs justify-start"
					onclick={() => file_input?.click()}
				>
					<Icons.FolderOpen class="size-3.5 shrink-0" />{t(
						'Import .txt (Solar System Editor)',
					)}
				</button>
				<button
					class="btn btn-sm preset-tonal text-xs justify-start"
					disabled={systems.length === 0}
					onclick={download_txt}
				>
					<Icons.Download class="size-3.5 shrink-0" />{t('Download all (.txt)')}
				</button>
			</div>
		</aside>

		<section
			class="relative min-h-0 min-w-0 flex flex-col bg-[#08080a] max-md:h-[68dvh] max-md:shrink-0"
		>
			{#if current}
				<div
					class="md:absolute md:top-3 md:left-3 md:right-3 md:z-10 md:flex md:flex-wrap md:items-center md:gap-1.5"
				>
					<div
						class="max-md:flex gap-1.5 max-md:overflow-x-auto p-2 max-md:border-b border-surface-200-800 max-md:*:shrink-0 md:contents"
					>
						<button
							class="btn btn-sm preset-tonal sf-glass"
							title="P"
							onclick={() => add_body('planet')}
						>
							{@render sprite_icon('pc_continental')}{t('Planet')}
						</button>
						<button
							class="btn btn-sm preset-tonal sf-glass"
							onclick={() => add_body('star')}
						>
							{@render sprite_icon('sc_g')}{t('Companion star')}
						</button>
						<button
							class="btn btn-sm preset-tonal sf-glass"
							title="B"
							onclick={add_belt}
						>
							{@render sprite_icon('pc_asteroid')}{t('Asteroid belt')}
						</button>
						<button
							class="btn btn-sm preset-tonal sf-glass"
							title="M"
							onclick={add_megastructure}
						>
							{@render sprite_icon('mega_gateway_ruined')}{t('Megastructure')}
						</button>
						<button
							class="btn btn-sm preset-tonal sf-glass"
							title="R"
							onclick={reroll}
						>
							<Icons.Dices class="size-4" />{t('Reroll')}
						</button>
					</div>
					<span class="grow max-md:hidden"></span>
					<div
						class="max-md:absolute bottom-2 right-2 z-10 max-md:flex items-center gap-1.5 md:contents"
					>
						<button
							class="sf-icon-btn sf-glass"
							title={t('Zoom out')}
							onclick={() => (view_zoom = Math.max(view_zoom / 1.25, min_zoom))}
						>
							<Icons.Minus class="size-4" />
						</button>
						<span class="font-mono text-xs w-12 text-center">
							{Math.round(view_zoom * 100)}%
						</span>
						<button
							class="sf-icon-btn sf-glass"
							title={t('Zoom in')}
							onclick={() => (view_zoom = Math.min(view_zoom * 1.25, 6))}
						>
							<Icons.Plus class="size-4" />
						</button>
						<button
							class="sf-icon-btn sf-glass"
							title={t('Reset camera')}
							onclick={reset_view}
						>
							<Icons.Crosshair class="size-4" />
						</button>
						<button
							class="sf-icon-btn sf-glass"
							aria-pressed={show_code}
							title={t('Show code')}
							onclick={() => (show_code = !show_code)}
						>
							<Icons.FileText class="size-4" />
						</button>
					</div>
				</div>
				<p class="md:hidden px-3 pt-2 text-xs text-surface-500">
					{t('Drag things to move them. Two fingers move and zoom the view.')}
				</p>
				{@const main = center_of(current, MAIN_STAR)}
				{@const star_active = is_picked(MAIN_STAR)}
				{@const star = star_info(current.star_class)}
				{@const star_half =
					current.star_size * 0.42 * star_scale(current.star_class)}
				<svg
					bind:this={svg}
					class="grow w-full h-full select-none touch-none"
					viewBox="{pan.x - view_radius} {pan.y - view_radius} {view_radius *
						2} {view_radius * 2}"
					role="application"
					onwheel={on_wheel}
					onpointerdowncapture={on_finger_down}
					onpointerdown={(e) => {
						if (e.target === svg) selected = null;
					}}
				>
					<defs>
						<radialGradient id="sf-shade" cx="0.12" cy="0.5" r="0.95">
							<stop offset="0" stop-color="#000" stop-opacity="0" />
							<stop offset="0.45" stop-color="#000" stop-opacity="0.08" />
							<stop offset="0.8" stop-color="#000" stop-opacity="0.62" />
							<stop offset="1" stop-color="#000" stop-opacity="0.82" />
						</radialGradient>
						<radialGradient id="sf-star-glow">
							<stop offset="0" stop-color={star.color} stop-opacity="0.9" />
							<stop offset="0.35" stop-color={star.color} stop-opacity="0.25" />
							<stop offset="1" stop-color={star.color} stop-opacity="0" />
						</radialGradient>
						<pattern
							id="sf-grid"
							width="20"
							height="20"
							patternUnits="userSpaceOnUse"
						>
							<path
								d="M 20 0 L 0 0 0 20"
								fill="none"
								stroke="rgba(255,255,255,0.035)"
								stroke-width="0.4"
							/>
						</pattern>
					</defs>
					<rect
						x={pan.x - view_radius * 3}
						y={pan.y - view_radius * 3}
						width={view_radius * 6}
						height={view_radius * 6}
						fill="url(#sf-grid)"
						pointer-events="none"
					/>
					{#each current.belts as belt (belt.id)}
						{@const type =
							BELT_TYPES.find((b) => b.id === belt.type) ?? BELT_TYPES[0]}
						{@const active = is_picked(belt.id)}
						{@const center = center_of(current, belt.parent)}
						<circle
							cx={center.x}
							cy={center.y}
							r={belt.radius}
							fill="none"
							stroke={type.color}
							stroke-opacity={active ? 0.3 : 0.14}
							stroke-width="9"
							class="cursor-grab outline-none"
							role="button"
							tabindex="-1"
							onpointerdown={(e) => {
								e.stopPropagation();
								if (pick(e, 'belt', belt.id)) start_drag(e, 'belt', belt.id);
							}}
						/>
						{#each belt_rocks(belt.radius) as rock, i (i)}
							<image
								href={asset(
									`/art/sprites/${belt.type === 'icy_asteroid_belt' ? 'rock_ice_asteroid' : 'rock_asteroid'}.webp`,
								)}
								x={-rock.size / 2}
								y={-rock.size / 2}
								width={rock.size}
								height={rock.size}
								transform="translate({center.x + rock.x} {center.y +
									rock.y}) rotate({rock.turn})"
								pointer-events="none"
							/>
						{/each}
						{#if active}
							<circle
								cx={center.x}
								cy={center.y}
								r={belt.radius}
								fill="none"
								stroke="#e5322d"
								stroke-width="0.6"
								stroke-dasharray="3 3"
								pointer-events="none"
							/>
						{/if}
					{/each}
					{#each current.megastructures as mega (mega.id)}
						{@const info = megastructure_info(mega.type)}
						{@const active = is_picked(mega.id)}
						{#if info.placement === 'ring'}
							<circle
								r={mega.orbit}
								fill="none"
								stroke={active ? '#c3cddd' : '#8792a6'}
								stroke-width="7"
								pathLength="100"
								stroke-dasharray={mega_done(mega) ? '24.4 0.6' : '21 4'}
								transform="rotate({mega.angle})"
								class="cursor-grab outline-none"
								role="button"
								tabindex="-1"
								onpointerdown={(e) => {
									e.stopPropagation();
									if (pick(e, 'mega', mega.id)) start_drag(e, 'mega', mega.id);
								}}
							/>
							{#each ['#3f8fc4', '#58a860'] as color, i (color)}
								<circle
									r={mega.orbit - 0.8}
									fill="none"
									stroke={color}
									stroke-width="3.4"
									pathLength="100"
									stroke-dasharray={mega_done(mega) ? '23.6 26.4' : '20 30'}
									stroke-dashoffset={-0.4 - i * 25}
									opacity={mega_done(mega) ? 1 : 0.45}
									transform="rotate({mega.angle})"
									pointer-events="none"
								/>
							{/each}
						{:else if surrounds_star(mega.type)}
							{@const center =
								dragging?.id === mega.id && drag_point ?
									drag_point
								:	mega_position(mega)}
							{@const anchor_body = current.bodies.find(
								(b) => b.id === mega.anchor,
							)}
							<circle
								cx={center.x}
								cy={center.y}
								r={anchor_body ?
									body_radius(anchor_body.size) + 6
								:	current.star_size * 0.42 + 8}
								fill="none"
								stroke={info.color}
								stroke-opacity={active ? 0.6 : 0.2}
								stroke-width="2.5"
								stroke-dasharray={mega_done(mega) ? 'none' : '5 2'}
								class="cursor-grab outline-none"
								role="button"
								tabindex="-1"
								onpointerdown={(e) => {
									e.stopPropagation();
									if (pick(e, 'mega', mega.id)) start_drag(e, 'mega', mega.id);
								}}
							/>
						{/if}
					{/each}
					{#each orbits as orbit (orbit.key)}
						<circle
							cx={orbit.x}
							cy={orbit.y}
							r={orbit.r}
							fill="none"
							stroke="rgba(255,255,255,0.12)"
							stroke-width="0.5"
							pointer-events="none"
						/>
					{/each}
					{#if current.star_orbit > 0}
						<path
							d="M -3 0 H 3 M 0 -3 V 3"
							stroke="rgba(255,255,255,0.35)"
							stroke-width="0.6"
							pointer-events="none"
						/>
					{/if}
					<circle
						cx={main.x}
						cy={main.y}
						r={current.star_size * 1.8}
						fill="url(#sf-star-glow)"
						pointer-events="none"
					/>
					<image
						href={asset(`/art/sprites/${star_sprite(current.star_class)}.webp`)}
						x={main.x - star_half}
						y={main.y - star_half}
						width={star_half * 2}
						height={star_half * 2}
						pointer-events="none"
					/>
					<circle
						cx={main.x}
						cy={main.y}
						r={Math.max(current.star_size * 0.42 + 1.4, touch_radius)}
						fill="transparent"
						class="cursor-grab outline-none"
						role="button"
						tabindex="-1"
						aria-label={t('Main star')}
						onpointerdown={(e) => {
							e.stopPropagation();
							if (pick(e, 'star', MAIN_STAR)) start_drag(e, 'star', MAIN_STAR);
						}}
					/>
					{#if star_active}
						<circle
							cx={main.x}
							cy={main.y}
							r={current.star_size * 0.42 + 2.5}
							fill="none"
							stroke="#e5322d"
							stroke-width="1"
							pointer-events="none"
						/>
					{/if}
					{#each current.bodies as body (body.id)}
						{@const position = center_of(current, body.id)}
						{@const info = planet_info(
							body.kind === 'star' ? body.class : body.class,
						)}
						{@const r = body_radius(body.size)}
						{@const sprite = planet_sprite(body.class)}
						{@const half =
							body.kind === 'star' ? r * star_scale(body.class) : r / 0.86}
						{@const active = is_picked(body.id)}
						<g
							transform="translate({position.x} {position.y})"
							class="cursor-grab outline-none"
							role="button"
							tabindex="-1"
							onpointerdown={(e) => {
								e.stopPropagation();
								if (pick(e, 'body', body.id)) start_drag(e, 'body', body.id);
							}}
						>
							{#if touch_radius > r}
								<circle r={touch_radius} fill="transparent" />
							{/if}
							{#if body.kind === 'star'}
								<circle r={r * 3} fill={info.color} opacity="0.12" />
							{/if}
							{#if body.ring}
								{@render planet_ring(r, 0)}
							{/if}
							<circle r={r + 1} fill={sprite ? 'transparent' : info.color} />
							{#if sprite}
								<image
									href={asset(`/art/sprites/${sprite}.webp`)}
									x={-half}
									y={-half}
									width={half * 2}
									height={half * 2}
									pointer-events="none"
								/>
							{/if}
							{#if body.kind === 'planet' && has_shade(body.class)}
								<circle
									r={r + 0.2}
									fill="url(#sf-shade)"
									transform="rotate({to_polar(position.x, position.y).angle})"
									pointer-events="none"
								/>
							{/if}
							{#if body.ring}
								{@render planet_ring(r, 1)}
							{/if}
							{#if active}
								<circle
									r={r + 1.4}
									fill="none"
									stroke="#e5322d"
									stroke-width="1"
								/>
							{/if}
							{#if body.home}
								<circle
									r={r + 3}
									fill="none"
									stroke="#e5322d"
									stroke-width="0.8"
									stroke-dasharray="2 1.5"
								/>
							{/if}
							{#if active}
								<circle
									r={r + 6}
									fill="none"
									stroke="#e5322d"
									stroke-opacity="0.5"
									stroke-width="0.5"
								/>
							{/if}
						</g>
						{#each body.moons as moon (moon.id)}
							{@const m = moon_position(body, moon)}
							{#if active}
								<circle
									cx={position.x}
									cy={position.y}
									r={r + moon.orbit * 0.9}
									fill="none"
									stroke="rgba(255,255,255,0.18)"
									stroke-width="0.4"
									pointer-events="none"
								/>
							{/if}
							{@const mr = Math.max(1.2, moon.size * 0.22)}
							<image
								href={asset(`/art/sprites/${planet_sprite(moon.class)}.webp`)}
								x={m.x - mr / 0.86}
								y={m.y - mr / 0.86}
								width={(mr / 0.86) * 2}
								height={(mr / 0.86) * 2}
								pointer-events="none"
							/>
							{#if has_shade(moon.class)}
								<circle
									r={mr + 0.1}
									fill="url(#sf-shade)"
									transform="translate({m.x} {m.y}) rotate({to_polar(m.x, m.y)
										.angle})"
									pointer-events="none"
								/>
							{/if}
							<circle
								cx={m.x}
								cy={m.y}
								r={Math.max(
									Math.max(1.2, moon.size * 0.22) + 2.5,
									Math.min(
										touch_radius,
										Math.hypot(m.x - position.x, m.y - position.y) * 0.5,
									),
								)}
								fill="transparent"
								class="cursor-grab outline-none"
								role="button"
								tabindex="-1"
								aria-label={t('Moon')}
								onpointerdown={(e) => {
									e.stopPropagation();
									if (pick(e, 'body', body.id)) start_drag(e, 'moon', moon.id);
								}}
							/>
						{/each}
						{#if view_zoom > 0.7 && (!quiet_labels.has(body.id) || selected?.id === body.id)}
							<text
								x={position.x}
								y={position.y + r + 7}
								text-anchor="middle"
								font-size={5.5 / Math.sqrt(view_zoom)}
								fill={active ? '#ffffff' : 'rgba(255,255,255,0.6)'}
								font-family="Inter"
								pointer-events="none"
							>
								{body_label(body)}
							</text>
						{/if}
					{/each}
					{#each current.megastructures.filter( (m) => surrounds_star(m.type), ) as mega (mega.id)}
						{@const center =
							dragging?.id === mega.id && drag_point ?
								drag_point
							:	mega_position(mega)}
						{@const anchor_body = current.bodies.find(
							(b) => b.id === mega.anchor,
						)}
						{@const half =
							(anchor_body ?
								body_radius(anchor_body.size) + 6
							:	current.star_size * 0.42 + 8) / 0.84}
						<image
							href={asset(
								`/art/sprites/${megastructure_sprite(mega.type)}.webp`,
							)}
							x={center.x - half}
							y={center.y - half}
							width={half * 2}
							height={half * 2}
							pointer-events="none"
							style:filter={(
								mega_done(mega) ||
								megastructure_info(mega.type).group === 'scenery'
							) ?
								'none'
							:	'saturate(0.55) brightness(0.72)'}
						/>
					{/each}
					{#each current.megastructures as mega, i (mega.id)}
						{@const info = megastructure_info(mega.type)}
						{@const active = is_picked(mega.id)}
						{#if info.placement !== 'ring' && !surrounds_star(mega.type)}
							{@const position = icon_position(mega, i)}
							{@const scale = Math.max(1, view_radius / 180)}
							<g
								transform="translate({position.x} {position.y}) scale({scale})"
								class="cursor-grab outline-none"
								role="button"
								tabindex="-1"
								onpointerdown={(e) => {
									e.stopPropagation();
									if (pick(e, 'mega', mega.id)) start_drag(e, 'mega', mega.id);
								}}
							>
								<circle
									r={Math.max(9, touch_radius / scale)}
									fill="transparent"
								/>
								<image
									href={asset(
										`/art/sprites/${megastructure_sprite(mega.type)}.webp`,
									)}
									x="-10"
									y="-10"
									width="20"
									height="20"
									pointer-events="none"
									style:filter={(
										mega_done(mega) ||
										megastructure_info(mega.type).group === 'scenery'
									) ?
										'none'
									:	'saturate(0.55) brightness(0.72)'}
								/>
								{#if active}
									<circle
										r="10.5"
										fill="none"
										stroke="#e5322d"
										stroke-width="0.9"
										stroke-dasharray="3 2"
										pointer-events="none"
									/>
								{/if}
								{#if view_zoom > 0.7}
									<text
										y={10 + 6 / scale}
										text-anchor="middle"
										font-size={5.5 / Math.sqrt(view_zoom) / scale}
										fill={active ? '#ffffff' : 'rgba(255,255,255,0.6)'}
										font-family="Inter"
										pointer-events="none"
									>
										{t(info.name)}
									</text>
								{/if}
							</g>
						{/if}
					{/each}
					{#if drop_target}
						<circle
							cx={drop_target.x}
							cy={drop_target.y}
							r={drop_target.r + 5}
							fill="none"
							stroke="#e5322d"
							stroke-width="1.2"
							stroke-dasharray="3 2"
							pointer-events="none"
						/>
					{/if}
				</svg>
				<p
					class="max-md:hidden absolute bottom-3 left-3 text-[0.7rem] text-surface-500 sf-glass px-2 py-1 pointer-events-none"
				>
					{t(
						'Drag to move. Ctrl + click selects several. Ctrl D duplicates. WASD moves around. Shift snaps. Wheel zooms. Delete removes.',
					)}
				</p>
				{#if show_code}
					<pre
						class="absolute top-14 max-md:top-24 max-md:left-3 right-3 bottom-3 max-md:bottom-14 md:w-[26rem] md:max-w-[60%] overflow-auto sf-glass p-3 text-[0.7rem] font-mono leading-relaxed sf-fade-in">{system_code(
							$state.snapshot(current) as CustomSystem,
						)}</pre>
				{/if}
			{:else}
				<div class="grow grid place-items-center p-8 text-center">
					<div class="max-w-sm flex flex-col items-center gap-3">
						<Icons.Orbit class="size-14 text-primary-500" />
						<h3 class="text-lg font-bold">
							{t('Forge your first star system')}
						</h3>
						<p class="text-sm text-surface-500">
							{t(
								'Pick a star, place planets and moons, add asteroid belts and mark a home world. Then use the design on any system of your map.',
							)}
						</p>
						<div class="flex gap-2 mt-2">
							<button
								class="btn preset-filled-primary-500 sf-btn-glow"
								onclick={() => add_system('home')}
							>
								<Icons.House class="size-4" />{t('Home system')}
							</button>
							<button
								class="btn preset-tonal"
								onclick={() => add_system('random')}
							>
								<Icons.Dices class="size-4" />{t('Random')}
							</button>
						</div>
					</div>
				</div>
			{/if}
		</section>

		<aside
			class="min-h-0 md:overflow-auto md:border-s max-md:border-t border-surface-200-800 p-3 md:p-4 flex flex-col gap-4"
		>
			{#if current}
				<section class="flex flex-col gap-2.5">
					<div class="sf-tag">{t('System')}</div>
					<label class="flex flex-col gap-1">
						<span class="label-text text-xs">{t('Name')}</span>
						<input
							class="input bg-surface-100-900 ring-surface-200-800"
							bind:value={current.name}
							oninput={schedule_commit}
						/>
					</label>
					<label class="flex flex-col gap-1">
						<span class="label-text text-xs">{t('Initializer ID')}</span>
						<input
							class="input bg-surface-100-900 ring-surface-200-800 font-mono text-xs"
							value={current.key}
							onchange={(e) => rename_key(e.currentTarget.value)}
						/>
					</label>
					<div class="grid grid-cols-[1fr_6rem] gap-2">
						<label class="flex flex-col gap-1">
							<span class="label-text text-xs">{t('Star')}</span>
							<select
								class="select bg-surface-100-900 ring-surface-200-800 text-sm"
								bind:value={current.star_class}
								onchange={schedule_commit}
							>
								{#each STAR_CLASSES as option (option.id)}
									<option value={option.id}>{t(option.name)}</option>
								{/each}
							</select>
						</label>
						<label class="flex flex-col gap-1">
							<span class="label-text text-xs">{t('Size')}</span>
							<input
								type="number"
								min="5"
								max="60"
								class="input bg-surface-100-900 ring-surface-200-800"
								bind:value={current.star_size}
								onchange={schedule_commit}
							/>
						</label>
					</div>
					{#if !selected}
						<SceneBanner
							scene={star_scene(current.star_class)}
							label={t(star_info(current.star_class).name)}
						/>
					{/if}
					{#if reach > MAX_REACH}
						<p class="text-xs text-warning-500 leading-relaxed">
							{t(
								'This system reaches {reach} units from the center. Past {max}, the game writes a "too big" warning in its log and ships take much longer to cross it.',
								{ reach, max: MAX_REACH },
							)}
						</p>
					{/if}
					<div class="flex gap-1.5">
						<button
							class="btn btn-sm preset-tonal grow text-xs"
							onclick={duplicate_system}
						>
							<Icons.Copy class="size-3.5 shrink-0" />{t('Duplicate')}
						</button>
						<button
							class="btn btn-sm preset-tonal grow text-xs"
							onclick={copy_code}
						>
							<Icons.FileText class="size-3.5 shrink-0" />{t('Copy code')}
						</button>
						<button
							class="btn btn-sm preset-tonal text-xs hover:text-error-500"
							title={t('Delete')}
							onclick={delete_system}
						>
							<Icons.Trash class="size-3.5 shrink-0" />
						</button>
					</div>
				</section>

				{#if picks.length > 1}
					<section
						class="flex flex-col gap-2.5 sf-panel sf-accent-bar p-3 ps-4 sf-fade-in"
					>
						<div class="flex items-center justify-between gap-2">
							<div class="sf-tag">
								{t('{count} items selected', { count: picks.length })}
							</div>
							{@render item_actions()}
						</div>
						{@render select_actions()}
						{@render orbit_parent()}
						<p class="text-xs text-surface-500 leading-relaxed">
							{t(
								'Drag one of them to move them all. Ctrl + click adds or removes items.',
							)}
						</p>
					</section>
				{:else if selected?.kind === 'star'}
					<section
						class="flex flex-col gap-2.5 sf-panel sf-accent-bar p-3 ps-4 sf-fade-in"
					>
						<div class="sf-tag">{t('Main star')}</div>
						<SceneBanner
							scene={star_scene(current.star_class)}
							label={t(star_info(current.star_class).name)}
						/>
						{@render star_actions()}
						<div class="grid grid-cols-2 gap-2">
							<label class="flex flex-col gap-1">
								<span class="label-text text-xs">
									{t('Distance from the center')}
								</span>
								<input
									type="number"
									min="0"
									class="input bg-surface-100-900 ring-surface-200-800 px-2"
									bind:value={current.star_orbit}
									onchange={schedule_commit}
								/>
							</label>
							<label class="flex flex-col gap-1">
								<span class="label-text text-xs">{t('Angle')}</span>
								<input
									type="number"
									class="input bg-surface-100-900 ring-surface-200-800 px-2"
									bind:value={current.star_angle}
									onchange={schedule_commit}
								/>
							</label>
						</div>
						<button
							class="btn btn-sm preset-tonal text-xs"
							onclick={take_center}
						>
							<Icons.Orbit class="size-3.5 shrink-0" />
							{t('Tie the center orbits to this star')}
						</button>
						<p class="text-xs text-surface-500 leading-relaxed">
							{t(
								'Drag the star to take it out of the center. What orbits it moves along.',
							)}
						</p>
					</section>
				{:else if selected_body}
					{@const body = selected_body}
					{@const classes =
						body.kind === 'star' ? STAR_BODY_CLASSES : PLANET_CLASSES}
					<section
						class="flex flex-col gap-2.5 sf-panel sf-accent-bar p-3 ps-4 sf-fade-in"
					>
						<div class="flex items-center justify-between">
							<div class="sf-tag">
								{body.kind === 'star' ? t('Companion star') : t('Planet')}
							</div>
							{@render item_actions()}
						</div>
						{@render select_actions()}
						<SceneBanner
							scene={planet_scene(body.class)}
							label={t(planet_info(body.class).name)}
							icon={planet_icon(body.class)}
						/>
						{#if body.kind === 'star'}
							{@render star_actions()}
						{/if}
						<label class="flex flex-col gap-1">
							<span class="label-text text-xs">{t('Name')}</span>
							<input
								class="input bg-surface-100-900 ring-surface-200-800"
								placeholder={t('Automatic')}
								bind:value={body.name}
								oninput={schedule_commit}
							/>
						</label>
						<label class="flex flex-col gap-1">
							<span class="label-text text-xs">{t('Class')}</span>
							<select
								class="select bg-surface-100-900 ring-surface-200-800 text-sm"
								bind:value={body.class}
								onchange={schedule_commit}
							>
								{#if body.kind === 'planet'}
									<option value={IDEAL_CLASS}>
										{t('Species ideal class')}
									</option>
								{/if}
								{#each classes as option (option.id)}
									<option value={option.id}>{t(option.name)}</option>
								{/each}
								{#if !classes.some((c) => c.id === body.class) && body.class !== IDEAL_CLASS}
									<option value={body.class}>{body.class}</option>
								{/if}
							</select>
						</label>
						{@render planet_dlc(body.class)}
						{@render orbit_parent()}
						<div class="grid grid-cols-3 gap-2">
							<label class="flex flex-col gap-1">
								<span class="label-text text-xs">
									{body.kind === 'star' && body.parent === CENTER ?
										t('Distance')
									:	t('Orbit')}
								</span>
								<input
									type="number"
									min="0"
									class="input bg-surface-100-900 ring-surface-200-800 px-2"
									bind:value={body.orbit}
									onchange={schedule_commit}
								/>
							</label>
							<label class="flex flex-col gap-1">
								<span class="label-text text-xs">{t('Angle')}</span>
								<input
									type="number"
									class="input bg-surface-100-900 ring-surface-200-800 px-2"
									bind:value={body.angle}
									onchange={schedule_commit}
								/>
							</label>
							<label class="flex flex-col gap-1">
								<span class="label-text text-xs">{t('Size')}</span>
								<input
									type="number"
									min="1"
									max="60"
									class="input bg-surface-100-900 ring-surface-200-800 px-2"
									bind:value={body.size}
									onchange={schedule_commit}
								/>
							</label>
						</div>
						<div class="flex flex-wrap gap-x-4 gap-y-1.5 text-sm">
							<label class="flex items-center gap-2 cursor-pointer">
								<input
									type="checkbox"
									class="checkbox size-4"
									bind:checked={body.ring}
									onchange={schedule_commit}
								/>
								{t('Ring')}
							</label>
							{#if body.kind === 'planet'}
								<label class="flex items-center gap-2 cursor-pointer">
									<input
										type="checkbox"
										class="checkbox size-4"
										checked={body.home}
										onchange={(e) => set_home(body, e.currentTarget.checked)}
									/>
									{t('Home world')}
								</label>
							{/if}
						</div>
						{#if body.home}
							<p class="text-xs text-surface-500">
								{t(
									'The empire that spawns here starts on this planet. Put the system on a spawn point of your map.',
								)}
							</p>
						{/if}
						{#if body.kind === 'planet' && !body.home && can_host_pre_ftl(body.class)}
							<PreFtlEditor
								bind:preftl={body.preftl}
								on_change={schedule_commit}
							/>
						{/if}
						{#if body.kind === 'planet'}
							<div class="flex items-center justify-between mt-1">
								<span class="sf-tag">{t('Moons')} ({body.moons.length})</span>
								<button
									class="btn btn-sm preset-tonal h-7 text-xs"
									onclick={() => {
										const last = body.moons.at(-1);
										body.moons.push(
											make_moon({
												orbit: (last?.orbit ?? 2) + 4,
												angle: Math.round(Math.random() * 360),
											}),
										);
										schedule_commit();
									}}
								>
									<Icons.Plus class="size-3.5 shrink-0" />{t('Moon')}
								</button>
							</div>
							{#each body.moons as moon, i (moon.id)}
								<div
									class="grid grid-cols-[1fr_3.2rem_3.2rem_1.75rem_1.75rem] gap-1 items-end"
								>
									<label class="flex flex-col gap-0.5">
										{#if i === 0}<span class="label-text text-[0.65rem]">
												{t('Class')}
											</span>{/if}
										<select
											class="select h-8 py-0 bg-surface-100-900 ring-surface-200-800 text-xs"
											bind:value={moon.class}
											onchange={schedule_commit}
										>
											{#each PLANET_CLASSES as option (option.id)}
												<option value={option.id}>{t(option.name)}</option>
											{/each}
										</select>
									</label>
									<label class="flex flex-col gap-0.5">
										{#if i === 0}<span class="label-text text-[0.65rem]">
												{t('Size')}
											</span>{/if}
										<input
											type="number"
											min="1"
											class="input h-8 px-1.5 bg-surface-100-900 ring-surface-200-800 text-xs"
											bind:value={moon.size}
											onchange={schedule_commit}
										/>
									</label>
									<label class="flex flex-col gap-0.5">
										{#if i === 0}<span class="label-text text-[0.65rem]">
												{t('Orbit')}
											</span>{/if}
										<input
											type="number"
											min="1"
											class="input h-8 px-1.5 bg-surface-100-900 ring-surface-200-800 text-xs"
											bind:value={moon.orbit}
											onchange={schedule_commit}
										/>
									</label>
									<button
										class="sf-icon-btn size-7!"
										title={t('Duplicate')}
										onclick={() => duplicate_moon(body, moon.id)}
									>
										<Icons.Copy class="size-3.5 shrink-0" />
									</button>
									<button
										class="sf-icon-btn size-7! hover:text-error-500"
										title={t('Delete')}
										onclick={() => {
											body.moons = body.moons.filter((m) => m.id !== moon.id);
											schedule_commit();
										}}
									>
										<Icons.X class="size-3.5 shrink-0" />
									</button>
								</div>
								{@render planet_dlc(moon.class)}
								{#if can_host_pre_ftl(moon.class)}
									<PreFtlEditor
										bind:preftl={moon.preftl}
										on_change={schedule_commit}
									/>
								{/if}
							{/each}
						{/if}
					</section>
				{:else if selected_belt}
					{@const belt = selected_belt}
					<section
						class="flex flex-col gap-2.5 sf-panel sf-accent-bar p-3 ps-4 sf-fade-in"
					>
						<div class="flex items-center justify-between">
							<div class="sf-tag">{t('Asteroid belt')}</div>
							{@render item_actions()}
						</div>
						{@render select_actions()}
						<SceneBanner scene={belt_scene(belt.type)} />
						{@render orbit_parent()}
						<div class="grid grid-cols-2 gap-2">
							<label class="flex flex-col gap-1">
								<span class="label-text text-xs">{t('Type')}</span>
								<select
									class="select bg-surface-100-900 ring-surface-200-800 text-sm"
									bind:value={belt.type}
									onchange={schedule_commit}
								>
									{#each BELT_TYPES as option (option.id)}
										<option value={option.id}>{t(option.name)}</option>
									{/each}
								</select>
							</label>
							<label class="flex flex-col gap-1">
								<span class="label-text text-xs">{t('Radius')}</span>
								<input
									type="number"
									min="10"
									class="input bg-surface-100-900 ring-surface-200-800"
									bind:value={belt.radius}
									onchange={schedule_commit}
								/>
							</label>
							{#if belt_as_rocks(current as CustomSystem, belt)}
								<p class="text-xs text-surface-500 leading-relaxed">
									{t(
										'The game only accepts asteroid belts around the center of the system. Around a loose star, the export makes a ring of real asteroids instead.',
									)}
								</p>
							{/if}
						</div>
					</section>
				{:else if selected_mega}
					{@const mega = selected_mega}
					{@const info = megastructure_info(mega.type)}
					{@const anchors = mega_anchors(mega.type)}
					{@const stage = megastructure_stage(mega)}
					{@const stages = megastructure_stages(mega.type)}
					<section
						class="flex flex-col gap-2.5 sf-panel sf-accent-bar p-3 ps-4 sf-fade-in"
					>
						<div class="flex items-center justify-between">
							<div class="sf-tag">{t('Megastructure')}</div>
							{@render item_actions()}
						</div>
						{@render select_actions()}
						<SceneBanner
							scene={megastructure_scene(mega.type)}
							label={t(info.name)}
						/>
						<label class="flex flex-col gap-1">
							<span class="label-text text-xs">{t('Type')}</span>
							<select
								class="select bg-surface-100-900 ring-surface-200-800 text-sm"
								value={mega.type}
								onchange={(e) => set_mega_type(mega, e.currentTarget.value)}
							>
								<optgroup label={t('Megastructures')}>
									{#each MEGASTRUCTURE_TYPES.filter((o) => !o.group) as option (option.id)}
										<option value={option.id}>{t(option.name)}</option>
									{/each}
								</optgroup>
								<optgroup label={t('Medium and small structures')}>
									{#each MEGASTRUCTURE_TYPES.filter((o) => o.group === 'mid') as option (option.id)}
										<option value={option.id}>{t(option.name)}</option>
									{/each}
								</optgroup>
								<optgroup label={t('Ruins without repair')}>
									{#each MEGASTRUCTURE_TYPES.filter((o) => o.group === 'scenery') as option (option.id)}
										<option value={option.id}>{t(option.name)}</option>
									{/each}
								</optgroup>
								<optgroup label={t('Endgame')}>
									{#each MEGASTRUCTURE_TYPES.filter((o) => o.group === 'endgame') as option (option.id)}
										<option value={option.id}>{t(option.name)}</option>
									{/each}
								</optgroup>
							</select>
						</label>
						{#if info.placement !== 'ring'}
							<label class="flex flex-col gap-1">
								<span class="label-text text-xs">{t('Location')}</span>
								<select
									class="select bg-surface-100-900 ring-surface-200-800 text-sm"
									bind:value={mega.anchor}
									onchange={schedule_commit}
								>
									{#if info.placement === 'free'}
										<option value="">{t('Free position')}</option>
									{/if}
									{#each anchors as anchor (anchor.id)}
										<option value={anchor.id}>{anchor.label}</option>
									{/each}
								</select>
							</label>
						{/if}
						{#if info.placement !== 'free' && info.placement !== 'ring' && anchors.length === 0}
							<p class="text-xs text-warning-500">
								{info.id === 'matter_decompressor_ruined' ?
									t('Add a black hole to this system to place it.')
								: info.id === 'orbital_arc_furnace_destroyed' ?
									t('Add a molten planet to this system to place it.')
								: info.placement === 'planet' ?
									t('Add a planet to this system to place it.')
								:	t('Add a neutron star or pulsar to this system to place it.')}
							</p>
						{/if}
						{#if !mega.anchor}
							{@render orbit_parent()}
							<div class="grid grid-cols-2 gap-2">
								<label class="flex flex-col gap-1">
									<span class="label-text text-xs">{t('Orbit')}</span>
									<input
										type="number"
										min="0"
										class="input bg-surface-100-900 ring-surface-200-800"
										bind:value={mega.orbit}
										onchange={schedule_commit}
									/>
								</label>
								<label class="flex flex-col gap-1">
									<span class="label-text text-xs">{t('Angle')}</span>
									<input
										type="number"
										class="input bg-surface-100-900 ring-surface-200-800"
										bind:value={mega.angle}
										onchange={schedule_commit}
									/>
								</label>
							</div>
						{/if}
						{#if stages.length > 1}
							<label class="flex flex-col gap-1">
								<span class="label-text text-xs">{t('Stage')}</span>
								<select
									class="select bg-surface-100-900 ring-surface-200-800 text-sm"
									value={stage}
									onchange={(e) => set_mega_stage(mega, e.currentTarget.value)}
								>
									{#each stages as option (option)}
										<option value={option}>
											{stage_label(mega.type, option)}
										</option>
									{/each}
								</select>
							</label>
						{/if}
						<p class="text-xs text-surface-500 leading-relaxed">
							{#if info.group === 'scenery'}
								{t(
									'The game has no way to repair it, so it stays in the system as scenery.',
								)}
							{:else if mega.type === 'grand_archive_0'}
								{t(
									'Starts built and without an owner, with the specimen exhibition and the vivarium for space creatures. Whoever claims the system gets it and cannot build a second one.',
								)}
							{:else if mega.type === 'cosmogenesis_needle'}
								{t('Scenery only.')}
							{:else if mega.type === 'crisis_sphere_ruined' && stage === mega.type}
								{t(
									'Starts ruined and without an owner. In the game, only an empire at the last crisis level can rebuild it.',
								)}
							{:else if info.no_complete}
								{t(
									'An orbital ring works as a starbase around its planet and needs an owner, so it can only start ruined. One restoration in the game rebuilds it for whoever restores it.',
								)}
							{:else if mega.type === 'habitat_central_complex_ruined' && mega_done(mega)}
								{t(
									'Starts as a finished habitat orbiting this planet, without an owner and ready to be colonized.',
								)}
							{:else if mega_done(mega)}
								{t(
									'Starts fully built and without an owner. Whoever claims the system gets it.',
								)}
							{:else if stage === mega.type && !info.no_ruin}
								{t(
									'Starts ruined and without an owner. One restoration in the game brings it back to full power.',
								)}
							{:else}
								{t(
									'Starts at this stage and without an owner. Whoever claims the system can keep building the next stages in the game.',
								)}
							{/if}
						</p>
						{#if mega.type === 'crisis_sphere_ruined'}
							<p class="text-xs text-warning-500 leading-relaxed">
								{t(
									'Endgame: whoever finishes this engine in the game can destroy the galaxy and win. From the construction stages on, whoever claims the system may be able to finish it.',
								)}
							</p>
						{:else if mega.type === 'cosmogenesis_needle'}
							<p class="text-xs text-warning-500 leading-relaxed">
								{t(
									'In the game, a finished Needle turns into a ship and needs an owner, so here it is only scenery: it shows the model, does nothing and does not lead to victory.',
								)}
							</p>
						{/if}
						{#if info.dlc}
							<DlcWarning
								dlc={info.dlc}
								text={t(
									'Requires the {dlc} DLC. Without it, the game will not create this megastructure.',
									{ dlc: info.dlc },
								)}
							/>
						{/if}
						{#if info.placement === 'ring'}
							<p class="text-xs text-surface-500 leading-relaxed">
								{mega_done(mega) ?
									t(
										'The mod export resizes the ring to close at this orbit. Keep planets away from it.',
									)
								:	t(
										'Placed as four ring sections on this orbit. Keep planets away from it.',
									)}
							</p>
						{/if}
						{#if mega.type === 'dyson_sphere_ruined' && !mega_done(mega)}
							<p class="text-xs text-warning-500 leading-relaxed">
								{t(
									'When restored, it cools the system: molten and toxic planets become frozen and barren ones become frozen barren.',
								)}
							</p>
						{/if}
					</section>
				{:else}
					<section class="flex flex-col gap-1.5">
						<div class="sf-tag">{t('Bodies')}</div>
						<button
							class="flex items-center gap-2.5 rounded-md px-2 py-1.5 text-left hover:bg-surface-200-800/60"
							onclick={(e) => pick(e, 'star', MAIN_STAR)}
						>
							{@render sprite_icon(star_sprite(current.star_class), 'size-6')}
							<span class="text-sm grow truncate">{t('Main star')}</span>
							<span
								class="font-mono text-[0.65rem] text-surface-500 w-8 text-right"
							>
								{current.star_orbit}
							</span>
						</button>
						{#each body_tree as { body, depth } (body.id)}
							<button
								class="flex items-center gap-2.5 rounded-md px-2 py-1.5 text-left hover:bg-surface-200-800/60"
								style:padding-left="{0.5 + Math.min(depth, 4) * 1.1}rem"
								onclick={(e) => pick(e, 'body', body.id)}
							>
								{@render sprite_icon(
									planet_sprite(body.class) ?? 'pc_barren',
									'size-6',
								)}
								<span class="text-sm grow truncate">
									{body_label(body)}
								</span>
								{#if body.home}<Icons.House
										class="size-3.5 text-primary-500"
									/>{/if}
								{#if body.moons.length}<span
										class="font-mono text-[0.65rem] text-surface-500"
									>
										{body.moons.length} ☾
									</span>{/if}
								<span
									class="font-mono text-[0.65rem] text-surface-500 w-8 text-right"
								>
									{body.orbit}
								</span>
							</button>
						{/each}
						{#each current.belts as belt (belt.id)}
							<button
								class="flex items-center gap-2.5 rounded-md px-2 py-1.5 text-left hover:bg-surface-200-800/60"
								onclick={(e) => pick(e, 'belt', belt.id)}
							>
								{@render sprite_icon(
									belt.type === 'icy_asteroid_belt' ?
										'pc_ice_asteroid'
									:	'pc_asteroid',
									'size-6',
								)}
								<span class="text-sm grow">{t('Asteroid belt')}</span>
								<span
									class="font-mono text-[0.65rem] text-surface-500 w-8 text-right"
								>
									{belt.radius}
								</span>
							</button>
						{/each}
						{#each current.megastructures as mega (mega.id)}
							{@const info = megastructure_info(mega.type)}
							<button
								class="flex items-center gap-2.5 rounded-md px-2 py-1.5 text-left hover:bg-surface-200-800/60"
								onclick={(e) => pick(e, 'mega', mega.id)}
							>
								{@render sprite_icon(megastructure_sprite(mega.type), 'size-6')}
								<span class="text-sm grow truncate">{t(info.name)}</span>
								<span
									class="font-mono text-[0.65rem] text-surface-500 w-8 text-right"
								>
									{mega.anchor ? '·' : mega.orbit}
								</span>
							</button>
						{/each}
						<p class="text-xs text-surface-500 mt-1">
							{t('Click a planet on the left to edit it.')}
						</p>
					</section>
				{/if}

				<section
					class="mt-auto flex flex-col gap-2 pt-3 border-t border-surface-200-800"
				>
					{#if Option.isSome(assign_target)}
						<button
							class="btn preset-filled-primary-500 sf-btn-glow"
							onclick={assign_to_target}
						>
							<Icons.Check class="size-4" />
							{t('Use on system #{id}', { id: assign_target.value.id })}
						</button>
					{/if}
					<p class="text-xs text-surface-500 leading-relaxed">
						{t(
							'To use a design, right-click a system in the Tweak step and choose Design in System Forge, or pick it under Custom system in its details. Designs are saved with the project and go into the exported mod.',
						)}
					</p>
				</section>
			{/if}
		</aside>
	</div>
</Modal>
