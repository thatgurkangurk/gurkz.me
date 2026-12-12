import { MedalDownloaderSchema } from "#lib/schemas/medal-downloader.js";

import { form } from "$app/server";
import { invalid } from "@sveltejs/kit";

import { authGuard } from "./utils";

function normalizeMedalClipUrl(rawUrl: string): string | null {
	const trimmed = rawUrl.trim();

	try {
		const parsed = new URL(trimmed);
		if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
			return null;
		}
		if (!parsed.hostname.endsWith("medal.tv")) {
			return null;
		}
		return parsed.toString();
	} catch {
		return null;
	}
}

function getClipFilename(clipUrl: string): string {
	try {
		const { pathname } = new URL(clipUrl);
		const segments = pathname.split("/").filter(Boolean);
		const clipIdx = segments.findIndex((s) => s === "clips" || s === "clip");
		const clipId = clipIdx !== -1 && segments[clipIdx + 1] ? segments[clipIdx + 1] : null;
		const safeId = clipId?.replace(/[^A-Za-z0-9_-]/g, "");
		return safeId ? `medal-${safeId}.mp4` : "medal-clip.mp4";
	} catch {
		return "medal-clip.mp4";
	}
}

export const medalDownloader = form(MedalDownloaderSchema, async (data, issues) => {
	authGuard();

	const clipUrl = normalizeMedalClipUrl(data.url);
	if (!clipUrl) {
		invalid(issues.url("Please enter a valid Medal clip URL"));
	}

	const endpoint = new URL("https://api.gurkz.me/api/medal/clip");
	endpoint.searchParams.set("url", clipUrl);

	const res = await fetch(endpoint);

	if (!res.ok) {
		await res.body?.cancel();
		invalid(issues.url("failed to fetch MP4 clip from api.gurkz.me"));
	}

	await res.body?.cancel();

	return {
		downloadUrl: endpoint.toString(),
		filename: getClipFilename(clipUrl)
	};
});
