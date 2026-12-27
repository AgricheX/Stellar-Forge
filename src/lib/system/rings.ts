export const RING_PARTS = ['tech', 'seam', 'habitable'] as const;

type RingPart = (typeof RING_PARTS)[number];

const NATIVE_ORBIT = 45;
const WRAPPED_SCALE = 10;

const PART_FIELDS: Record<RingPart, readonly string[]> = {
	tech: [
		'picture = pc_ringworld_section',
		'atmosphere_color = hsv { 0.50 0.2 0.8 }',
		'city_color_lut = "gfx/portraits/misc/colorcorrection_desert.dds"',
		'colonizable = no',
	],
	seam: [
		'picture = pc_ringworld_section',
		'atmosphere_color = hsv { 0.50 0.2 0.8 }',
		'city_color_lut = "gfx/portraits/misc/colorcorrection_desert.dds"',
		'colonizable = no',
	],
	habitable: [
		'picture = pc_ringworld',
		'atmosphere_color = hsv { 0.0 0.0 1.0 }',
		'show_city = yes',
		'city_color_lut = "gfx/portraits/misc/colorcorrection_continental.dds"',
		'colonizable = yes',
		'district_set = ring_world',
		'starting_district = district_rw_city',
		'ideal = yes',
		'starting_planet = no',
		'has_colonization_influence_cost = no',
		'uses_alternative_skies_for_moons = yes',
		'auto_trait_prio = { trait_auto_pc_ringworld_habitable_preference }',
		'modifier = { planet_resettlement_unemployed_destination_mult = 0.5 pop_environment_tolerance = 1.0 }',
		'carry_cap_per_free_district = @carry_cap_high',
	],
};

const TEXTS = [
	{
		language: 'english',
		parts: {
			tech: 'Giant Ring: Technical Segment',
			seam: 'Giant Ring: Seam',
			habitable: 'Giant Ring: Habitable Segment',
		},
		description: 'A colossal ring world, built far beyond the usual size.',
	},
	{
		language: 'braz_por',
		parts: {
			tech: 'Anel Gigante: Segmento Técnico',
			seam: 'Anel Gigante: Junção',
			habitable: 'Anel Gigante: Segmento Habitável',
		},
		description: 'Um mundo anel colossal, muito além do tamanho comum.',
	},
] as const;

function is_native_ring(orbit: number): boolean {
	return Math.round(orbit) === NATIVE_ORBIT;
}

export function ring_class(
	part: RingPart,
	orbit: number,
	resized: boolean,
): string {
	return resized && !is_native_ring(orbit) ?
			`pc_sf_ring_${Math.round(orbit)}_${part}`
		:	`pc_ringworld_${part}`;
}

function ring_scale(orbit: number): number {
	return Math.round((orbit / NATIVE_ORBIT) * 1000) / 1000;
}

function class_code(part: RingPart, orbit: number): string {
	const scale = ring_scale(orbit);
	const wrapped = scale >= WRAPPED_SCALE;
	return [
		`${ring_class(part, orbit, true)} = {`,
		'\tringworld = yes',
		`\tentity = "${wrapped ? `sf_ring_${Math.round(orbit)}_${part}_entity` : `ringworld_${part}_entity`}"`,
		'\tpreview_entity = "ringworld_01_damaged_full_entity"',
		'\ticon = GFX_planet_type_ringworld',
		'\ticon_large = GFX_planet_type_ringworld_big',
		`\tentity_scale = ${wrapped ? '1.0' : scale}`,
		'\tenable_tilt = no',
		'\tfixed_entity_scale = yes',
		'\tatmosphere_intensity = 1.0',
		'\tatmosphere_width = 0.5',
		'\textra_orbit_size = 0',
		'\textra_planet_count = 0',
		'\tchance_of_ring = 0.0',
		'\tplanet_size = 10',
		'\tmoon_size = 1',
		'\torbit_lines = no',
		'\tis_artificial_planet = yes',
		...PART_FIELDS[part].map((field) => `\t${field}`),
		'}',
	].join('\n');
}

function entity_code(part: RingPart, orbit: number): string {
	return [
		'entity = {',
		`\tname = "sf_ring_${Math.round(orbit)}_${part}_entity_01_entity"`,
		'\tcull_radius = 12000',
		'\tdefault_state = "idle"',
		'\tstate = { name = "idle" }',
		'\tlocator = { name = "locator1" position = { 0 0 0 } rotation = { 0 0 0 } }',
		`\tattach = { locator1 = "ringworld_${part}_entity_01_entity" }`,
		`\tscale = ${ring_scale(orbit)}`,
		'}',
	].join('\n');
}

export function ring_files(orbits: readonly number[]): Record<string, string> {
	const resized = [
		...new Set(
			orbits
				.map((orbit) => Math.round(orbit))
				.filter((orbit) => orbit > 0 && !is_native_ring(orbit)),
		),
	];
	if (resized.length === 0) return {};
	const pairs = resized.flatMap((orbit) =>
		RING_PARTS.map((part) => ({ part, orbit })),
	);
	const files: Record<string, string> = {
		'common/planet_classes/stellar_forge_rings.txt': `${pairs
			.map(({ part, orbit }) => class_code(part, orbit))
			.join('\n\n')}\n`,
	};
	const wrapped = pairs.filter(
		({ orbit }) => ring_scale(orbit) >= WRAPPED_SCALE,
	);
	if (wrapped.length > 0)
		files['gfx/models/planets/stellar_forge_rings.asset'] = `${wrapped
			.map(({ part, orbit }) => entity_code(part, orbit))
			.join('\n\n')}\n`;
	for (const { language, parts, description } of TEXTS)
		files[`localisation/${language}/stellar_forge_rings_l_${language}.yml`] =
			`\ufeffl_${language}:\n${pairs
				.flatMap(({ part, orbit }) => [
					` ${ring_class(part, orbit, true)}:0 "${parts[part]}"`,
					` ${ring_class(part, orbit, true)}_desc:0 "${description}"`,
				])
				.join('\n')}\n`;
	return files;
}
