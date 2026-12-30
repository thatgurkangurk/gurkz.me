import { getMusicIds } from "#lib/api/music.remote.js";

import { Debounced, watch } from "runed";
import { useSearchParams } from "runed/kit";

import { searchParamsSchema } from "./schemas.js";

export class MusicIdListState {
	limit: number;

	#params: ReturnType<typeof useSearchParams<typeof searchParamsSchema>>;

	#searchInput = $state("");
	#debouncedSearch: Debounced<string>;

	#musicIds = $state<ReturnType<typeof getMusicIds>>(
		getMusicIds({ page: 1, limit: 15, search: "" })
	);

	constructor(initialSearchParams?: Record<string, string>, limit: number = 15) {
		this.limit = limit;

		this.#params = useSearchParams(searchParamsSchema, {
			pushHistory: false,
			noScroll: true
		});

		this.#hydrateFromSSR(initialSearchParams);
		this.#searchInput = this.#params.filter ?? initialSearchParams?.filter ?? "";
		this.#debouncedSearch = new Debounced(() => this.#searchInput, 400);

		this.#syncQuery();

		watch(
			() => this.#debouncedSearch.current,
			(newQuery) => {
				if (newQuery !== this.#params.filter) {
					this.#params.filter = newQuery;
					this.#params.page = 1;
					this.#syncQuery();
				}
			}
		);

		watch(
			() => [this.#params.page, this.#params.filter] as const,
			([newPage, newFilter], prev) => {
				const [oldPage, oldFilter] = prev ?? [];
				if (newPage !== oldPage || newFilter !== oldFilter) {
					this.#syncQuery();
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

	#syncQuery() {
		this.#musicIds = getMusicIds({
			page: this.#params.page,
			limit: this.limit,
			search: this.#params.filter
		});
	}

	get params() {
		return this.#params;
	}

	get musicIds() {
		return this.#musicIds;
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
		return this.#searchInput !== this.#debouncedSearch.current;
	}

	async refresh() {
		const query = getMusicIds({
			page: this.#params.page,
			limit: this.limit,
			search: this.#params.filter
		}) as unknown as { refresh?: () => Promise<void> | void };

		await query.refresh?.();
		this.#syncQuery();
	}
}
