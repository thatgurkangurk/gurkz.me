<script lang="ts">
	import {
		Breadcrumb,
		BreadcrumbItem,
		BreadcrumbLink,
		BreadcrumbList,
		BreadcrumbPage,
		BreadcrumbSeparator
	} from "#lib/components/ui/breadcrumb/index.js";
	import { Button } from "#lib/components/ui/button/index.js";
	import { resolve } from "$app/paths";
	import { page } from "$app/state";
	import { ArrowLeft } from "@lucide/svelte";

	let { children } = $props();

	const pathname = $derived(page.url.pathname);
	const isAdminRoot = $derived(pathname === "/ttcore/admin" || pathname === "/ttcore/admin/");
	const isNewVideoRoute = $derived(pathname.endsWith("/videos/new"));
	const isVideosRoute = $derived(pathname.endsWith("/videos") || isNewVideoRoute);
	const isProfilesRoute = $derived(pathname.endsWith("/profiles"));
	const isVideoDetailRoute = $derived(
		/^\/ttcore\/admin\/[^/]+$/.test(pathname) && !isVideosRoute && !isProfilesRoute
	);

	const showChrome = $derived(isAdminRoot || isNewVideoRoute || isVideosRoute || isProfilesRoute);
	const showNewVideoCrumb = $derived(isNewVideoRoute || Boolean(page.shallow));

	const backHref = $derived(isVideosRoute || isProfilesRoute ? "/ttcore/admin" : "/ttcore");
	const heading = $derived(
		isNewVideoRoute
			? "add video"
			: isVideosRoute
				? "videos"
				: isProfilesRoute
					? "profiles"
					: "tt core admin"
	);
</script>

{#if showChrome}
	<div class="flex max-w-2xl flex-col gap-6">
		<Breadcrumb>
			<BreadcrumbList>
				<BreadcrumbItem>
					<BreadcrumbLink href={resolve("/")}>home</BreadcrumbLink>
				</BreadcrumbItem>
				<BreadcrumbSeparator />
				<BreadcrumbItem>
					<BreadcrumbLink href={resolve("/ttcore")}>traitor town core</BreadcrumbLink>
				</BreadcrumbItem>
				<BreadcrumbSeparator />
				{#if showNewVideoCrumb}
					<BreadcrumbItem>
						<BreadcrumbLink href={resolve("/ttcore/admin")}>admin</BreadcrumbLink>
					</BreadcrumbItem>
					<BreadcrumbSeparator />
					<BreadcrumbItem>
						<BreadcrumbPage>new video</BreadcrumbPage>
					</BreadcrumbItem>
				{:else if isVideosRoute}
					<BreadcrumbItem>
						<BreadcrumbLink href={resolve("/ttcore/admin")}>admin</BreadcrumbLink>
					</BreadcrumbItem>
					<BreadcrumbSeparator />
					<BreadcrumbItem>
						<BreadcrumbPage>videos</BreadcrumbPage>
					</BreadcrumbItem>
				{:else if isProfilesRoute}
					<BreadcrumbItem>
						<BreadcrumbLink href={resolve("/ttcore/admin")}>admin</BreadcrumbLink>
					</BreadcrumbItem>
					<BreadcrumbSeparator />
					<BreadcrumbItem>
						<BreadcrumbPage>profiles</BreadcrumbPage>
					</BreadcrumbItem>
				{:else}
					<BreadcrumbItem>
						<BreadcrumbPage>admin</BreadcrumbPage>
					</BreadcrumbItem>
				{/if}
			</BreadcrumbList>
		</Breadcrumb>

		<header class="flex flex-col gap-3">
			<Button variant="outline" size="sm" href={resolve(backHref)} class="w-fit gap-2">
				<ArrowLeft class="size-4" />
				<span>go back</span>
			</Button>
			<h1 class="text-3xl font-bold tracking-tight md:text-4xl">{heading}</h1>
		</header>

		{@render children()}
	</div>
{:else if isVideoDetailRoute}
	<div class="max-w-2xl">
		{@render children()}
	</div>
{:else}
	{@render children()}
{/if}
