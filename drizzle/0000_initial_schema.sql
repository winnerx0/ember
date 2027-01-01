CREATE TABLE "erd_columns" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"table_id" uuid NOT NULL,
	"name" text NOT NULL,
	"type" text NOT NULL,
	"nullable" boolean DEFAULT true NOT NULL,
	"is_primary" boolean DEFAULT false NOT NULL,
	"is_unique" boolean DEFAULT false NOT NULL,
	"default_value" text,
	"order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "erd_projects" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "erd_relationships" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"source_table_id" uuid NOT NULL,
	"target_table_id" uuid NOT NULL,
	"source_column_id" uuid NOT NULL,
	"target_column_id" uuid NOT NULL,
	"type" text NOT NULL,
	"label" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "erd_relationships_type_check" CHECK ("erd_relationships"."type" in ('one-to-one', 'one-to-many', 'many-to-one', 'many-to-many'))
);
--> statement-breakpoint
CREATE TABLE "erd_tables" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"name" text NOT NULL,
	"color" text DEFAULT 'var(--chart-1)' NOT NULL,
	"position_x" double precision DEFAULT 0 NOT NULL,
	"position_y" double precision DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "erd_columns" ADD CONSTRAINT "erd_columns_table_id_erd_tables_id_fk" FOREIGN KEY ("table_id") REFERENCES "public"."erd_tables"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "erd_projects" ADD CONSTRAINT "erd_projects_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "erd_relationships" ADD CONSTRAINT "erd_relationships_source_table_id_erd_tables_id_fk" FOREIGN KEY ("source_table_id") REFERENCES "public"."erd_tables"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "erd_relationships" ADD CONSTRAINT "erd_relationships_target_table_id_erd_tables_id_fk" FOREIGN KEY ("target_table_id") REFERENCES "public"."erd_tables"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "erd_relationships" ADD CONSTRAINT "erd_relationships_source_column_id_erd_columns_id_fk" FOREIGN KEY ("source_column_id") REFERENCES "public"."erd_columns"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "erd_relationships" ADD CONSTRAINT "erd_relationships_target_column_id_erd_columns_id_fk" FOREIGN KEY ("target_column_id") REFERENCES "public"."erd_columns"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "erd_tables" ADD CONSTRAINT "erd_tables_project_id_erd_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."erd_projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_erd_columns_table_id" ON "erd_columns" USING btree ("table_id");--> statement-breakpoint
CREATE INDEX "idx_projects_user_id" ON "erd_projects" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "idx_erd_relationships_source_table_id" ON "erd_relationships" USING btree ("source_table_id");--> statement-breakpoint
CREATE INDEX "idx_erd_relationships_target_table_id" ON "erd_relationships" USING btree ("target_table_id");--> statement-breakpoint
CREATE INDEX "idx_erd_tables_project_id" ON "erd_tables" USING btree ("project_id");