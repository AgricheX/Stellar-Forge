<script lang="ts">
	import { asset } from '$app/paths';
	import { dlc_icons } from '$lib/system/art';

	let { dlc, text }: { dlc: string; text: string } = $props();
</script>

<div class="flex items-center gap-2 text-xs text-warning-500 leading-relaxed">
	{#each dlc_icons(dlc) as icon (icon)}
		<img
			src={asset(`/art/icons/${icon}.webp`)}
			alt=""
			class="size-7 shrink-0 object-contain"
		/>
	{/each}
	<p>{text}</p>
</div>
