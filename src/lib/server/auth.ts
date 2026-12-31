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

const NO_EMAIL_DOMAIN = "no-email.local";

function isPlaceholderEmail(email: string | null | undefined): boolean {
	return typeof email === "string" && email.endsWith(`@${NO_EMAIL_DOMAIN}`);
}

function resolveOAuthEmail(
	provider: "discord" | "github",
	providerId: string | number,
	profileEmail?: string | null,
	existingUserEmail?: string | null
): { email: string; emailVerified: boolean } {
	const normalizedProfileEmail = profileEmail?.trim().toLowerCase();

	if (normalizedProfileEmail) {
		return {
			email: normalizedProfileEmail,
			emailVerified: true
		};
	}

	if (existingUserEmail && !isPlaceholderEmail(existingUserEmail)) {
		return {
			email: existingUserEmail,
			emailVerified: true
		};
	}

	return {
		email: `${provider}_${providerId}@${NO_EMAIL_DOMAIN}`,
		emailVerified: false
	};
}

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
			scope: ["identify", "email"],
			mapProfileToUser: async (profile) => {
				const existingEmail = (profile as { user?: { email?: string } }).user?.email;
				const { email, emailVerified } = resolveOAuthEmail(
					"discord",
					profile.id,
					profile.email,
					existingEmail
				);

				return {
					username: profile.username,
					name: profile.global_name || profile.username,
					email,
					emailVerified: profile.verified === true ? emailVerified : false
				};
			}
		},
		github: {
			clientId: env.GITHUB_CLIENT_ID,
			clientSecret: env.GITHUB_CLIENT_SECRET,
			prompt: "consent",
			disableDefaultScope: true,
			scope: ["read:user", "user:email"],
			mapProfileToUser: async (profile) => {
				const existingEmail = (profile as { user?: { email?: string } }).user?.email;
				const { email, emailVerified } = resolveOAuthEmail(
					"github",
					profile.id,
					profile.email,
					existingEmail
				);

				return {
					username: profile.login,
					name: profile.name || profile.login,
					email,
					emailVerified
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
