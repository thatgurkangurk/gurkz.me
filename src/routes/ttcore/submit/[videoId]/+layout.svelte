<script lang="ts">
	import {
		Breadcrumb,
		BreadcrumbItem,
		BreadcrumbLink,
		BreadcrumbList,
		BreadcrumbPage,
		BreadcrumbSeparator
	} from "#lib/components/ui/breadcrumb/index.js";
	import { page } from "$app/state";
	import { MetaTags } from "svelte-meta-tags";
	import type { LayoutProps } from "./$types";
	import { getVideoStatus } from "#lib/api/ttcore/videos.remote.js";

	let { data, children }: LayoutProps = $props();

	const videoStatus = $derived(
		await getVideoStatus({
			videoId: data.videoStatus.id
		})
	);
	const basePath = $derived(`/ttcore/submit/${videoStatus.id}`);
	const ackParam = $derived(page.url.searchParams.get("ack") === "1" ? "?ack=1" : "");

	const currentStep = $derived.by(() => {
		if (page.url.pathname.endsWith("/notice")) return "notice";
		if (page.url.pathname.endsWith("/upload")) return "upload";
		if (page.url.pathname.endsWith("/details")) return "details";
		return "source";
	});
</script>

<MetaTags title="submit to {videoStatus.title}" titleTemplate="%s - gurkan's website" />

<div class="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
	<div class="space-y-3">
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
					<BreadcrumbPage>{videoStatus.title}</BreadcrumbPage>
				</BreadcrumbItem>
			</BreadcrumbList>
		</Breadcrumb>
	</div>

	{#if !videoStatus.hidden}
		{#if videoStatus.submissionsOpen}
			<div class="max-w-3xl space-y-8 text-sm">
				<div class="space-y-4 border-b pb-5">
					<h1 class="text-2xl font-bold tracking-tight sm:text-3xl">
						submit to {videoStatus.title}
					</h1>

					{#if currentStep !== "notice"}
						{const isDirectLink = page.url.searchParams.get("source") === "link"}
						<nav
							aria-label="Submission progress"
							class="flex flex-wrap items-center gap-2 text-xs font-medium"
						>
							{#if currentStep === "source"}
								<span class="rounded-md bg-primary/10 px-2.5 py-1 font-semibold text-primary">
									1. source
								</span>
							{:else}
								<a
									href="{basePath}{ackParam}"
									class="rounded-md px-2 py-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
								>
									1. source
								</a>
							{/if}

							<span class="text-muted-foreground/50">/</span>

							{#if isDirectLink}
								<span class="px-2 py-1 text-muted-foreground/40 line-through"> 2. clip </span>
							{:else if currentStep === "upload"}
								<span class="rounded-md bg-primary/10 px-2.5 py-1 font-semibold text-primary">
									2. clip
								</span>
							{:else}
								<span class="px-2 py-1 text-muted-foreground"> 2. clip </span>
							{/if}

							<span class="text-muted-foreground/50">/</span>

							<span
								class={[
									"rounded-md px-2.5 py-1",
									currentStep === "details"
										? "bg-primary/10 font-semibold text-primary"
										: "text-muted-foreground"
								]}
							>
								3. details
							</span>
						</nav>
					{/if}
				</div>

				<div>
					{@render children()}
				</div>
			</div>
		{:else}
			<div class="max-w-4xl space-y-6 rounded-xl border bg-card p-6 text-sm shadow-sm sm:p-8">
				<h1 class="text-xl font-bold tracking-tight text-foreground sm:text-2xl lg:text-3xl">
					sorry, but submissions are not open at the moment, please check back later !
				</h1>

				{#if videoStatus.submitters.length > 0}
					<div class="space-y-4 border-t border-border/60 pt-4">
						<p class="font-medium text-muted-foreground">
							but thank you to all of these amazing people who submitted for <span
								class="font-semibold text-foreground"
							>
								{videoStatus.title}
							</span>:
						</p>

						<ul class="grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-2 md:grid-cols-3">
							{#each videoStatus.submitters as submitter (submitter.id)}
								<li
									class={[
										"flex items-center gap-1.5 rounded-lg border bg-muted/30 px-3 py-2 text-foreground/90",
										submitter.isOverridden && "text-muted-foreground italic"
									]}
								>
									<span class="truncate font-medium">{submitter.line1}</span>
									<span class="text-muted-foreground">-</span>
									<span class="truncate text-muted-foreground">{submitter.line2}</span>
								</li>
							{/each}
						</ul>
					</div>
				{/if}
			</div>
		{/if}
	{:else}
		<div class="max-w-2xl space-y-2 pt-2">
			<h1 class="text-2xl font-bold tracking-tight sm:text-3xl">
				you silly rascal! you found a hidden video!
			</h1>

			<p class="font-medium text-muted-foreground">
				makes you wonder what other secrets we might be hiding... 👀
			</p>
		</div>
	{/if}
</div>
