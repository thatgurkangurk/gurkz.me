import { defineBaseMetaTags } from "svelte-meta-tags";

import type { LayoutLoadEvent } from "./$types";

export async function load({ data, parent, url }: LayoutLoadEvent) {
	return {
		...defineBaseMetaTags({
			description: "i make random stuff",
			openGraph: {
				description: "i make random stuff",
				siteName: "gurkan's website",
				title: "gurkan's website",
				type: "website",
				url: new URL(url.pathname, url.origin).href
			},
			title: "gurkan's website",
			titleTemplate: "%s - gurkan's website"
		}),
		...data
	};
}
