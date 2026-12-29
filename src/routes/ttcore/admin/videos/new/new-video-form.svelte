<script lang="ts">
	import type { Snippet } from "svelte";
	import { Card, CardFooter, CardHeader, CardTitle } from "#lib/components/ui/card/index.js";
	import { Button } from "#lib/components/ui/button/index.js";
	import { Input } from "#lib/components/ui/input/index.js";
	import { Label } from "#lib/components/ui/label/index.js";
	import InputErrors from "#lib/components/form/input-errors.svelte";
	import { configureForm } from "#lib/remote-form.svelte.js";
	import { toErrors } from "#lib/utils/to-errors.js";
	import { createVideo } from "#lib/api/ttcore/videos.remote.js";
	import { X } from "@lucide/svelte";
	import { toast } from "svelte-sonner";

	type Props = {
		cancelHref: string;
		onCancel?: () => void;
		extraFields?: Snippet;
	};

	let { cancelHref, onCancel, extraFields }: Props = $props();

	let formEl: HTMLFormElement | undefined = $state.raw();

	const configured = configureForm(() => ({
		form: createVideo,
		formEl,
		initialErrors: false,
		navBlockMessage: "you have unsaved changes. are you sure?",
		onresult: ({ success, error }) => {
			if (success) {
				toast.success("video saved");
				onCancel?.();
			} else if (error) {
				toast.error(error);
			}
		}
	}));

	const { form, attributes, submitting } = $derived(configured());
</script>

<Card class="w-full overflow-hidden">
	<CardHeader class="flex flex-row items-center justify-between space-y-0 pb-4">
		<CardTitle class="text-xl">add video</CardTitle>
		{#if onCancel}
			<Button
				type="button"
				variant="ghost"
				size="icon"
				onclick={onCancel}
				aria-label="cancel"
				class="h-8 w-8 text-muted-foreground"
			>
				<X class="size-4" />
			</Button>
		{/if}
	</CardHeader>

	<form bind:this={formEl} {...attributes} enctype="multipart/form-data" class="flex flex-col">
		<div class="flex flex-col gap-4 px-6 pb-6">
			<div class="space-y-2">
				<Label class={["text-xs font-medium", !!form.fields.title.issues() && "text-destructive"]}>
					title
				</Label>
				<Input
					{...form.fields.title.as("text")}
					aria-errormessage="{form.fields.title.as('text').name}-error"
					aria-invalid={!!form.fields.title.issues()}
					placeholder="video title"
					class="h-10"
				/>
				<InputErrors
					name={form.fields.title.as("text").name}
					errors={toErrors(form.fields.title.issues()?.map((v) => v.message) ?? [])}
				/>
			</div>

			{#if extraFields}
				{@render extraFields()}
			{/if}
		</div>

		<CardFooter class="flex items-center justify-end gap-2 border-t pt-4">
			{#if onCancel}
				<Button type="button" variant="outline" onclick={onCancel}>cancel</Button>
			{:else}
				<Button variant="outline" href={cancelHref}>cancel</Button>
			{/if}
			<Button type="submit" disabled={submitting}>
				{submitting ? "creating..." : "create video"}
			</Button>
		</CardFooter>
	</form>
</Card>
