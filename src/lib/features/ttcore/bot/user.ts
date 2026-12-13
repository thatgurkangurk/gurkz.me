import { type User, auth } from "#lib/server/auth.js";
import { db } from "#lib/server/db/index.js";
import { account, user } from "#lib/server/db/schema.js";

import { and, eq } from "drizzle-orm";

export async function getUserByDiscordId(discordId: string): Promise<User | null> {
	const rows = await db
		.select({ user })
		.from(account)
		.innerJoin(user, eq(account.userId, user.id))
		.where(and(eq(account.providerId, "discord"), eq(account.accountId, discordId)))
		.limit(1);

	return rows[0]?.user ?? null;
}
