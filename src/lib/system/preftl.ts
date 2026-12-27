import type { PreFtl } from '$lib/models/custom_system';
import { IDEAL_CLASS, planet_info } from './data';

type AgeInfo = {
	id: string;
	name: string;
	icon: string;
	colors: readonly [string, string];
	period: 'ancient' | 'medieval' | 'modern';
};

export const PRE_FTL_AGES: readonly AgeInfo[] = [
	{
		id: 'stone_age',
		name: 'Stone Age',
		icon: 'stone_age',
		colors: ['turquoise', 'green'],
		period: 'ancient',
	},
	{
		id: 'bronze_age',
		name: 'Bronze Age',
		icon: 'bronze_age',
		colors: ['green', 'dark_green'],
		period: 'ancient',
	},
	{
		id: 'iron_age',
		name: 'Iron Age',
		icon: 'iron_age',
		colors: ['purple', 'dark_purple'],
		period: 'medieval',
	},
	{
		id: 'late_medieval_age',
		name: 'Late Medieval Age',
		icon: 'medieval_age',
		colors: ['light_blue', 'blue'],
		period: 'medieval',
	},
	{
		id: 'renaissance_age',
		name: 'Renaissance Age',
		icon: 'renaissance_age',
		colors: ['pink', 'burgundy'],
		period: 'medieval',
	},
	{
		id: 'steam_age',
		name: 'Steam Age',
		icon: 'steam_age',
		colors: ['orange', 'red'],
		period: 'medieval',
	},
	{
		id: 'industrial_age',
		name: 'Industrial Age',
		icon: 'industrial_age',
		colors: ['beige', 'yellow'],
		period: 'modern',
	},
	{
		id: 'machine_age',
		name: 'Machine Age',
		icon: 'machine_age',
		colors: ['yellow', 'orange'],
		period: 'modern',
	},
	{
		id: 'atomic_age',
		name: 'Atomic Age',
		icon: 'atomic_age',
		colors: ['beige', 'brown'],
		period: 'modern',
	},
	{
		id: 'early_space_age',
		name: 'Early Space Age',
		icon: 'early_space_age',
		colors: ['grey', 'dark_grey'],
		period: 'modern',
	},
];

const ETHICS = [
	{ id: 'authoritarian', name: 'Authoritarian', opposite: 'egalitarian' },
	{ id: 'egalitarian', name: 'Egalitarian', opposite: 'authoritarian' },
	{ id: 'xenophobe', name: 'Xenophobe', opposite: 'xenophile' },
	{ id: 'xenophile', name: 'Xenophile', opposite: 'xenophobe' },
	{ id: 'militarist', name: 'Militarist', opposite: 'pacifist' },
	{ id: 'pacifist', name: 'Pacifist', opposite: 'militarist' },
	{ id: 'materialist', name: 'Materialist', opposite: 'spiritualist' },
	{ id: 'spiritualist', name: 'Spiritualist', opposite: 'materialist' },
] as const;

export const AUTHORITIES = [
	{ id: 'auth_democratic', name: 'Democratic', blocks: 'authoritarian' },
	{ id: 'auth_oligarchic', name: 'Oligarchic', blocks: '' },
	{ id: 'auth_dictatorial', name: 'Dictatorial', blocks: 'egalitarian' },
	{ id: 'auth_imperial', name: 'Imperial', blocks: 'egalitarian' },
] as const;

export const PRE_FTL_ORIGINS = [
	{ id: 'default', name: 'Standard', dlc: '' },
	{ id: 'mechanists', name: 'Mechanists', dlc: 'First Contact' },
	{ id: 'subterranean', name: 'Subterranean', dlc: 'First Contact + Overlord' },
] as const;

export function can_host_pre_ftl(planet_class: string): boolean {
	return (
		planet_class === IDEAL_CLASS ||
		planet_info(planet_class).group === 'habitable'
	);
}

export function make_pre_ftl(): PreFtl {
	return {
		age: 'random',
		hive: false,
		authority: 'random',
		ethics: [],
		origin: 'default',
		name: '',
		species: '',
	};
}

export function ethic_points(ethics: readonly string[]): number {
	return ethics.reduce(
		(sum, ethic) => sum + (ethic.startsWith('fanatic_') ? 2 : 1),
		0,
	);
}

function base_ethic(ethic: string): string {
	return ethic.replace(/^fanatic_/, '');
}

export function ethic_choices(ethics: readonly string[], index: number) {
	const others = ethics.filter((_, i) => i !== index);
	const used = others.map(base_ethic);
	const blocked = [
		...used,
		...used.map((id) => ETHICS.find((e) => e.id === id)?.opposite ?? ''),
	];
	const left = 3 - ethic_points(others);
	return ETHICS.filter((e) => !blocked.includes(e.id)).flatMap((e) => [
		{ id: e.id, name: e.name, fanatic: false },
		...(left >= 2 ?
			[{ id: `fanatic_${e.id}`, name: e.name, fanatic: true }]
		:	[]),
	]);
}

export function authority_allowed(
	authority: string,
	ethics: readonly string[],
): boolean {
	const info = AUTHORITIES.find((a) => a.id === authority);
	if (!info?.blocks) return true;
	return !ethics.some((ethic) => base_ethic(ethic) === info.blocks);
}

