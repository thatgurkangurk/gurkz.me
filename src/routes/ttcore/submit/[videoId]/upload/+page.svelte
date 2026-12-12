<script lang="ts">
	import VideoUploader from "#lib/components/ttcore/video-uploader.svelte";
	import { Button } from "#lib/components/ui/button/index.js";
	import {
		Card,
		CardContent,
		CardDescription,
		CardFooter,
		CardHeader,
		CardTitle
	} from "#lib/components/ui/card/index.js";
	import { page } from "$app/state";
	import MedalDownloader from "../../components/medal-downloader.svelte";
	import type { PageProps } from "./$types";

	let { params }: PageProps = $props();

	let source = $derived(page.url.searchParams.get("source") === "medal" ? "medal" : "upload");
	let ackParam = $derived(page.url.searchParams.get("ack") === "1" ? "?ack=1" : "");
	let basePath = $derived(`/ttcore/submit/${params.videoId}`);
</script>

<Card>
	<CardHeader>
		<div class="flex items-center justify-between">
			<CardTitle class="text-base">
				{source === "medal" ? "download from medal" : "upload your video"}
			</CardTitle>
			<Button variant="ghost" size="sm" href="{basePath}{ackParam}" class="h-8 text-xs">
				change method
			</Button>
		</div>
		<CardDescription>
			{#if source === "medal"}
				paste your medal link below to get the file, then upload it here.
			{:else}
				select the video file you want to submit.
			{/if}
		</CardDescription>
	</CardHeader>

	<CardContent class="space-y-6">
		{#if source === "medal"}
			<MedalDownloader />
			<div class="border-t pt-4">
				<p class="mb-3 text-xs text-muted-foreground">once downloaded, upload the file here:</p>
				<VideoUploader />
			</div>
		{:else}
			<VideoUploader />
		{/if}
	</CardContent>

	<CardFooter class="flex justify-between border-t pt-4">
		<Button variant="outline" size="sm" href="{basePath}{ackParam}">back</Button>
		<Button size="sm" href="{basePath}/details{ackParam}">next: submission details</Button>
	</CardFooter>
</Card>
