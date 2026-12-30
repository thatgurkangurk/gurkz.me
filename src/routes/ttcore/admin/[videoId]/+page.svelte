<script lang="ts">
	import { getVideoById, updateVideo } from "#lib/api/ttcore/videos.remote.js";
	import Search from "#lib/components/search.svelte";
	import {
		Breadcrumb,
		BreadcrumbItem,
		BreadcrumbLink,
		BreadcrumbList,
		BreadcrumbPage,
		BreadcrumbSeparator
	} from "#lib/components/ui/breadcrumb/index.js";
	import { Button } from "#lib/components/ui/button/index.js";
	import { ConfirmDeleteDialog } from "#lib/components/ui/confirm-delete-dialog/index.js";
	import * as Empty from "#lib/components/ui/empty/index.js";
	import { VideoClipsListState } from "#lib/features/ttcore/admin/clip-list/state.svelte.js";
	import { scope } from "#lib/utils/scope.js";

	import { resolve } from "$app/paths";
	import { ChevronLeft, ChevronRight, SearchAlert } from "@lucide/svelte";
	import { cubicOut } from "svelte/easing";
	import { fade } from "svelte/transition";

	import type { PageProps } from "./$types.js";
	import ClipCard from "./clip-card.svelte";

	type PaginationMeta = {
		hasPrevPage?: boolean;
		hasNextPage?: boolean;
		totalItems?: number;
		totalPages?: number;
	};

	let { data, params }: PageProps = $props();

	// svelte-ignore state_referenced_locally
	const listState = new VideoClipsListState(params.videoId, data.searchParams, 15);
	const id = $props.id();

	const video = $derived(await getVideoById({ videoId: params.videoId }));
	const clipsPage = $derived(await listState.clips);
	const pagination = $derived(clipsPage.pagination as PaginationMeta);
	const currentPage = $derived(listState.params.page ?? 1);
	const queryKey = $derived(`${currentPage}:${listState.params.filter ?? ""}`);

	let hasLoadedOnce = $state(false);
	let isUpdatingVideo = $state(false);
	let lastAnimatedKey = $state<string | null>(null);
	let suppressNextAnim = $state(false);

	$effect(() => {
		if (clipsPage) {
			hasLoadedOnce = true;
		}
	});

	const isInitialLoad = $derived(!hasLoadedOnce && $effect.pending() > 0);
	const isListPending = $derived(listState.isPending || $effect.pending() > 0);
	const hasPrevPage = $derived(Boolean(pagination.hasPrevPage) && !isListPending);
	const hasNextPage = $derived(Boolean(pagination.hasNextPage) && !isListPending);

	function shouldAnimateGrid(): boolean {
		if (suppressNextAnim) {
			suppressNextAnim = false;
			return false;
		}
		if (lastAnimatedKey === queryKey) {
			return false;
		}
		lastAnimatedKey = queryKey;
		return true;
	}

	async function refreshInPlace() {
		suppressNextAnim = true;
		await listState.refresh();
	}

	function subtleIn(_node: HTMLElement, { delay = 0, duration = 180 }) {
		return {
			delay,
			duration,
			easing: cubicOut,
			css: (t: number) => `opacity: ${t}; transform: scale(${0.97 + t * 0.03});`
		};
	}

	function getPageUrl(pageOffset: number): string {
		const searchParams = new URLSearchParams(listState.params.toURLSearchParams());
		searchParams.set("page", String(Math.max(1, currentPage + pageOffset)));
		return `${resolve("/ttcore/admin/[videoId]", { videoId: params.videoId })}?${searchParams.toString()}`;
	}

	async function mutateVideo(patch: { submissionsOpen?: boolean; hidden?: boolean }) {
		if (isUpdatingVideo) return;
		isUpdatingVideo = true;
		try {
			await updateVideo({ videoId: video.id, ...patch });
		} finally {
			isUpdatingVideo = false;
		}
	}
</script>

