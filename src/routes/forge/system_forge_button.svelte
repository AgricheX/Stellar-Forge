<script lang="ts">
	import GameIcon from '$lib/components/game_icon.svelte';
	import { t } from '$lib/i18n/index.svelte';
	import { ui } from '$lib/ui.svelte';

	let { class: classes = '' }: { class?: string } = $props();
</script>

<button
	type="button"
	class="items-center rounded-md border border-primary-500/50 bg-primary-500/10 font-medium text-surface-950-50 whitespace-nowrap shrink-0 hover:bg-primary-500/20 hover:border-primary-500 transition-colors {classes}"
	title="{t('Design your own star systems')} (Alt S)"
	onclick={() => ui.open('system')}
>
	<GameIcon icon="Orbit" large="size-6" />
	{t('System Forge')}
</button>
