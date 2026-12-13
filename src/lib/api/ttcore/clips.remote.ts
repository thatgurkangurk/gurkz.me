import { submitAsUser } from "#lib/features/ttcore/submit.js";
import { ClipTitleSchema, CreateNewClipArgs, UpdateClipArgs } from "#lib/schemas/clip.js";
import { SongsSchema } from "#lib/schemas/song.js";
import { db } from "#lib/server/db/index.js";
import { clip } from "#lib/server/db/schema/clip.js";

import { command, form } from "$app/server";
import { error, invalid } from "@sveltejs/kit";
import { and, eq } from "drizzle-orm";
import * as z from "zod/v4";

import { ttcoreAdminOnlyGuard as adminOnlyGuard, authGuard } from "./utils.js";
import { getClipsForVideo, getMyClipsForVideo } from "./videos.remote.js";

export const createNewClip = form(CreateNewClipArgs, async (data) => {
	console.table(data);

	const { user } = authGuard();

	const isOverridingUserId = user.admin && data.userOverride != undefined;
	const createdById = isOverridingUserId ? data.userOverride : user.id;
	const isOverridingProfile = user.admin && data.profileOverride != undefined;

	if (!createdById) {
		throw new Error("createdById is null/undefined - this should never happen");
	}

	console.log("Overriding user id:", isOverridingUserId);
	console.log("createdById:", createdById);

	const result = await submitAsUser(createdById, data, {
		authorName: user.name,
		overridden: {
			user: isOverridingUserId,
			profile: isOverridingProfile
		}
	});

	if (result.isErr()) {
		switch (result.error.type) {
			case "VIDEO_NOT_FOUND":
			case "SUBMISSIONS_CLOSED":
				invalid("sorry, but submissions are not open at the moment. check back later !");
			case "DB_ERROR":
			case "WEBHOOK_ERROR":
				throw new Error("Failed to submit clip", { cause: result.error.cause });
		}
	}
});

export const updateClip = form(UpdateClipArgs, async (data) => {
	const { user } = authGuard();

	console.log(data);

	const { clipId, title, note, songs } = data;

	console.log(songs);

	// if the user is an admin, only match the clipId.
	// otherwise, match both the clipId AND ensure they created it.
	const updateCondition = user.admin
		? eq(clip.id, clipId)
		: and(eq(clip.id, clipId), eq(clip.createdById, user.id));

	const [updatedClip] = await db
		.update(clip)
		.set({
			title,
			note: note ?? null,
			songs
		})
		.where(updateCondition)
		.returning();

	if (!updatedClip) {
		invalid("that clip was not found");
	}

	await getClipsForVideo({
		videoId: updatedClip.videoId
	}).refresh();

	await getMyClipsForVideo({
		videoId: updatedClip.videoId
	}).refresh();
});

export const deleteClip = command(
	z.object({
		clipId: z.string()
	}),
	async (data) => {
		adminOnlyGuard();

		const queriedClip = await db.query.clip.findFirst({
			where: {
				id: data.clipId
			}
		});

		if (!queriedClip) throw error(404, "that clip was not found");

		await db.delete(clip).where(eq(clip.id, data.clipId));

		await getClipsForVideo({
			videoId: queriedClip.videoId
		}).refresh();
	}
);

export const setNewClipSongs = command(
	z.object({
		clipId: z.string(),
		songs: SongsSchema
	}),
	async (data) => {
		const { user } = authGuard();

		const queriedClip = await db.query.clip.findFirst({
			where: {
				id: data.clipId,
				createdById: user.id
			}
		});

		if (!queriedClip) throw error(404, "that clip was not found");

		await db
			.update(clip)
			.set({
				songs: data.songs
			})
			.where(eq(clip.id, data.clipId));

		await getClipsForVideo({
			videoId: queriedClip.videoId
		}).refresh();
		await getMyClipsForVideo({
			videoId: queriedClip.videoId
		}).refresh();
	}
);

export const setNewClipTitle = command(
	z.object({
		clipId: z.string(),
		title: ClipTitleSchema
	}),
	async (data) => {
		const { user } = authGuard();

		const queriedClip = await db.query.clip.findFirst({
			where: {
				id: data.clipId,
				createdById: user.id
			}
		});

		if (!queriedClip) throw error(404, "that clip was not found");

		await db
			.update(clip)
			.set({
				title: data.title
			})
			.where(eq(clip.id, data.clipId));

		await getClipsForVideo({
			videoId: queriedClip.videoId
		}).refresh();
		await getMyClipsForVideo({
			videoId: queriedClip.videoId
		}).refresh();
	}
);

export const moveClipVideo = command(
	z.object({
		clipId: z.string(),
		newVideoId: z.string()
	}),
	async (data) => {
		adminOnlyGuard();

		const [result] = await db
			.update(clip)
			.set({
				videoId: data.newVideoId
			})
			.where(eq(clip.id, data.clipId))
			.returning();

		await getClipsForVideo({
			videoId: result.videoId
		}).refresh();
	}
);

export const setClipSelected = command(
	z.object({
		clipId: z.string(),
		selected: z.boolean()
	}),
	async (data) => {
		adminOnlyGuard();

		const queriedClip = await db.query.clip.findFirst({
			where: {
				id: data.clipId
			}
		});

		if (!queriedClip) throw error(404, "that clip was not found");

		await db
			.update(clip)
			.set({
				selected: data.selected
			})
			.where(eq(clip.id, data.clipId));

		await getClipsForVideo({
			videoId: queriedClip.videoId
		}).refresh();
	}
);
