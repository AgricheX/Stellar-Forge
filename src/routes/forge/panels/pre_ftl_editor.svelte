<script lang="ts">
	import { t } from '$lib/i18n/index.svelte';
	import type { PreFtl } from '$lib/models/custom_system';
	import {
		AUTHORITIES,
		PRE_FTL_AGES,
		PRE_FTL_ORIGINS,
		authority_allowed,
		ethic_choices,
		ethic_points,
		make_pre_ftl,
	} from '$lib/system/preftl';

	let {
		preftl = $bindable(),
		on_change,
	}: { preftl: PreFtl | null; on_change: () => void } = $props();

	const ethics = $derived(preftl?.ethics ?? []);

	function patch(values: Partial<PreFtl>) {
		if (!preftl) return;
		preftl = { ...preftl, ...values };
		on_change();
	}

	function toggle(value: boolean) {
		preftl = value ? make_pre_ftl() : null;
		on_change();
	}

	function set_hive(hive: boolean) {
		patch(
			hive && preftl?.origin === 'mechanists' ?
				{ hive, origin: 'default' }
			:	{ hive },
		);
	}

	function set_ethic(index: number, value: string) {
		if (!preftl) return;
		const next = ethics.slice(0, index);
		if (value) next.push(value, ...ethics.slice(index + 1));
		while (ethic_points(next) > 3) next.pop();
		patch({
			ethics: next,
			authority:
				authority_allowed(preftl.authority, next) ? preftl.authority : 'random',
		});
	}
</script>

<label class="flex items-center gap-2 cursor-pointer text-sm">
	<input
		type="checkbox"
		class="checkbox size-4"
		checked={preftl !== null}
		onchange={(e) => toggle(e.currentTarget.checked)}
	/>
	{t('Pre-FTL civilization')}
</label>
{#if preftl}
	{@const points = ethic_points(ethics)}
	{@const origin = PRE_FTL_ORIGINS.find((o) => o.id === preftl?.origin)}
	<div
		class="flex flex-col gap-2 rounded-md border border-surface-200-800 p-2.5"
	>
		<label class="flex flex-col gap-1">
			<span class="label-text text-xs">{t('Age')}</span>
			<select
				class="select bg-surface-100-900 ring-surface-200-800 text-sm"
				value={preftl.age}
				onchange={(e) => patch({ age: e.currentTarget.value })}
			>
				<option value="random">{t('Random')}</option>
				{#each PRE_FTL_AGES as age (age.id)}
					<option value={age.id}>{t(age.name)}</option>
				{/each}
			</select>
		</label>
		<div class="grid grid-cols-2 gap-2">
			<label class="flex flex-col gap-1">
				<span class="label-text text-xs">
					{t('Civilization name')}
				</span>
				<input
					class="input bg-surface-100-900 ring-surface-200-800 text-sm"
					placeholder={t('Random')}
					value={preftl.name}
					onchange={(e) => patch({ name: e.currentTarget.value })}
				/>
			</label>
			<label class="flex flex-col gap-1">
				<span class="label-text text-xs">{t('Species name')}</span>
				<input
					class="input bg-surface-100-900 ring-surface-200-800 text-sm"
					placeholder={t('Random')}
					value={preftl.species}
					onchange={(e) => patch({ species: e.currentTarget.value })}
				/>
			</label>
		</div>
		<label class="flex items-center gap-2 cursor-pointer text-sm">
			<input
				type="checkbox"
				class="checkbox size-4"
				checked={preftl.hive}
				onchange={(e) => set_hive(e.currentTarget.checked)}
			/>
			{t('Hive mind')}
		</label>
		{#if preftl.hive}
			<p class="text-xs text-warning-500 leading-relaxed">
				{t(
					'Requires the {dlc} DLC. Without it, the game will not create this civilization correctly.',
					{ dlc: 'Utopia' },
				)}
			</p>
		{:else}
			<label class="flex flex-col gap-1">
				<span class="label-text text-xs">{t('Government')}</span>
				<select
					class="select bg-surface-100-900 ring-surface-200-800 text-sm"
					value={preftl.authority}
					onchange={(e) => patch({ authority: e.currentTarget.value })}
				>
					<option value="random">{t('Random')}</option>
					{#each AUTHORITIES.filter( (a) => authority_allowed(a.id, ethics), ) as authority (authority.id)}
						<option value={authority.id}>
							{t(authority.name)}
						</option>
					{/each}
				</select>
			</label>
			<span class="label-text text-xs">{t('Ideology')}</span>
			{#each [0, 1, 2] as index (index)}
				{#if index === 0 || (index <= ethics.length && ethic_points(ethics.slice(0, index)) < 3)}
					<select
						class="select bg-surface-100-900 ring-surface-200-800 text-sm"
						value={ethics[index] ?? ''}
						onchange={(e) => set_ethic(index, e.currentTarget.value)}
					>
						<option value="">
							{index === 0 ? t('Random') : t('None')}
						</option>
						{#each ethic_choices(ethics, index) as ethic (ethic.id)}
							<option value={ethic.id}>
								{ethic.fanatic ?
									t('Fanatic {ethic}', { ethic: t(ethic.name) })
								:	t(ethic.name)}
							</option>
						{/each}
					</select>
				{/if}
			{/each}
			{#if points > 0 && points < 3}
				<p class="text-xs text-warning-500 leading-relaxed">
					{t(
						'Pick ethics worth 3 points (a fanatic one counts as 2). Until then the game picks them at random.',
					)}
				</p>
			{/if}
		{/if}
		<label class="flex flex-col gap-1">
			<span class="label-text text-xs">{t('Origin')}</span>
			<select
				class="select bg-surface-100-900 ring-surface-200-800 text-sm"
				value={preftl.origin}
				onchange={(e) => patch({ origin: e.currentTarget.value })}
			>
				{#each PRE_FTL_ORIGINS.filter((o) => !(preftl?.hive && o.id === 'mechanists')) as option (option.id)}
					<option value={option.id}>{t(option.name)}</option>
				{/each}
			</select>
		</label>
		{#if origin?.dlc}
			<p class="text-xs text-warning-500 leading-relaxed">
				{t(
					'Requires the {dlc} DLC. Without it, the game will not create this civilization correctly.',
					{ dlc: origin.dlc },
				)}
			</p>
		{/if}
		{#if origin && origin.id !== 'default' && !preftl.hive}
			<p class="text-xs text-surface-500 leading-relaxed">
				{t('The game moves this origin to the Industrial Age at least.')}
			</p>
		{/if}
	</div>
{/if}
