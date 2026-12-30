<script lang="ts">
	import { moveClipVideo } from "#lib/api/ttcore/clips.remote.js";
	import { getVideos } from "#lib/api/ttcore/videos.remote.js";
	import * as AlertDialog from "#lib/components/ui/alert-dialog/index.js";
	import { buttonVariants } from "#lib/components/ui/button/index.js";
	import * as DropdownMenu from "#lib/components/ui/dropdown-menu/index.js";
	import type { Clip } from "#lib/types/clip.js";

	import { Loader, Move } from "@lucide/svelte";

	type Props = {
		clip: Clip;
		onMutated?: () => void | Promise<void>;
	};

	let { clip, onMutated }: Props = $props();

	const videos = $derived(await getVideos());
	const availableVideos = $derived(
		videos.filter((video) => video.submissionsOpen && video.id !== clip.videoId)
	);

	type Video = (typeof videos)[number];

	let alertOpen = $state(false);
	let selectedVideo = $state<Video | null>(null);
	let isMoving = $state(false);
	let errorMessage = $state<string | null>(null);

	function handleSelect(video: Video) {
		errorMessage = null;
		selectedVideo = video;
		alertOpen = true;
	}

	async function handleConfirm() {
		if (!selectedVideo || isMoving) return;

		isMoving = true;
		errorMessage = null;

		try {
			await moveClipVideo({ clipId: clip.id, newVideoId: selectedVideo.id });
			alertOpen = false;
			selectedVideo = null;
			await onMutated?.();
		} catch (err) {
			errorMessage = err instanceof Error ? err.message : "failed to move clip";
		} finally {
			isMoving = false;
		}
	}
</script>

<DropdownMenu.Root>
	<DropdownMenu.Trigger
		disabled={isMoving || availableVideos.length === 0}
		class={buttonVariants({ variant: "outline", size: "icon" })}
	>
		<Move />
	</DropdownMenu.Trigger>
	<DropdownMenu.Content align="end" class="w-56">
		<DropdownMenu.Group>
			<DropdownMenu.Label>moving {clip.title}</DropdownMenu.Label>
			{#each availableVideos as video (video.id)}
				<DropdownMenu.Item onclick={() => handleSelect(video)}>{video.title}</DropdownMenu.Item>
			{/each}
		</DropdownMenu.Group>
	</DropdownMenu.Content>
</DropdownMenu.Root>

<AlertDialog.Root bind:open={alertOpen}>
	<AlertDialog.Content size="sm">
		<AlertDialog.Header>
			<div class="relative mb-3 aspect-video w-full overflow-hidden rounded-lg bg-muted">
				<!-- svelte-ignore a11y_media_has_caption -->
				<video
					class="h-full w-full object-cover"
					src={clip.url}
					poster={`/api/ttcore/clips/${clip.id}/thumbnail`}
					controls
					preload="none"
				></video>
			</div>
			<AlertDialog.Title class="text-left">confirm move</AlertDialog.Title>
			<AlertDialog.Description class="text-left">
				are you sure you want to move this clip to <strong class="font-semibold text-foreground">
					{selectedVideo?.title}
				</strong>?
			</AlertDialog.Description>
		</AlertDialog.Header>
		{#if errorMessage}
			<p class="text-sm text-destructive">{errorMessage}</p>
		{/if}
		<AlertDialog.Footer>
			<AlertDialog.Cancel
				disabled={isMoving}
				onclick={() => {
					errorMessage = null;
					selectedVideo = null;
				}}
			>
				cancel
			</AlertDialog.Cancel>
			<AlertDialog.Action disabled={isMoving} onclick={handleConfirm}>
				{#if isMoving}
					<Loader class="mr-2 h-4 w-4 animate-spin" />
				{/if}
				move it
			</AlertDialog.Action>
		</AlertDialog.Footer>
	</AlertDialog.Content>
</AlertDialog.Root>
