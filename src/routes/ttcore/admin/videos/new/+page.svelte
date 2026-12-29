<script lang="ts">
	import VideoForm from "./new-video-form.svelte";
	import { resolve } from "$app/paths";
</script>

<VideoForm cancelHref={resolve("/ttcore/admin")} />