function quote(value: string): string {
	return `"${value.replaceAll('\\', '\\\\').replaceAll('"', '\\"')}"`;
}

function civics(period: AgeInfo['period'], hive: boolean): string[] {
	if (hive) {
		if (period === 'ancient')
			return ['civic_hive_secret_of_fire', 'civic_hive_the_wheel'];
		if (period === 'medieval')
			return ['civic_hive_burgeoning_nodes', 'civic_hive_flat_world_theory'];
		return [
			'civic_hive_centralized_consciousness',
			'civic_hive_atmospheric_pollution',
		];
	}
	if (period === 'ancient') return ['civic_secret_of_fire', 'civic_the_wheel'];
	if (period === 'medieval')
		return ['civic_landed_nobility', 'civic_flat_world_theory'];
	return ['civic_increasing_urbanization', 'civic_atmospheric_pollution'];
}

function civics_block(period: AgeInfo['period'], hive: boolean): string {
	return `civics = { ${civics(period, hive)
		.map((civic) => `civic = ${civic}`)
		.join(' ')} }`;
}

function flag_block(age: AgeInfo): string {
	return `icon = { category = "pre_ftl" file = "preftl_${age.icon}.dds" } background = { category = "backgrounds" file = "new_dawn.dds" } colors = { "${age.colors[0]}" "${age.colors[1]}" "null" "null" }`;
}

function age_lines(age: AgeInfo, tab: string): string[] {
	return [
		`${tab}set_graphical_culture = ${age.period === 'modern' ? 'industrial_01' : 'preindustrial_01'}`,
		`${tab}set_country_flag = ${age.id}`,
		`${tab}set_pre_ftl_age = ${age.id}`,
		`${tab}change_country_flag = { ${flag_block(age)} }`,
	];
}

export function pre_ftl_code(preftl: PreFtl, tab: string): string[] {
	const fixed = PRE_FTL_AGES.find((age) => age.id === preftl.age);
	const first = fixed ?? PRE_FTL_AGES[0]!;
	const hive = preftl.hive;
	const authority =
		hive ? 'auth_hive_mind'
		: (
			preftl.authority !== 'random' &&
			authority_allowed(preftl.authority, preftl.ethics)
		) ?
			preftl.authority
		:	'random';
	const ethics =
		hive ? 'ethos = { ethic = "ethic_gestalt_consciousness" }'
		: preftl.ethics.length > 0 && ethic_points(preftl.ethics) === 3 ?
			`ethos = { ${preftl.ethics.map((ethic) => `ethic = "ethic_${ethic}"`).join(' ')} }`
		:	'ethos = random';
	const origin =
		hive && preftl.origin === 'mechanists' ? 'default' : preftl.origin;
	const traits = [
		...(hive ? ['trait_hive_mind'] : []),
		...(origin === 'subterranean' ? ['trait_cave_dweller'] : []),
		'random_traits',
	];
	const lines = [
		`${tab}init_effect = {`,
		`${tab}\tset_planet_flag = pre_ftl_${origin}`,
		`${tab}\tcreate_species = {`,
		`${tab}\t\tname = ${preftl.species ? quote(preftl.species) : 'random'}`,
		`${tab}\t\tclass = random_pre_ftl`,
		`${tab}\t\tportrait = random`,
		`${tab}\t\thomeworld = this`,
		`${tab}\t\ttraits = { ${traits.map((trait) => `trait = ${trait}`).join(' ')} }`,
		`${tab}\t}`,
		`${tab}\tcreate_country = {`,
		`${tab}\t\tname = ${preftl.name ? quote(preftl.name) : 'random'}`,
		`${tab}\t\tauthority = ${authority}`,
		`${tab}\t\t${civics_block(first.period, hive)}`,
		`${tab}\t\tspecies = last_created_species`,
		`${tab}\t\t${ethics}`,
		`${tab}\t\tflag = { ${flag_block(first)} }`,
		`${tab}\t\torigin = "origin_default"`,
		`${tab}\t\ttype = primitive`,
		`${tab}\t}`,
		`${tab}\tlast_created_country = {`,
	];
	if (fixed) lines.push(...age_lines(fixed, `${tab}\t\t`));
	else {
		lines.push(`${tab}\t\trandom_list = {`);
		for (const age of PRE_FTL_AGES) {
			lines.push(`${tab}\t\t\t10 = {`, ...age_lines(age, `${tab}\t\t\t\t`));
			if (age.period !== first.period)
				lines.push(
					`${tab}\t\t\t\tchange_government = { authority = ${authority} ${civics_block(age.period, hive)} }`,
				);
			lines.push(`${tab}\t\t\t}`);
		}
		lines.push(`${tab}\t\t}`);
	}
	lines.push(
		`${tab}\t}`,
		`${tab}\tset_pre_ftl_origin = yes`,
		`${tab}\t${hive ? 'setup_pre_ftl_hive_planet' : 'setup_pre_ftl_planet'} = yes`,
		...(hive ? [] : [`${tab}\tpre_ftl_clean_up_effect = yes`]),
		`${tab}}`,
	);
	return lines;
}
