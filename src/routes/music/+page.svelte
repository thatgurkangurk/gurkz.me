<script lang="ts">
	import CheckWithPending from "#lib/components/check-with-pending.svelte";
	import Search from "#lib/components/search.svelte";
	import { Button } from "#lib/components/ui/button/index.js";
	import { ConfirmDeleteDialog } from "#lib/components/ui/confirm-delete-dialog/index.js";
	import * as Empty from "#lib/components/ui/empty/index.js";
	import { MusicIdListState } from "#lib/features/music/state.svelte.js";
	import { scope } from "#lib/utils/scope.js";

	import { resolve } from "$app/paths";
	import { ChevronLeft, ChevronRight, SearchAlert } from "@lucide/svelte";
	import { cubicOut } from "svelte/easing";
	import { fade } from "svelte/transition";

	import type { PageProps } from "./$types.js";
	import FormatSelector from "./components/format-selector.svelte";
	import MusicCard from "./components/music-card.svelte";
	import NewMusicIdForm from "./components/new-music-id-form.svelte";
	import { SvelteURLSearchParams } from "svelte/reactivity";

	let { data }: PageProps = $props();

	// svelte-ignore state_referenced_locally
	const listState = new MusicIdListState(data.searchParams, 15);

	const musicIds = $derived(await listState.musicIds);

	const id = $props.id();

	const prevDisabled = $derived(!musicIds.pagination.hasPrevPage || listState.isPending);
	const nextDisabled = $derived(!musicIds.pagination.hasNextPage || listState.isPending);

	function subtleIn(_node: HTMLElement, { delay = 0, duration = 220 }) {
		return {
			delay,
			duration,
			easing: cubicOut,
			css: (t: number) => {
				const scale = 0.98 + t * 0.02;
				const y = (1 - t) * 6;
				return `
					opacity: ${t};
					transform: translate3d(0, ${y}px, 0) scale(${scale});
				`;
			}
		};
	}

	function getPageUrl(pageOffset: number): string {
		const params = new SvelteURLSearchParams(listState.params.toURLSearchParams());
		const currentPage = listState.params.page ?? 1;
		params.set("page", String(currentPage + pageOffset));
		return `${resolve("music")}?${params.toString()}`;
	}
</script>

<section class="mx-auto w-full max-w-[1600px] space-y-6 px-4 py-8 sm:py-10">
	<header class="space-y-4">
		<div class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
			<h1 class="text-3xl font-semibold tracking-tight md:text-4xl">music id list</h1>
		</div>

		<CheckWithPending path="musicId.create">
			<div class="pt-1">
				<NewMusicIdForm {listState} />
			</div>
		</CheckWithPending>
	</header>

	<ConfirmDeleteDialog />

	<div
		class="flex flex-col gap-4 rounded-xl border border-border/70 bg-card/50 p-4 sm:flex-row sm:items-end sm:justify-between"
	>
		<div class="w-full sm:max-w-md">
			<Search
				id={scope(id, "search_input")}
				isSearching={listState.isPending}
				bind:value={listState.searchInput}
				label="search music ids"
			/>
		</div>

		<div class="flex w-full justify-start sm:w-auto sm:justify-end">
			<FormatSelector />
		</div>
	</div>

	{#if musicIds.data.length === 0}
		<div
			in:fade={{ duration: 150 }}
			class="rounded-xl border border-dashed border-border/80 bg-card/30 py-14"
		>
			<Empty.Root>
				<Empty.Header>
					<Empty.Media variant="icon">
						<SearchAlert />
					</Empty.Media>
					<Empty.Title>no music ids found</Empty.Title>
					<Empty.Description>
						{listState.searchInput || listState.params.filter
							? `no results for "${listState.searchInput || listState.params.filter}". try searching for something else.`
							: "create the first music id!"}
					</Empty.Description>
				</Empty.Header>
			</Empty.Root>
		</div>
	{:else}
		<div
			class={[
				"grid w-full grid-cols-1 items-stretch gap-4 transition-opacity duration-200 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5",
				{ "pointer-events-none opacity-50": listState.isPending }
			]}
		>
			{#each musicIds.data as musicId, i (musicId.id)}
				<div
					class="music-card-wrap flex h-full w-full"
					in:subtleIn={{ delay: Math.min(i * 25, 180), duration: 220 }}
				>
					<MusicCard {listState} {musicId} />
				</div>
			{/each}
		</div>

		<nav
			aria-label="Pagination"
			class="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-5 pb-4"
		>
			<span class="font-mono text-xs text-muted-foreground tabular-nums sm:text-sm">
				page {listState.params.page}
			</span>

			<div class="flex items-center gap-2">
				<Button
					variant="outline"
					size="sm"
					aria-disabled={prevDisabled}
					tabindex={prevDisabled ? -1 : undefined}
					class={["gap-1.5", { "pointer-events-none opacity-50": prevDisabled }]}
					href={getPageUrl(-1)}
					onclick={(e) => {
						if (prevDisabled) e.preventDefault();
					}}
				>
					<ChevronLeft class="size-4 shrink-0" />
					previous
				</Button>

				<Button
					variant="outline"
					size="sm"
					aria-disabled={nextDisabled}
					tabindex={nextDisabled ? -1 : undefined}
					class={["gap-1.5", { "pointer-events-none opacity-50": nextDisabled }]}
					href={getPageUrl(1)}
					onclick={(e) => {
						if (nextDisabled) e.preventDefault();
					}}
				>
					next
					<ChevronRight class="size-4 shrink-0" />
				</Button>
			</div>
		</nav>
	{/if}
</section>

<style>
	.music-card-wrap {
		transition: transform 280ms cubic-bezier(0.22, 1, 0.36, 1);
		will-change: transform;
	}

	.music-card-wrap:hover {
		transform: translate3d(0, -3px, 0);
	}
</style>
