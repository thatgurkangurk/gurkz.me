<script lang="ts">
	import { deleteMusicId } from "#lib/api/music.remote.js";
	import CheckWithPending from "#lib/components/check-with-pending.svelte";
	import { Avatar, AvatarFallback, AvatarImage } from "#lib/components/ui/avatar/index.js";
	import { Badge } from "#lib/components/ui/badge/index.js";
	import { Button } from "#lib/components/ui/button/index.js";
	import {
		Card,
		CardContent,
		CardFooter,
		CardHeader,
		CardTitle
	} from "#lib/components/ui/card/index.js";
	import { confirmDelete } from "#lib/components/ui/confirm-delete-dialog/index.js";
	import { CopyButton } from "#lib/components/ui/copy-button/index.js";
	import * as Popover from "#lib/components/ui/popover/index.js";
	import { Skeleton } from "#lib/components/ui/skeleton/index.js";
	import type { MusicIdListState } from "#lib/features/music/state.svelte.js";
	import { usePreferences } from "#lib/preferences.svelte.js";
	import type { MusicIdWithCreator } from "#lib/server/db/schema.js";
	import { getInitials } from "#lib/utils/initials.js";

	import { SquareArrowOutUpRight } from "@lucide/svelte";

	type Props = {
		musicId: MusicIdWithCreator;
		listState: MusicIdListState;
	};

	const dateFormat = new Intl.DateTimeFormat("en-GB", {
		dateStyle: "long"
	});

	let { musicId, listState }: Props = $props();

	const preferences = usePreferences();

	let titleEl = $state<HTMLElement | null>(null);
	let isTruncated = $state(false);
	let popoverOpen = $state(false);

	const formattedId = $derived(preferences.music.formatMusicId(musicId.robloxId));

	$effect(() => {
		const el = titleEl;
		void musicId.name;
		if (!el) return;

		const checkOverflow = () => {
			isTruncated = el.scrollWidth > el.clientWidth + 1;
		};

		checkOverflow();

		const observer = new ResizeObserver(checkOverflow);
		observer.observe(el);

		return () => observer.disconnect();
	});
</script>

<Card
	class="group/card relative flex h-full w-full flex-col justify-between gap-0 overflow-hidden border-border/80 bg-card/85 py-0 transition-[border-color,background-color] duration-200 hover:border-foreground/20 hover:bg-card"
>
	<div
		aria-hidden="true"
		class="pointer-events-none h-px w-full bg-linear-to-r from-transparent via-white/10 to-transparent"
	></div>

	<CardHeader class="min-w-0 space-y-2.5 overflow-hidden px-5 pt-5 pb-3">
		<div class="flex min-w-0 items-start justify-between gap-2">
			{#if isTruncated}
				<Popover.Root bind:open={popoverOpen}>
					<Popover.Trigger
						class="block min-w-0 flex-1 cursor-pointer overflow-hidden rounded-sm text-left focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
						onmouseenter={() => (popoverOpen = true)}
						onmouseleave={() => (popoverOpen = false)}
					>
						<CardTitle
							class="block min-w-0 overflow-hidden text-[17px] leading-snug font-semibold tracking-tight"
						>
							<span bind:this={titleEl} class="block truncate">
								{musicId.name}
							</span>
						</CardTitle>
					</Popover.Trigger>
					<Popover.Content
						align="start"
						side="top"
						sideOffset={6}
						class="max-w-xs border-border/80 bg-popover px-3 py-2 text-sm leading-snug font-medium text-popover-foreground shadow-md"
					>
						{musicId.name}
					</Popover.Content>
				</Popover.Root>
			{:else}
				<CardTitle
					class="block min-w-0 flex-1 overflow-hidden text-[17px] leading-snug font-semibold tracking-tight"
				>
					<span bind:this={titleEl} class="block truncate">
						{musicId.name}
					</span>
				</CardTitle>
			{/if}

			<Button
				size="icon"
				variant="ghost"
				aria-label="open {musicId.name} on Roblox Creator Store"
				class="size-8 shrink-0 text-muted-foreground transition-colors hover:text-foreground"
				href="https://create.roblox.com/store/asset/{musicId.robloxId}/"
				target="_blank"
				rel="noopener noreferrer"
			>
				<SquareArrowOutUpRight class="size-4" />
			</Button>
		</div>

		{#if musicId.tags.length > 0}
			<div class="flex flex-wrap gap-1.5">
				{#each musicId.tags as tag (tag)}
					<Badge
						variant="secondary"
						class="rounded-md bg-secondary/70 px-2 py-0.5 text-[11px] font-medium text-secondary-foreground"
					>
						{tag}
					</Badge>
				{/each}
			</div>
		{/if}
	</CardHeader>

	<CardContent class="px-5 py-2">
		<div
			class="flex items-center justify-between gap-2 rounded-lg border border-border/70 bg-muted/35 px-3 py-2"
		>
			<span
				class="truncate font-mono text-sm font-semibold tracking-wide text-foreground tabular-nums"
			>
				{formattedId}
			</span>
			<CopyButton text={formattedId} variant="ghost" size="sm" class="h-7 shrink-0 px-2" />
		</div>
	</CardContent>

	<CardFooter
		class="mt-3 flex min-h-14 items-center justify-between gap-3 border-t border-border/60 bg-muted/20 px-5 py-2.5"
	>
		<div class="flex min-w-0 items-center gap-2.5">
			<Avatar class="size-7 shrink-0 border border-border/70">
				<AvatarImage src={musicId.creator.image} alt={musicId.creator.name} />
				<AvatarFallback class="text-[10px]">{getInitials(musicId.creator.name)}</AvatarFallback>
			</Avatar>
			<div class="flex min-w-0 flex-col text-xs leading-tight">
				<span class="truncate font-medium text-foreground">
					{musicId.creator.name}
				</span>
				<span class="truncate text-[11px] text-muted-foreground">
					{dateFormat.format(musicId.createdAt)}
				</span>
			</div>
		</div>

		<div class="flex h-8 shrink-0 items-center">
			<CheckWithPending path="musicId.delete" data={musicId}>
				{#snippet pending()}
					<Skeleton class="h-8 w-16 rounded-md" />
				{/snippet}

				<Button
					size="sm"
					variant="destructive"
					class={["h-8 px-3", { "opacity-90": musicId.id }]}
					onclick={() => {
						confirmDelete({
							title: `delete "${musicId.name}"?`,
							description: "are you sure you want to delete this music id?",
							onConfirm: async () => {
								await deleteMusicId({
									id: musicId.id,
									limit: listState.limit,
									currentPage: listState.params.page,
									searchFilter: listState.params.filter
								});
							}
						});
					}}
				>
					delete
				</Button>
			</CheckWithPending>
		</div>
	</CardFooter>
</Card>
