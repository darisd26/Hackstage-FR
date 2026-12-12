CREATE TABLE "branduri" (
	"id" text PRIMARY KEY NOT NULL,
	"nume" text NOT NULL,
	"date" jsonb NOT NULL,
	"creat_la" timestamp with time zone DEFAULT now() NOT NULL,
	"actualizat_la" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "creatori" (
	"id" text PRIMARY KEY NOT NULL,
	"handle" text NOT NULL,
	"nisa" text NOT NULL,
	"live" boolean DEFAULT false NOT NULL,
	"date" jsonb NOT NULL,
	"actualizat_la" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "creatori_handle_unique" UNIQUE("handle")
);
--> statement-breakpoint
CREATE TABLE "evenimente_job" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"job_id" text NOT NULL,
	"date" jsonb NOT NULL,
	"creat_la" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "joburi" (
	"id" text PRIMARY KEY NOT NULL,
	"tip_job" text NOT NULL,
	"creator_id" text,
	"brand_id" text,
	"stare" text DEFAULT 'in_coada' NOT NULL,
	"incercari" integer DEFAULT 0 NOT NULL,
	"eroare" text,
	"creat_la" timestamp with time zone DEFAULT now() NOT NULL,
	"inceput_la" timestamp with time zone,
	"terminat_la" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "potriviri" (
	"id" serial PRIMARY KEY NOT NULL,
	"brand_id" text NOT NULL,
	"date" jsonb NOT NULL,
	"creat_la" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "rapoarte" (
	"id" serial PRIMARY KEY NOT NULL,
	"creator_id" text NOT NULL,
	"job_id" text,
	"date" jsonb NOT NULL,
	"generat_cu_ai" boolean DEFAULT true NOT NULL,
	"creat_la" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "rapoarte_creator_id_unique" UNIQUE("creator_id")
);
--> statement-breakpoint
ALTER TABLE "evenimente_job" ADD CONSTRAINT "evenimente_job_job_id_joburi_id_fk" FOREIGN KEY ("job_id") REFERENCES "public"."joburi"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "potriviri" ADD CONSTRAINT "potriviri_brand_id_branduri_id_fk" FOREIGN KEY ("brand_id") REFERENCES "public"."branduri"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rapoarte" ADD CONSTRAINT "rapoarte_creator_id_creatori_id_fk" FOREIGN KEY ("creator_id") REFERENCES "public"."creatori"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rapoarte" ADD CONSTRAINT "rapoarte_job_id_joburi_id_fk" FOREIGN KEY ("job_id") REFERENCES "public"."joburi"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "evenimente_job_job_id_id_idx" ON "evenimente_job" USING btree ("job_id","id");--> statement-breakpoint
CREATE INDEX "joburi_stare_creat_la_idx" ON "joburi" USING btree ("stare","creat_la");--> statement-breakpoint
CREATE INDEX "potriviri_brand_id_idx" ON "potriviri" USING btree ("brand_id");