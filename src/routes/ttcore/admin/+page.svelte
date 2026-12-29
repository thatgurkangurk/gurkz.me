<script lang="ts">
	import { Card, CardFooter, CardHeader, CardTitle } from "#lib/components/ui/card/index.js";
	import { Button } from "#lib/components/ui/button/index.js";
	import { resolve } from "$app/paths";
	import { goto } from "$app/navigation";
	import { page } from "$app/state";
	import { Plus } from "@lucide/svelte";
	import VideoForm from "./videos/new/new-video-form.svelte";
	import { getVideos } from "#lib/api/ttcore/videos.remote.js";
	import { getProfiles } from "#lib/api/ttcore/profiles.remote.js";

	const addingVideo = $derived(Boolean(page.shallow));

	function openAddVideo(e: MouseEvent) {
		e.preventDefault();
		goto(resolve("/ttcore/admin/videos/new"), { shallow: true });
	}

	function closeAddVideo() {
		goto(resolve("/ttcore/admin"), { replace: true });
	}
</script>

<div class="flex flex-col gap-4">
	{#if addingVideo}
		<VideoForm cancelHref={resolve("/ttcore/admin")} onCancel={closeAddVideo} />
	{:else}
		<Card>
			<CardHeader class="flex flex-row items-center justify-between space-y-0">
				<CardTitle class="text-xl">manage videos</CardTitle>
				<span class="text-sm text-muted-foreground tabular-nums">
					{(await getVideos()).length} total
				</span>
			</CardHeader>

			<CardFooter class="flex items-center justify-end gap-2 border-t pt-4">
				<Button
					variant="outline"
					href={resolve("/ttcore/admin/videos/new")}
					onclick={openAddVideo}
					class="gap-1.5"
				>
					<Plus class="size-4" />
					<span>add video</span>
				</Button>
				<Button href={resolve("/ttcore/admin/videos")}>open</Button>
			</CardFooter>
		</Card>
	{/if}

	<Card>
		<CardHeader class="flex flex-row items-center justify-between space-y-0">
			<CardTitle class="text-xl">manage profiles</CardTitle>
			<span class="text-sm text-muted-foreground tabular-nums">
				{(await getProfiles()).length} total
			</span>
		</CardHeader>

		<CardFooter class="flex items-center justify-end gap-2 border-t pt-4">
			<Button href={resolve("/ttcore/admin/profiles")}>open</Button>
		</CardFooter>
	</Card>
</div>
