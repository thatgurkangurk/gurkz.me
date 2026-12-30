import { searchParamsSchema } from "#lib/features/ttcore/admin/clip-list/schemas.js";

import { validateSearchParams } from "runed/kit";
import { definePageMetaTags } from "svelte-meta-tags";

import { adminGuard } from "../guard.js";
import type { PageServerLoad } from "./$types";

export const load = (async (ev) => {
	adminGuard(ev);

	const { searchParams } = validateSearchParams(ev.url, searchParamsSchema);

	return {
		...definePageMetaTags({
			title: "admin - ttcore"
		}),

		searchParams: Object.fromEntries(searchParams)
	};
}) satisfies PageServerLoad;
