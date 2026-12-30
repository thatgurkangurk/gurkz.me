<script lang="ts">
	import { deleteClip, setClipSelected } from "#lib/api/ttcore/clips.remote.js";
	import ClipCard from "#lib/components/ttcore/clip-card.svelte";
	import {
		AlertDialog,
		AlertDialogAction,
		AlertDialogCancel,
		AlertDialogContent,
		AlertDialogDescription,
		AlertDialogFooter,
		AlertDialogHeader,
		AlertDialogTitle,
		AlertDialogTrigger
	} from "#lib/components/ui/alert-dialog/index.js";
	import { Button, buttonVariants } from "#lib/components/ui/button/index.js";
	import { Spinner } from "#lib/components/ui/spinner/index.js";
	import type { Clip } from "#lib/types/clip.js";

	import { Star, Trash } from "@lucide/svelte";

	import MoveClipDropdown from "./move-clip-dropdown.svelte";

	type Props = {
		clip: Clip;
		submissionsOpen: boolean;
		onMutated?: () => void | Promise<void>;
	};

	let { clip, submissionsOpen, onMutated }: Props = $props();

	let selecting = $state(false);
	let deleting = $state(false);
	let dialogOpen = $state(false);
	let errorMessage = $state<string | null>(null);

	const isBusy = $derived(selecting || deleting);

	async function toggleSelected() {
		if (isBusy) return;
		selecting = true;
		errorMessage = null;
		try {
			await setClipSelected({ clipId: clip.id, selected: !clip.selected });
			await onMutated?.();
		} catch (err) {
			errorMessage = err instanceof Error ? err.message : "failed to update clip";
		} finally {
			selecting = false;
		}
	}

	async function confirmDelete() {
		if (deleting) return;
		deleting = true;
		errorMessage = null;
		try {
			await deleteClip({ clipId: clip.id });
			dialogOpen = false;
			await onMutated?.();
		} catch (err) {
			errorMessage = err instanceof Error ? err.message : "failed to delete clip";
		} finally {
			deleting = false;
		}
	}
</script>

<ClipCard {clip}>
	{#snippet footer()}
		<!-- <EditClip {clip} /> -->
		<MoveClipDropdown {clip} {onMutated} />
		<Button
			disabled={!submissionsOpen || isBusy}
			onclick={toggleSelected}
			variant="outline"
			size="icon"
			aria-pressed={clip.selected}
		>
			<Star {...clip.selected ? { fill: "currentColor" } : {}} />
		</Button>
		<AlertDialog bind:open={dialogOpen}>
			<AlertDialogTrigger
				disabled={!submissionsOpen || isBusy}
				onclick={() => {
					errorMessage = null;
					dialogOpen = true;
				}}
				class={buttonVariants({ variant: "destructive", size: "icon" })}
			>
				<Trash />
			</AlertDialogTrigger>
			<AlertDialogContent>
				<AlertDialogHeader>
					<AlertDialogTitle>
						are you sure you want to delete "{clip.title}"?
					</AlertDialogTitle>
					<AlertDialogDescription>
						this clip will permanently be gone. you probably should just unselect it
					</AlertDialogDescription>
				</AlertDialogHeader>
				{#if errorMessage}
					<p class="text-sm text-destructive">{errorMessage}</p>
				{/if}
				<AlertDialogFooter>
					<AlertDialogCancel
						disabled={deleting}
						onclick={() => {
							errorMessage = null;
							dialogOpen = false;
						}}
					>
						no, cancel
					</AlertDialogCancel>
					<AlertDialogAction disabled={deleting} onclick={confirmDelete}>
						{#if deleting}
							<Spinner />
						{/if}
						yes, delete
					</AlertDialogAction>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	{/snippet}
</ClipCard>
