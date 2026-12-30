import { deleteClip, moveClipVideo, setClipSelected } from "#lib/api/ttcore/clips.remote.js";
import { getClipsForVideo, getVideos } from "#lib/api/ttcore/videos.remote.js";
import type { Clip } from "#lib/types/clip.js";

import { Debounced, watch } from "runed";
import { useSearchParams } from "runed/kit";

import { searchParamsSchema } from "./schemas.js";

export type ClipPagination = {
	hasPrevPage: boolean;
	hasNextPage: boolean;
};

export type ClipsPageResult = {
	data: Clip[];
	pagination: ClipPagination;
};

type RefreshableRemote = {
	refresh?: () => Promise<void> | void;
};

export class VideoClipsListState {
	videoId: string;
	limit: number;

	#params: ReturnType<typeof useSearchParams<typeof searchParamsSchema>>;

	#searchInput = $state("");
	#debouncedSearch: Debounced<string>;

	#mutatingClipId = $state<string | null>(null);
	#mutationError = $state<string | null>(null);

	#clips = $state<Promise<ClipsPageResult>>(
		Promise.resolve({ data: [], pagination: { hasPrevPage: false, hasNextPage: false } })
	);
	#videos = $state<ReturnType<typeof getVideos>>(getVideos());

	constructor(videoId: string, initialSearchParams?: Record<string, string>, limit: number = 15) {
		this.videoId = videoId;
		this.limit = limit;

		this.#params = useSearchParams(searchParamsSchema, {
			pushHistory: false,
			noScroll: true
		});

		this.#hydrateFromSSR(initialSearchParams);
		this.#searchInput = this.#params.filter ?? initialSearchParams?.filter ?? "";
		this.#debouncedSearch = new Debounced(() => this.#searchInput, 400);

		this.#syncQueries();

		watch(
			() => this.#debouncedSearch.current,
			(newQuery) => {
				if (newQuery !== this.#params.filter) {
					this.#params.filter = newQuery;
					this.#params.page = 1;
					this.#syncQueries();
				}
			}
		);

		watch(
			() => [this.#params.page, this.#params.filter] as const,
			([newPage, newFilter], prev) => {
				const [oldPage, oldFilter] = prev ?? [];
				if (newPage !== oldPage || newFilter !== oldFilter) {
					this.#syncQueries();
				}
				if (oldPage !== undefined && newPage !== oldPage && typeof window !== "undefined") {
					window.scrollTo({ top: 0, behavior: "smooth" });
				}
			},
			{ lazy: true }
		);
	}

	#hydrateFromSSR(initialSearchParams?: Record<string, string>) {
		if (!initialSearchParams) return;

		const parsed = searchParamsSchema.safeParse(initialSearchParams);
		if (!parsed.success) return;

		const urlParams =
			typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;

		if (!urlParams?.has("page") && parsed.data.page !== undefined) {
			this.#params.page = parsed.data.page;
		}

		if (!urlParams?.has("filter") && parsed.data.filter !== undefined) {
			this.#params.filter = parsed.data.filter;
		}
	}

	#syncQueries() {
		this.#clips = getClipsForVideo({
			videoId: this.videoId,
			page: this.#params.page,
			limit: this.limit,
			search: this.#params.filter
		}) as unknown as Promise<ClipsPageResult>;

		this.#videos = getVideos();
	}

	get params() {
		return this.#params;
	}

	get clips() {
		return this.#clips;
	}

	get videos() {
		return this.#videos;
	}

	set searchInput(input: string) {
		this.#searchInput = input;
	}

	get searchInput() {
		return this.#searchInput;
	}

	get debouncedSearch() {
		return this.#debouncedSearch;
	}

	get isPending() {
		return this.#searchInput !== this.#debouncedSearch.current || this.#mutatingClipId !== null;
	}

	get mutatingClipId() {
		return this.#mutatingClipId;
	}

	get mutationError() {
		return this.#mutationError;
	}

	async refresh() {
		const clipsQuery = getClipsForVideo({
			videoId: this.videoId,
			page: this.#params.page,
			limit: this.limit,
			search: this.#params.filter
		}) as unknown as RefreshableRemote;

		const videosQuery = getVideos() as unknown as RefreshableRemote;

		await Promise.all([clipsQuery.refresh?.(), videosQuery.refresh?.()]);
		this.#syncQueries();
	}

	async deleteClip(clip: Clip) {
		return this.#runClipMutation(clip.id, async () => {
			await deleteClip({ clipId: clip.id });
			await this.refresh();
		});
	}

	async moveClip(clip: Clip, newVideoId: string) {
		return this.#runClipMutation(clip.id, async () => {
			await moveClipVideo({ clipId: clip.id, newVideoId });
			await this.refresh();
		});
	}

	async setClipSelected(clip: Clip, selected: boolean) {
		return this.#runClipMutation(clip.id, async () => {
			await setClipSelected({ clipId: clip.id, selected });
			await this.refresh();
		});
	}

	async #runClipMutation<T>(clipId: string, fn: () => Promise<T>): Promise<T> {
		this.#mutatingClipId = clipId;
		this.#mutationError = null;

		try {
			return await fn();
		} catch (err) {
			this.#mutationError = err instanceof Error ? err.message : "failed to update clip";
			throw err;
		} finally {
			this.#mutatingClipId = null;
		}
	}
}
