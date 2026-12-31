ALTER TABLE "user" ALTER COLUMN "email" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "user" ALTER COLUMN "permissions" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "user" ALTER COLUMN "permissions" SET DATA TYPE text[] USING "permissions"::text[];--> statement-breakpoint
ALTER TABLE "user" ALTER COLUMN "permissions" SET DEFAULT '{DEFAULT}'::text[];