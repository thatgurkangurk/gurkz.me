import { submitAsUser } from "#lib/features/ttcore/submit.js";
import { CreateNewClipArgs } from "#lib/schemas/clip.js";

import { TTCORE_TOKEN } from "$app/env/private";
import { error } from "@sveltejs/kit";
import { timingSafeEqual } from "node:crypto";
import * as z from "zod/v4";

import type { RequestHandler } from "./$types";

const SubmitClipBodySchema = CreateNewClipArgs.extend({
	userId: z.string().trim().min(1, "userId is required")
});

function isValidApiKey(provided: string | null, expected: string | undefined): boolean {
	if (!provided || !expected) return false;
	const a = Buffer.from(provided, "utf8");
	const b = Buffer.from(expected, "utf8");
	if (a.length !== b.length) return false;
	return timingSafeEqual(a, b);
}

export const POST: RequestHandler = async (ev) => {
	const apiKey = ev.request.headers.get("x-api-key");
	if (!isValidApiKey(apiKey, TTCORE_TOKEN)) error(401);

	let rawBody: unknown;
	try {
		rawBody = await ev.request.json();
	} catch {
		return Response.json({ error: "invalid json body" }, { status: 400 });
	}

	const parsed = SubmitClipBodySchema.safeParse(rawBody);
	if (!parsed.success) {
		return Response.json(
			{
				error: "validation failed",
				issues: z.flattenError(parsed.error)
			},
			{ status: 400 }
		);
	}

	const { userId, ...clipArgs } = parsed.data;

	const result = await submitAsUser(userId, clipArgs);

	if (result.isErr()) {
		switch (result.error.type) {
			case "VIDEO_NOT_FOUND":
				error(404);
			case "SUBMISSIONS_CLOSED":
				error(409);
			case "DB_ERROR":
			case "WEBHOOK_ERROR":
				error(500);
		}
	}

	return Response.json({ clip: result.value }, { status: 201 });
};
