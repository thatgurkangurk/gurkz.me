<script lang="ts">
	import Button from "#lib/components/ui/button/button.svelte";
	import {
		Card,
		CardContent,
		CardDescription,
		CardFooter,
		CardHeader,
		CardTitle
	} from "#lib/components/ui/card/index.js";
	import { resolve } from "$app/paths";
	import { ArrowRight, ExternalLink } from "@lucide/svelte";

	type ProjectAction = {
		label: string;
		href: string;
		external?: boolean;
		variant?: "default" | "link" | "outline";
	};

	type Project = {
		id: string;
		title: string;
		description?: string;
		paragraphs: string[];
		deprecated?: boolean;
		actions: ProjectAction[];
	};

	const projects: Project[] = [
		{
			id: "ttcore",
			title: "traitor town core",
			description: "youtube series",
			paragraphs: ["compilations of user submitted clips from the Roblox game Traitor Town"],
			actions: [
				{
					label: "watch now",
					href: "https://www.youtube.com/playlist?list=PLBUjzDleq4Bg",
					external: true
				},
				{
					label: "submit clips",
					href: resolve("/ttcore"),
					variant: "link"
				}
			]
		},
		{
			id: "alter-bot",
			title: "alter-bot",
			description: "self-hostable Rust Discord bot with plugins",
			paragraphs: ["spiritual successor to skekbot-rs", "open-source and runs in Docker"],
			actions: [
				{
					label: "view source on GitHub",
					href: "https://github.com/thatgurkangurk/alter-bot",
					external: true
				}
			]
		},
		{
			id: "awty",
			title: "are-we-there-yet",
			description: "Modrinth & Packwiz version checker",
			paragraphs: [
				"CLI tool to check whether modpack projects support a target Minecraft version",
				"handy when bumping a pack to a newer release"
			],
			actions: [
				{
					label: "view source on GitHub",
					href: "https://github.com/thatgurkangurk/are-we-there-yet",
					external: true
				},
				{
					label: "web version",
					href: resolve("/awty"),
					variant: "link"
				}
			]
		},
		{
			id: "super-duper-mod",
			title: "super duper mod",
			description: "random Minecraft content mod",
			paragraphs: ["small utilities i wanted in-game, like a silencer stick and tpa commands"],
			actions: [
				{
					label: "view source on GitHub",
					href: "https://github.com/thatgurkangurk/superdupermod",
					external: true
				},
				{
					label: "modrinth",
					href: "https://modrinth.com/mod/super-duper-mod",
					external: true,
					variant: "outline"
				}
			]
		},
		{
			id: "skekbot-rs",
			title: "skekbot-rs",
			description: "Rust & Lua(u) Discord bot",
			deprecated: true,
			paragraphs: [
				"port of Skekdog's skekbot with extra commands",
				"open-source and runs in Docker"
			],
			actions: [
				{
					label: "view source on GitHub",
					href: "https://github.com/thatgurkangurk/skekbot-rs",
					external: true,
					variant: "outline"
				}
			]
		},
		{
			id: "misc",
			title: "other miscellaneous things",
			paragraphs: ["random experiments and small tools that live elsewhere on this site"],
			actions: [
				{
					label: "view",
					href: resolve("/misc")
				}
			]
		}
	];
</script>

<section class="mx-auto max-w-5xl space-y-10 px-4 py-12 sm:py-16">
	<header class="space-y-2 motion-safe:animate-[fade-up_0.5s_cubic-bezier(0.22,1,0.36,1)_both]">
		<h1 class="text-3xl font-semibold tracking-tight sm:text-4xl">hello!</h1>
		<p class="max-w-lg text-[15px] leading-relaxed text-muted-foreground">
			i make random things. here are some of them:
		</p>
	</header>

	<div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
		{#each projects as project, i (project.id)}
			<div
				class="motion-safe:animate-[fade-up_0.5s_cubic-bezier(0.22,1,0.36,1)_both]"
				style="animation-delay: {60 + i * 50}ms"
			>
				<div class="project-card-wrap h-full">
					<Card
						class={[
							"project-card relative flex h-full flex-col gap-0 overflow-hidden border-border/80 bg-card/85 py-0 group-hover:border-foreground/20 group-hover:bg-card group-hover:shadow-md",
							{ "is-deprecated": project.deprecated }
						]}
					>
						<div
							aria-hidden="true"
							class="pointer-events-none h-px w-full bg-linear-to-r from-transparent via-white/10 to-transparent"
						></div>

						<CardHeader class="space-y-1.5 px-5 pt-5 pb-3">
							<div class="flex items-start justify-between gap-2">
								<CardTitle class="text-[17px] leading-snug font-semibold tracking-tight">
									{project.title}
								</CardTitle>
								{#if project.deprecated}
									<span
										class="shrink-0 rounded-md border border-border/80 bg-muted/60 px-1.5 py-0.5 text-[11px] leading-none font-medium text-muted-foreground"
									>
										deprecated
									</span>
								{/if}
							</div>
							{#if project.description}
								<CardDescription class="text-[13px] leading-snug">
									{project.description}
								</CardDescription>
							{/if}
						</CardHeader>

						<CardContent
							class="flex-1 space-y-2.5 px-5 pb-5 text-sm leading-relaxed text-muted-foreground"
						>
							{#each project.paragraphs as paragraph, j (j)}
								<p>{paragraph}</p>
							{/each}
						</CardContent>

						<CardFooter
							class="flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-border/60 bg-muted/20 px-5 py-3.5"
						>
							{#each project.actions as action (action.href)}
								<Button
									variant={action.variant ?? "default"}
									size="sm"
									class={[
										action.variant === "link"
											? "h-auto px-0.5 py-1 text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
											: "gap-1.5"
									]}
									href={action.href}
									rel={action.external ? "noopener noreferrer" : undefined}
									target={action.external ? "_blank" : undefined}
								>
									{#if action.external}
										<ExternalLink class="size-3.5 shrink-0 opacity-85" />
									{/if}
									{action.label}
									{#if !action.external && action.variant !== "link"}
										<ArrowRight class="size-3.5 shrink-0 opacity-85" />
									{/if}
								</Button>
							{/each}
						</CardFooter>
					</Card>
				</div>
			</div>
		{/each}
	</div>
</section>

<style>
	.project-card-wrap {
		transition: transform 320ms cubic-bezier(0.22, 1, 0.36, 1);
		will-change: transform;
	}

	.project-card-wrap:hover {
		transform: translate3d(0, -6px, 0);
	}

	.project-card-wrap :global(.project-card) {
		transition:
			border-color 260ms ease,
			background-color 260ms ease,
			box-shadow 320ms cubic-bezier(0.22, 1, 0.36, 1),
			opacity 260ms ease;
	}

	.project-card-wrap:hover :global(.project-card) {
		border-color: color-mix(in oklab, currentColor 20%, transparent);
		box-shadow: 0 12px 28px -14px rgb(0 0 0 / 0.55);
	}

	.project-card-wrap :global(.project-card.is-deprecated) {
		opacity: 0.6;
	}

	.project-card-wrap:hover :global(.project-card.is-deprecated) {
		opacity: 1;
	}

	@keyframes fade-up {
		from {
			opacity: 0;
			transform: translate3d(0, 10px, 0);
		}
		to {
			opacity: 1;
			transform: translate3d(0, 0, 0);
		}
	}
</style>
