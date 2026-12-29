<script lang="ts">
	import { getVideos } from "#lib/api/ttcore/videos.remote.js";
	import { Badge } from "#lib/components/ui/badge/index.js";
	import { Button } from "#lib/components/ui/button/index.js";
	import { resolve } from "$app/paths";
	import { ArrowRight, Video } from "@lucide/svelte";

	const videos = $derived(
		(await getVideos()).toSorted((a, b) => Number(b.submissionsOpen) - Number(a.submissionsOpen))
	);

	const openVideos = $derived(videos.filter((v) => v.submissionsOpen));
	const closedVideos = $derived(videos.filter((v) => !v.submissionsOpen));
</script>

<div class="flex flex-col gap-6">
	<p class="text-sm text-muted-foreground">all video submissions</p>

	<section class="flex flex-col gap-3">
		<p class="text-sm font-medium text-muted-foreground">open submissions</p>

		<div class="flex flex-col gap-2">
			{#each openVideos as video (video.id)}
				<Button
					variant="outline"
					class="w-full justify-between gap-3"
					href={resolve("/ttcore/admin/[videoId]", { videoId: video.id })}
				>
					<span class="flex min-w-0 items-center gap-2 truncate">
						<Video class="size-4 shrink-0 text-muted-foreground" />
						<span class="truncate">{video.title}</span>
					</span>
					<span class="ms-auto flex shrink-0 items-center gap-2">
						<Badge variant="default">open</Badge>
						<ArrowRight class="size-4 text-muted-foreground" />
					</span>
				</Button>
			{:else}
				<p class="text-sm text-muted-foreground">no clip submissions are open at the moment !</p>
			{/each}
		</div>
	</section>

	{#if closedVideos.length > 0}
		<section class="flex flex-col gap-3">
			<p class="text-sm font-medium text-muted-foreground">closed submissions</p>

			<div class="flex flex-col gap-2">
				{#each closedVideos as video (video.id)}
					<Button
						variant="secondary"
						class="w-full justify-between gap-3 opacity-80"
						href={resolve("/ttcore/admin/[videoId]", { videoId: video.id })}
					>
						<span class="flex min-w-0 items-center gap-2 truncate">
							<Video class="size-4 shrink-0 text-muted-foreground" />
							<span class="truncate">{video.title}</span>
						</span>
						<span class="ms-auto flex shrink-0 items-center gap-2">
							<Badge variant="outline">closed</Badge>
							<ArrowRight class="size-4 text-muted-foreground" />
						</span>
					</Button>
				{/each}
			</div>
		</section>
	{/if}
</div>
