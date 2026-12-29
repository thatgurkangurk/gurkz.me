<script lang="ts">
	import { createProfile, getProfiles } from "#lib/api/ttcore/profiles.remote.js";
	import InputErrors from "#lib/components/form/input-errors.svelte";
	import { Button } from "#lib/components/ui/button/index.js";
	import { Card, CardFooter, CardHeader, CardTitle } from "#lib/components/ui/card/index.js";
	import { Input } from "#lib/components/ui/input/index.js";
	import { Label } from "#lib/components/ui/label/index.js";
	import { configureForm } from "#lib/remote-form.svelte.js";
	import { toErrors } from "#lib/utils/to-errors.js";
	import { Plus, User, X } from "@lucide/svelte";
	import { toast } from "svelte-sonner";
	import * as z from "zod/v4";

	const CreateProfileArgs = z.object({
		line1: z.string().trim(),
		line2: z.string().trim()
	});

	const profiles = $derived(await getProfiles());

	let showForm = $state(false);
	let formEl: HTMLFormElement | undefined = $state.raw();

	const configured = configureForm(() => ({
		form: createProfile,
		formEl,
		schema: CreateProfileArgs,
		initialErrors: false,
		navBlockMessage: "you have unsaved changes. are you sure?",
		onresult: ({ success, error }) => {
			if (success) {
				toast.success("profile created");
				showForm = false;
			} else if (error) {
				toast.error(error);
			}
		}
	}));

	const { form, attributes, submitting } = $derived(configured());

	function toggleForm() {
		showForm = !showForm;
	}
</script>

<div class="flex flex-col gap-5">
	<div class="flex items-center justify-between gap-4">
		<p class="text-sm text-muted-foreground">all profiles ({profiles.length})</p>
		<Button
			type="button"
			variant={showForm ? "outline" : "default"}
			size="sm"
			onclick={toggleForm}
			class="gap-1.5"
		>
			{#if showForm}
				<X class="size-4" />
				<span>close</span>
			{:else}
				<Plus class="size-4" />
				<span>new profile</span>
			{/if}
		</Button>
	</div>

	{#if showForm}
		<Card class="w-full overflow-hidden">
			<CardHeader class="flex flex-row items-center justify-between space-y-0 pb-4">
				<CardTitle class="text-xl">add profile</CardTitle>
				<Button
					type="button"
					variant="ghost"
					size="icon"
					onclick={toggleForm}
					aria-label="cancel"
					class="h-8 w-8 text-muted-foreground"
				>
					<X class="size-4" />
				</Button>
			</CardHeader>

			<form bind:this={formEl} {...attributes} class="flex flex-col">
				<div class="grid grid-cols-1 gap-4 px-6 pb-6 sm:grid-cols-2">
					<div class="space-y-2">
						<Label
							class={["text-xs font-medium", !!form.fields.line1.issues() && "text-destructive"]}
						>
							line 1
						</Label>
						<Input
							{...form.fields.line1.as("text")}
							aria-errormessage="{form.fields.line1.as('text').name}-error"
							aria-invalid={!!form.fields.line1.issues()}
							placeholder="display name"
							class="h-10"
						/>
						<InputErrors
							name={form.fields.line1.as("text").name}
							errors={toErrors(form.fields.line1.issues()?.map((v) => v.message) ?? [])}
						/>
					</div>

					<div class="space-y-2">
						<Label
							class={["text-xs font-medium", !!form.fields.line2.issues() && "text-destructive"]}
						>
							line 2
						</Label>
						<Input
							{...form.fields.line2.as("text")}
							aria-errormessage="{form.fields.line2.as('text').name}-error"
							aria-invalid={!!form.fields.line2.issues()}
							placeholder="handle or link"
							class="h-10"
						/>
						<InputErrors
							name={form.fields.line2.as("text").name}
							errors={toErrors(form.fields.line2.issues()?.map((v) => v.message) ?? [])}
						/>
					</div>
				</div>

				<CardFooter class="flex items-center justify-end gap-2 border-t pt-4">
					<Button type="button" variant="outline" onclick={toggleForm}>cancel</Button>
					<Button type="submit" disabled={submitting}>
						{submitting ? "saving..." : "save profile"}
					</Button>
				</CardFooter>
			</form>
		</Card>
	{/if}

	<section class="grid grid-cols-1 gap-2 md:grid-cols-2">
		{#each profiles as profile (profile.id)}
			{const primary = $derived(profile.line1 || profile.line2 || "untitled")}
			{const secondary = $derived(profile.line1 && profile.line2 ? profile.line2 : null)}
			<div class="flex min-w-0 items-start gap-3 rounded-lg border bg-card px-4 py-3">
				<User class="mt-0.5 size-4 shrink-0 text-muted-foreground" />
				<div class="flex min-w-0 flex-1 flex-col gap-0.5">
					<span class="text-sm font-medium wrap-break-word">{primary}</span>
					{#if secondary}
						<span class="text-xs wrap-break-word text-muted-foreground">{secondary}</span>
					{/if}
				</div>
			</div>
		{:else}
			<p class="text-sm text-muted-foreground">no profiles yet.</p>
		{/each}
	</section>
</div>
