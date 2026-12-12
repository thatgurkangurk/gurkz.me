<script lang="ts">
	import { page } from "$app/state";
	import { ChevronRight, Download, Link, Upload } from "@lucide/svelte";
	import type { PageProps } from "./$types";

	let { params }: PageProps = $props();

	const ackQuery = $derived(page.url.searchParams.get("ack") === "1" ? "&ack=1" : "");
</script>

<div class="space-y-4">
	<div class="space-y-1">
		<h2 class="text-base font-semibold text-foreground">choose how to submit your clip</h2>
		<p class="text-xs text-muted-foreground">
			pick the option that matches where your video is right now.
		</p>
	</div>

	<div class="grid gap-3">
		<a
			href="/ttcore/submit/{params.videoId}/upload?source=medal{ackQuery}"
			class="group flex items-center justify-between gap-4 rounded-xl border bg-card p-4 transition-colors hover:border-primary/60 hover:bg-accent/40"
		>
			<div class="flex items-start gap-3.5">
				<div class="mt-0.5 rounded-lg bg-primary/10 p-2.5 text-primary">
					<Download class="h-5 w-5" />
				</div>
				<div class="space-y-1">
					<div class="font-semibold text-foreground">i have a medal link</div>
					<p class="text-xs leading-relaxed text-muted-foreground">
						download your clip from medal using this tool, then upload it.
					</p>
				</div>
			</div>
			<ChevronRight
				class="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground"
			/>
		</a>

		<a
			href="/ttcore/submit/{params.videoId}/upload?source=upload{ackQuery}"
			class="group flex items-center justify-between gap-4 rounded-xl border bg-card p-4 transition-colors hover:border-primary/60 hover:bg-accent/40"
		>
			<div class="flex items-start gap-3.5">
				<div class="mt-0.5 rounded-lg bg-primary/10 p-2.5 text-primary">
					<Upload class="h-5 w-5" />
				</div>
				<div class="space-y-1">
					<div class="font-semibold text-foreground">i have a video file</div>
					<p class="text-xs leading-relaxed text-muted-foreground">
						upload an mp4 or video file directly from your device.
					</p>
				</div>
			</div>
			<ChevronRight
				class="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground"
			/>
		</a>

		<a
			href="/ttcore/submit/{params.videoId}/details?source=link{ackQuery}"
			class="group flex items-center justify-between gap-4 rounded-xl border bg-card p-4 transition-colors hover:border-primary/60 hover:bg-accent/40"
		>
			<div class="flex items-start gap-3.5">
				<div class="mt-0.5 rounded-lg bg-primary/10 p-2.5 text-primary">
					<Link class="h-5 w-5" />
				</div>
				<div class="space-y-1">
					<div class="font-semibold text-foreground">i have a direct video link</div>
					<p class="text-xs leading-relaxed text-muted-foreground">
						skip the uploader and paste a direct link to an already hosted video.
					</p>
				</div>
			</div>
			<ChevronRight
				class="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground"
			/>
		</a>
	</div>
</div>
