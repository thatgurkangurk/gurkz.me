import { db } from "#lib/server/db/index.js";

import type { RequestHandler } from "./$types";

export const GET: RequestHandler = async (ev) => {
	console.log("req");

	const allVideos = await db.query.video.findMany({
		orderBy: {
			createdAt: "asc"
		},
		columns: {
			id: true,
			title: true,
			submissionsOpen: true
		}
	});

	return Response.json({
		videos: allVideos
	});
};
