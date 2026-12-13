import { CreateNewClipArgs } from "#lib/schemas/clip.js";
import { db } from "#lib/server/db/index.js";
import { clip } from "#lib/server/db/schema.js";

import * as env from "$app/env/private";
import { EmbedBuilder } from "@discordjs/builders";
import { ResultAsync, errAsync, okAsync } from "neverthrow";
import * as z from "zod/v4";

type Video = {
	title: string;
	id: string;
	createdAt: Date;
	submissionsOpen: boolean;
};

export type SubmitAsUserError =
	| { type: "VIDEO_NOT_FOUND"; videoId: string }
	| { type: "SUBMISSIONS_CLOSED"; videoId: string }
	| { type: "DB_ERROR"; cause: unknown }
	| { type: "WEBHOOK_ERROR"; cause: unknown };

function createClipSubmittedEmbed(
	clipData: z.infer<typeof CreateNewClipArgs>,
	video: Video,
	authorName: string,
	overridden: { user: boolean; profile: boolean }
) {
	const embed = new EmbedBuilder();

	embed.setTitle(`new clip for ${video.title}`);
	embed.setDescription(clipData.title);
	embed.addFields([
		{
			name: "author",
			value: authorName
		},
		{
			name: "overriden user",
			value: overridden.user ? "yes" : "no"
		},
		{
			name: "overriden profile",
			value: overridden.profile ? "yes" : "no"
		}
	]);

	embed.setTimestamp();
	embed.setColor(0x7289da);

	return embed;
}

export function submitAsUser(
	userId: string,
	params: z.infer<typeof CreateNewClipArgs>,
	options?: {
		authorName?: string;
		overridden?: { user: boolean; profile: boolean };
	}
): ResultAsync<typeof clip.$inferSelect, SubmitAsUserError> {
	const overridden = options?.overridden ?? {
		user: false,
		profile: params.profileOverride != undefined
	};

	const overriddenProfileDataId =
		options?.overridden !== undefined
			? options.overridden.profile
				? (params.profileOverride ?? null)
				: null
			: (params.profileOverride ?? null);

	return ResultAsync.fromThrowable(
		() =>
			db.query.video.findFirst({
				where: {
					id: params.videoId
				}
			}),
		(cause): SubmitAsUserError => ({ type: "DB_ERROR", cause })
	)().andThen((queriedVideo) => {
		if (!queriedVideo) {
			return errAsync<never, SubmitAsUserError>({
				type: "VIDEO_NOT_FOUND",
				videoId: params.videoId
			});
		}

		if (!queriedVideo.submissionsOpen) {
			return errAsync<never, SubmitAsUserError>({
				type: "SUBMISSIONS_CLOSED",
				videoId: params.videoId
			});
		}

		return ResultAsync.fromThrowable(
			async () => {
				const [insertedClip] = await db
					.insert(clip)
					.values({
						createdById: userId,
						url: params.url,
						videoId: params.videoId,
						title: params.title,
						overriddenProfileDataId,
						songs: params.songs,
						note: params.note
					})
					.returning();

				return insertedClip;
			},
			(cause): SubmitAsUserError => ({ type: "DB_ERROR", cause })
		)().andThen((insertedClip) => {
			const authorNamePromise = options?.authorName
				? Promise.resolve(options.authorName)
				: db.query.user
						.findFirst({ where: { id: userId } })
						.then((submitter) => submitter?.name ?? userId);

			return ResultAsync.fromThrowable(
				async () => {
					const authorName = await authorNamePromise;
					const embed = createClipSubmittedEmbed(params, queriedVideo, authorName, overridden);

					if (env.DISCORD_WEBHOOK_URL) {
						const res = await fetch(env.DISCORD_WEBHOOK_URL, {
							method: "post",
							headers: {
								"Content-Type": "application/json"
							},
							body: JSON.stringify({
								embeds: [embed.toJSON()]
							})
						});

						if (!res.ok) {
							throw new Error(`Discord webhook responded with ${res.status}`);
						}
					}

					return insertedClip;
				},
				(cause): SubmitAsUserError => ({ type: "WEBHOOK_ERROR", cause })
			)().orElse((webhookErr) => {
				if (webhookErr.type === "WEBHOOK_ERROR") {
					console.error("Failed to send Discord webhook:", webhookErr.cause);
					return okAsync(insertedClip);
				}
				return errAsync(webhookErr);
			});
		});
	});
}
