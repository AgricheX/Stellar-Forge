<script lang="ts">
	import { Icons } from '$lib/components/icons';
	import GameIcon from '$lib/components/game_icon.svelte';
	import { get_editor } from '$lib/editor.svelte';
	import SceneBanner from '$lib/components/scene_banner.svelte';
	import { t } from '$lib/i18n/index.svelte';
	import { ui } from '$lib/ui.svelte';
	import { placement } from '$lib/placement.svelte';
	import { PRESETS } from '$lib/galaxy';
	import { fade } from 'svelte/transition';

	const editor = get_editor();
	let blank = $state(false);
	let dismissed = $state(false);

	$effect(() => {
		const blob = editor().project.canvas;
		let cancelled = false;
		createImageBitmap(blob).then((bitmap) => {
			const canvas = new OffscreenCanvas(40, 40);
			const ctx = canvas.getContext('2d')!;
			ctx.drawImage(bitmap, 0, 0, 40, 40);
			const data = ctx.getImageData(0, 0, 40, 40).data;
			let total = 0;
			for (let i = 0; i < data.length; i += 4)
				total += data[i]! * (data[i + 3]! / 255);
			if (!cancelled) blank = total / (data.length / 4) < 2;
		});
		return () => {
			cancelled = true;
		};
	});

	const visible = $derived(
		blank &&
			!dismissed &&
			!placement.active &&
			editor().step === 'paint' &&
			editor().project.solar_systems.length === 0,
	);

	const milky_way = PRESETS[0]!;
</script>

{#if visible}
	<div
		class="absolute inset-0 z-[5] grid place-items-center pointer-events-none"
		transition:fade={{ duration: 200 }}
	>
		<div
			class="relative sf-glass pointer-events-auto max-w-md max-h-[calc(100%-1rem)] overflow-y-auto mx-3 md:mx-4 p-4 md:p-6 text-center sf-rise"
		>
			<button
				class="sf-icon-btn absolute z-10 top-2 right-2 size-8!"
				aria-label={t('Close')}
				title={t('I will paint it myself')}
				onclick={() => (dismissed = true)}
			>
				<Icons.X class="size-4" />
			</button>
			<div
				class="max-md:hidden -mx-4 md:-mx-6 -mt-4 md:-mt-6 -mb-8 opacity-80 [mask-image:linear-gradient(black_35%,transparent)]"
			>
				<SceneBanner scene="vortex" bare />
			</div>
			<img
				src="logo.svg"
				alt=""
				class="max-md:hidden relative size-16 mx-auto drop-shadow-[0_0_24px_rgba(229,50,45,0.5)]"
			/>
			<h2 class="text-lg md:text-xl font-bold md:mt-3">
				{t('Forge your galaxy')}
			</h2>
			<p class="max-md:hidden text-sm text-surface-600-400 mt-1">
				{t(
					'Paint with the tools on the left, start from a template, type a command or let chance decide.',
				)}
			</p>
			<p class="md:hidden text-sm text-surface-600-400 mt-1">
				{t(
					'Paint with your finger, start from a template or let chance decide.',
				)}
			</p>
			<div class="grid grid-cols-2 gap-2 mt-3 md:mt-5">
				<button
					class="btn preset-filled-primary-500 sf-btn-glow"
					onclick={() =>
						placement.start_galaxy(
							{ ...milky_way.recipe, seed: milky_way.id },
							milky_way.name,
							milky_way.systems,
						)}
				>
					<GameIcon icon="Galaxy" />
					{t('Milky Way')}
				</button>
				<button class="btn preset-tonal" onclick={() => ui.open('random')}>
					<Icons.Dices class="size-4" />
					{t('Random Galaxy')}
				</button>
				<button class="btn preset-tonal" onclick={() => ui.open('command')}>
					<Icons.Terminal class="size-4" />
					{t('Command')}
				</button>
				<button
					class="btn preset-tonal"
					onclick={() => {
						ui.sheet_open = true;
						const input = document.getElementById('sf-text-input');
						input?.scrollIntoView({ behavior: 'smooth', block: 'center' });
						input?.focus();
					}}
				>
					<Icons.Type class="size-4" />
					{t('Text & Emoji')}
				</button>
				<button
					class="btn col-span-2 border border-primary-500/50 bg-primary-500/10 hover:bg-primary-500/20"
					onclick={() => ui.open('system')}
				>
					<GameIcon icon="Orbit" large="size-6" />
					{t('Design a star system')}
				</button>
			</div>
			<button
				class="mt-3 md:mt-4 text-sm text-surface-600-400 hover:text-primary-500 inline-flex items-center gap-1.5"
				onclick={() => ui.open('mod')}
			>
				<Icons.FolderOpen class="size-4" />
				{t('Already made a mod? Open it to update')}
			</button>
			<p class="max-md:hidden text-xs text-surface-500 mt-2">
				{t('Tip: press ? to see every keyboard shortcut.')}
			</p>
		</div>
	</div>
{/if}
