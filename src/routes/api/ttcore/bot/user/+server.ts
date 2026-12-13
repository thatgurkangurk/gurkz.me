import { getUserByDiscordId } from "#lib/features/ttcore/bot/user.js";

import { TTCORE_TOKEN } from "$app/env/private";
import { error } from "@sveltejs/kit";

import type { RequestHandler } from "./$types";

export const GET: RequestHandler = async (ev) => {
	const header = ev.request.headers.get("x-api-key");

	if (!header) error(401);

	if (header !== TTCORE_TOKEN) error(403);

	const queryParam = ev.url.searchParams.get("id");

	if (!queryParam) error(400);

	const user = await getUserByDiscordId(queryParam);

	if (!user) error(404);

	return Response.json({
		user: user
	});
};
