<script lang="ts">
	import { getVideoStatus } from "#lib/api/ttcore/videos.remote.js";
	import { Button } from "#lib/components/ui/button/index.js";
	import {
		Card,
		CardContent,
		CardDescription,
		CardFooter,
		CardHeader,
		CardTitle
	} from "#lib/components/ui/card/index.js";
	import { CircleAlert } from "@lucide/svelte";
	import type { PageProps } from "./$types";

	let { params }: PageProps = $props();

	let videoStatus = $derived(
		await getVideoStatus({
			videoId: params.videoId
		})
	);
</script>

<Card class="border-destructive/50">
	<CardHeader>
		<div class="flex items-center gap-2 text-destructive">
			<CircleAlert class="h-5 w-5" />
			<CardTitle class="text-base font-semibold">read this first</CardTitle>
		</div>
		<CardDescription>the message has been updated since your last visit.</CardDescription>
	</CardHeader>
	<CardContent>
		<div class="rounded-lg bg-destructive/10 p-4 text-sm leading-relaxed text-foreground">
			{videoStatus.message}
		</div>
	</CardContent>
	<CardFooter>
		<Button href="/ttcore/submit/{params.videoId}?ack=1" class="w-full sm:w-auto">
			i've read this, continue
		</Button>
	</CardFooter>
</Card>
