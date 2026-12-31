import { type Permission, Permissions } from "#lib/permissions.js";
import { db } from "#lib/server/db/index.js";
import * as schema from "#lib/server/db/schema.js";

import * as env from "$app/env/private";
import { getRequestEvent } from "$app/server";
import { apiKey } from "@better-auth/api-key";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { lastLoginMethod } from "better-auth/plugins";
import { sveltekitCookies } from "better-auth/svelte-kit";

export const auth = betterAuth({
	database: drizzleAdapter(db, {
		provider: "pg",
		schema: schema
	}),
	account: {
		accountLinking: {
			disableImplicitLinking: true
		},
		identityStrategy: "provider-id"
	},
	advanced: {
		ipAddress: {
			ipAddressHeaders: ["cf-connecting-ip"] // CF
		}
	},
	plugins: [
		lastLoginMethod({
			beforeStoreCookie: async (ctx) => {
				const rawConsentCookie = ctx.getCookie("cc_cookie");

				if (!rawConsentCookie) {
					return false;
				}

				try {
					const consent = JSON.parse(rawConsentCookie);

					if (Array.isArray(consent?.categories)) {
						return consent.categories.includes("preferences");
					}
				} catch {
					console.warn("Failed to parse cc_cookie json");
				}

				return false;
			}
		}),
		apiKey({
			enableSessionForAPIKeys: true
		}),
		sveltekitCookies(getRequestEvent)
	],
	socialProviders: {
		discord: {
			clientId: env.DISCORD_CLIENT_ID,
			clientSecret: env.DISCORD_CLIENT_SECRET,
			prompt: "consent",
			overrideUserInfoOnSignIn: true,
			disableDefaultScope: true,
			scope: ["identify"],
			mapProfileToUser: async (profile) => {
				return {
					username: profile.username,
					name: profile.global_name || profile.username,
					email: `discord_${profile.id}@no-email.local`,
					emailVerified: false
				};
			}
		},
		github: {
			clientId: env.GITHUB_CLIENT_ID,
			clientSecret: env.GITHUB_CLIENT_SECRET,
			prompt: "consent",
			disableDefaultScope: true,
			scope: ["read:user"],
			mapProfileToUser: async (profile) => {
				return {
					username: profile.login,
					name: profile.name || profile.login,
					email: `github_${profile.id}@no-email.local`,
					emailVerified: false
				};
			}
		}
	},
	user: {
		additionalFields: {
			username: {
				type: "string",
				unique: true,
				required: true,
				input: true
			},
			permissions: {
				type: "string[]",
				required: true,
				defaultValue: ["DEFAULT"],
				input: false,
				fieldName: "permissions",
				validator: {
					input: Permissions.array(),
					output: Permissions.array()
				}
			},
			admin: {
				type: "boolean",
				required: true,
				defaultValue: false,
				input: false
			}
		}
	},
	secret: env.BETTER_AUTH_SECRET
});

export type User = Omit<typeof auth.$Infer.Session.user, "permissions"> & {
	permissions: Permission[];
};
export type Session = typeof auth.$Infer.Session.session;
