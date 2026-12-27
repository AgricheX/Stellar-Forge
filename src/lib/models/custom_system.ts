import { Schema } from 'effect';

export const PreFtl = Schema.Struct({
	age: Schema.String,
	hive: Schema.Boolean,
	authority: Schema.String,
	ethics: Schema.Array(Schema.String),
	origin: Schema.String,
	name: Schema.String,
	species: Schema.String,
});
export type PreFtl = typeof PreFtl.Type;

export const Moon = Schema.Struct({
	id: Schema.String,
	name: Schema.String,
	class: Schema.String,
	orbit: Schema.Number,
	angle: Schema.Number,
	size: Schema.Number,
	preftl: Schema.optionalWith(Schema.NullOr(PreFtl), { default: () => null }),
});
export type Moon = typeof Moon.Type;

export const Body = Schema.Struct({
	id: Schema.String,
	kind: Schema.Literal('star', 'planet'),
	name: Schema.String,
	class: Schema.String,
	orbit: Schema.Number,
	angle: Schema.Number,
	size: Schema.Number,
	ring: Schema.Boolean,
	home: Schema.Boolean,
	parent: Schema.optionalWith(Schema.String, { default: () => '' }),
	preftl: Schema.optionalWith(Schema.NullOr(PreFtl), { default: () => null }),
	moons: Schema.Array(Moon),
});
export type Body = typeof Body.Type;

export const Belt = Schema.Struct({
	id: Schema.String,
	type: Schema.String,
	radius: Schema.Number,
	parent: Schema.optionalWith(Schema.String, { default: () => '' }),
});
export type Belt = typeof Belt.Type;

export const Megastructure = Schema.Struct({
	id: Schema.String,
	type: Schema.String,
	orbit: Schema.Number,
	angle: Schema.Number,
	anchor: Schema.String,
	parent: Schema.optionalWith(Schema.String, { default: () => '' }),
	complete: Schema.optionalWith(Schema.Boolean, { default: () => false }),
	stage: Schema.optionalWith(Schema.String, { default: () => '' }),
	offset: Schema.optionalWith(
		Schema.NullOr(
			Schema.Struct({ orbit: Schema.Number, angle: Schema.Number }),
		),
		{ default: () => null },
	),
});
export type Megastructure = typeof Megastructure.Type;

export const CustomSystem = Schema.Struct({
	key: Schema.String,
	name: Schema.String,
	star_class: Schema.String,
	star_size: Schema.Number,
	star_orbit: Schema.optionalWith(Schema.Number, { default: () => 0 }),
	star_angle: Schema.optionalWith(Schema.Number, { default: () => 0 }),
	bodies: Schema.Array(Body),
	belts: Schema.Array(Belt),
	megastructures: Schema.optionalWith(Schema.Array(Megastructure), {
		default: () => [],
	}),
});
export type CustomSystem = typeof CustomSystem.Type;