{#snippet paginationLink(direction: "prev" | "next", enabled: boolean, pageOffset: number)}
	{const isPrev = $derived(direction === "prev")}
	<Button
		variant="outline"
		size="sm"
		aria-disabled={!enabled}
		tabindex={enabled ? undefined : -1}
		class={!enabled ? "pointer-events-none opacity-50" : ""}
		href={enabled ? getPageUrl(pageOffset) : undefined}
		onclick={(e) => {
			if (!enabled) e.preventDefault();
		}}
	>
		{#if isPrev}
			<ChevronLeft class="mr-1 h-4 w-4" />
			previous
		{:else}
			next
			<ChevronRight class="ml-1 h-4 w-4" />
		{/if}
	</Button>
{/snippet}

{#snippet paginationBar(position: "top" | "bottom")}
	<nav
		aria-label={position === "top" ? "Top pagination" : "Pagination"}
		class={position === "top"
			? "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
			: "mt-6 flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between"}
	>
		<span class="font-mono text-sm text-muted-foreground">
			page {currentPage}{#if pagination.totalPages}
				of {pagination.totalPages}{/if}
		</span>

		<div class="flex items-center gap-2">
			{@render paginationLink("prev", hasPrevPage, -1)}
			{@render paginationLink("next", hasNextPage, 1)}
		</div>
	</nav>
{/snippet}

<div class="w-full space-y-6 px-4 pb-14 sm:px-6 lg:px-8">
	<header class="space-y-3 border-b pb-5">
		<Breadcrumb>
			<BreadcrumbList>
				<BreadcrumbItem>
					<BreadcrumbLink href="/">home</BreadcrumbLink>
				</BreadcrumbItem>
				<BreadcrumbSeparator />
				<BreadcrumbItem>
					<BreadcrumbLink href="/ttcore">traitor town core</BreadcrumbLink>
				</BreadcrumbItem>
				<BreadcrumbSeparator />
				<BreadcrumbItem>
					<BreadcrumbLink href="/ttcore/admin">admin</BreadcrumbLink>
				</BreadcrumbItem>
				<BreadcrumbSeparator />
				<BreadcrumbItem>
					<BreadcrumbPage>{video.title}</BreadcrumbPage>
				</BreadcrumbItem>
			</BreadcrumbList>
		</Breadcrumb>

		<div class="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
			<div class="min-w-0 space-y-1">
				<h1 class="text-2xl font-bold tracking-tight sm:text-3xl md:text-4xl">
					clips for {video.title}
				</h1>
				<p class="text-sm text-muted-foreground">
					{pagination.totalItems ?? clipsPage.data.length} clips
				</p>
			</div>

			<div class="flex shrink-0 flex-wrap items-center gap-2.5">
				<Button
					disabled={isUpdatingVideo}
					onclick={() => mutateVideo({ submissionsOpen: !video.submissionsOpen })}
					variant={video.submissionsOpen ? "destructive" : "default"}
				>
					{video.submissionsOpen ? "close submissions" : "open submissions"}
				</Button>

				<Button
					disabled={isUpdatingVideo}
					onclick={() => mutateVideo({ hidden: !video.hidden })}
					variant={video.hidden ? "default" : "destructive"}
				>
					{video.hidden ? "show video" : "hide video"}
				</Button>
			</div>
		</div>
	</header>

	<section class="flex flex-col gap-4">
		<ConfirmDeleteDialog />

		<div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
			<div class="w-full sm:max-w-md">
				<Search
					id={scope(id, "search_filter")}
					bind:value={listState.searchInput}
					isSearching={isListPending}
				/>
			</div>

			{#if listState.searchInput}
				<Button
					variant="ghost"
					size="sm"
					class="self-start sm:self-auto"
					onclick={() => (listState.searchInput = "")}
				>
					clear search
				</Button>
			{/if}
		</div>

		{#if listState.mutationError}
			<div
				role="alert"
				class="rounded-md border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive"
			>
				{listState.mutationError}
			</div>
		{/if}
	</section>

	{#if clipsPage.data.length === 0}
		<div in:fade={{ duration: 150 }}>
			<Empty.Root class="rounded-xl border border-dashed py-14">
				<Empty.Header>
					<Empty.Media variant="icon">
						<SearchAlert class="h-10 w-10" />
					</Empty.Media>
					<Empty.Title class="text-lg">no clips were found</Empty.Title>
					<Empty.Description class="text-sm">
						{listState.searchInput
							? `no results for "${listState.searchInput}". try searching for something else.`
							: "no clips have been submitted for this video yet."}
					</Empty.Description>
				</Empty.Header>
			</Empty.Root>
		</div>
	{:else}
		{@render paginationBar("top")}

		{const animateGrid = shouldAnimateGrid()}
		<div
			aria-busy={isListPending}
			class={[
				isInitialLoad && "pointer-events-none opacity-50",
				"grid w-full grid-cols-1 items-stretch gap-4 py-2 transition-opacity duration-200 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5"
			]}
		>
			{#each clipsPage.data as clip, i (clip.id)}
				<div
					class="flex h-full w-full min-w-0 transition-transform duration-200 ease-out *:h-full *:w-full hover:-translate-y-0.5"
					in:subtleIn={{
						delay: animateGrid ? Math.min(i * 20, 180) : 0,
						duration: animateGrid ? 180 : 0
					}}
				>
					<ClipCard {clip} submissionsOpen={video.submissionsOpen} onMutated={refreshInPlace} />
				</div>
			{/each}
		</div>

		{@render paginationBar("bottom")}
	{/if}
</div>
