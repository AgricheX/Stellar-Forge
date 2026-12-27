<script lang="ts">
	import { asset } from '$app/paths';
	import { Icons } from './icons';

	type IconName = keyof typeof Icons;

	const SPRITES: Partial<Record<IconName, string>> = {
		Sparkle: 'sc_g',
		MapPin: 'pc_continental',
		Cloud: 'nebula',
		Galaxy: 'wormhole',
		Castle: 'mega_dyson_sphere_ruined',
		Orbit: 'pc_gas_giant',
	};

	let {
		icon,
		class: classes = 'size-4',
		large = 'size-5',
	}: { icon: IconName; class?: string; large?: string } = $props();

	const Icon = $derived(Icons[icon]);
	const sprite = $derived(SPRITES[icon]);
</script>

{#if sprite}
	<img
		src={asset(`/art/sprites/${sprite}.webp`)}
		alt=""
		class="{large} shrink-0 object-contain"
		draggable="false"
	/>
{:else}
	<Icon class={classes} />
{/if}
