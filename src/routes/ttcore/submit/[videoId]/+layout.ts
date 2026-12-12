import {
	getDateOfLastSubmissionForVideoByCurrentUser,
	getVideoStatus
} from "#lib/api/ttcore/videos.remote.js";

import { redirect } from "@sveltejs/kit";

import type { LayoutLoad } from "./$types";

export const load: LayoutLoad = async ({ params, url }) => {
	const videoStatus = await getVideoStatus({
		videoId: params.videoId
	});

	const basePath = `/ttcore/submit/${params.videoId}`;
	const isNoticePage = url.pathname === `${basePath}/notice`;
	const ack = url.searchParams.get("ack") === "1";

	if (
		!videoStatus.hidden &&
		videoStatus.submissionsOpen &&
		videoStatus.message &&
		!isNoticePage &&
		!ack
	) {
		const lastSubmissionDate = await getDateOfLastSubmissionForVideoByCurrentUser(videoStatus.id);

		if (!lastSubmissionDate || lastSubmissionDate < videoStatus.messageUpdatedAt!) {
			redirect(302, `${basePath}/notice`);
		}
	}

	return {
		videoStatus
	};
};
