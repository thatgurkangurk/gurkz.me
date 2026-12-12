<script lang="ts">
	import { getVideoStatus } from "#lib/api/ttcore/videos.remote.js";
	import { Alert, AlertDescription, AlertTitle } from "#lib/components/ui/alert/index.js";
	import { Button } from "#lib/components/ui/button/index.js";
	import { page } from "$app/state";
	import { CircleAlert } from "@lucide/svelte";
	import SubmitForm from "../../components/submit-form.svelte";
	import type { PageProps } from "./$types";

	let { params }: PageProps = $props();

	let videoStatus = $derived(
		await getVideoStatus({
			videoId: params.videoId
		})
	);

	let ackParam = $derived(page.url.searchParams.get("ack") === "1" ? "?ack=1" : "");
	let basePath = $derived(`/ttcore/submit/${params.videoId}`);
</script>

<div class="space-y-4">
	<div class="flex items-center justify-between">
		<h2 class="text-lg font-semibold">submission details</h2>
		<Button variant="ghost" size="sm" href="{basePath}/upload{ackParam}" class="h-8 text-xs">
			back to upload
		</Button>
	</div>

	{#if videoStatus.message}
		<Alert class="bg-muted/50 py-3">
			<CircleAlert class="h-4 w-4" />
			<AlertTitle class="text-xs font-semibold">reminder</AlertTitle>
			<AlertDescription class="text-xs text-muted-foreground">
				{videoStatus.message}
			</AlertDescription>
		</Alert>
	{/if}

	<SubmitForm videoId={videoStatus.id} />
</div>
