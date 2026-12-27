<script lang="ts">
	import { asset } from '$app/paths';

	let {
		scene,
		label = '',
		icon = null,
	}: { scene: string | null; label?: string; icon?: string | null } = $props();
</script>

{#if scene}
	<div
		class="relative overflow-hidden rounded-md border border-surface-200-800 aspect-[3/1] shrink-0"
	>
		<img
			src={asset(`/art/scenes/${scene}.webp`)}
			alt=""
			class="absolute inset-0 size-full object-cover"
			draggable="false"
		/>
		{#if label}
			<div
				class="absolute inset-x-0 bottom-0 flex items-center gap-1.5 px-2.5 pb-1.5 pt-6 bg-gradient-to-t from-black/80 to-transparent text-white text-xs font-semibold"
			>
				{#if icon}
					<img
						src={asset(`/art/icons/${icon}.webp`)}
						alt=""
						class="size-5 object-contain"
					/>
				{/if}
				<span class="truncate">{label}</span>
			</div>
		{/if}
	</div>
{/if}
