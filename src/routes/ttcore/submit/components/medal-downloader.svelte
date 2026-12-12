<script lang="ts">
	import { medalDownloader } from "#lib/api/ttcore/medal.remote.js";
	import InputErrors from "#lib/components/form/input-errors.svelte";
	import ButtonGroup from "#lib/components/ui/button-group/button-group.svelte";
	import { Button } from "#lib/components/ui/button/index.js";
	import { Input } from "#lib/components/ui/input/index.js";
	import { Label } from "#lib/components/ui/label/index.js";
	import { MedalDownloaderSchema } from "#lib/schemas/medal-downloader.js";
	import { toErrors } from "#lib/utils/to-errors.js";

	import { Download, LoaderCircle } from "@lucide/svelte";

	let saving = $state(false);
	let lastTriggeredUrl = $state<string | null>(null);

	async function triggerMp4Download(downloadUrl: string, filename: string) {
		saving = true;
		try {
			const res = await fetch(downloadUrl);
			if (!res.ok) {
				throw new Error("download failed");
			}

			const blob = await res.blob();
			const blobUrl = URL.createObjectURL(blob);

			const anchor = document.createElement("a");
			anchor.href = blobUrl;
			anchor.download = filename;
			document.body.appendChild(anchor);
			anchor.click();
			anchor.remove();

			setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
		} catch {
			const anchor = document.createElement("a");
			anchor.href = downloadUrl;
			anchor.download = filename;
			anchor.target = "_blank";
			anchor.rel = "noopener noreferrer";
			document.body.appendChild(anchor);
			anchor.click();
			anchor.remove();
		} finally {
			saving = false;
		}
	}

	$effect(() => {
		const result = medalDownloader.result;
		if (!result?.downloadUrl || result.downloadUrl === lastTriggeredUrl) return;

		lastTriggeredUrl = result.downloadUrl;
		void triggerMp4Download(result.downloadUrl, result.filename);
	});
</script>

<form
	{...medalDownloader.preflight(MedalDownloaderSchema)}
	oninput={() => medalDownloader.validate({ all: false, preflightOnly: true })}
	enctype="multipart/form-data"
	class="max-w-xl space-y-1.5 pt-2"
>
	<Label
		class={["text-xs font-medium", !!medalDownloader.fields.url.issues() && "text-destructive"]}
	>
		medal clip url
	</Label>

	<ButtonGroup class="w-full">
		<Input
			{...medalDownloader.fields.url.as("url")}
			aria-errormessage="{medalDownloader.fields.url.as('url').name}-error"
			aria-invalid={!!medalDownloader.fields.url.issues()}
			placeholder="https://medal.tv/games/..."
			class="h-10 rounded-r-none border-r-0"
		/>

		<Button
			type="submit"
			disabled={!!medalDownloader.pending || saving}
			class="h-10 shrink-0 gap-2 rounded-l-none px-5"
		>
			{#if medalDownloader.pending || saving}
				<LoaderCircle class="h-4 w-4 animate-spin" />
				<span>{saving ? "saving mp4..." : "downloading..."}</span>
			{:else}
				<Download class="h-4 w-4" />
				<span>download</span>
			{/if}
		</Button>
	</ButtonGroup>

	<InputErrors
		name={medalDownloader.fields.url.as("url").name}
		errors={toErrors(medalDownloader.fields.url.issues()?.map((value) => value.message) ?? [])}
	/>
</form>
