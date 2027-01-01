CREATE OR REPLACE FUNCTION public.update_updated_at_column() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;
--> statement-breakpoint
CREATE TRIGGER update_erd_projects_updated_at BEFORE UPDATE ON public.erd_projects FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
--> statement-breakpoint
CREATE TRIGGER update_erd_tables_updated_at BEFORE UPDATE ON public.erd_tables FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
--> statement-breakpoint
CREATE TRIGGER update_erd_columns_updated_at BEFORE UPDATE ON public.erd_columns FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
--> statement-breakpoint
CREATE TRIGGER update_erd_relationships_updated_at BEFORE UPDATE ON public.erd_relationships FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
--> statement-breakpoint
CREATE POLICY "Users can create tables in their projects" ON "public"."erd_tables" FOR INSERT WITH CHECK ((EXISTS ( SELECT 1
   FROM "public"."erd_projects"
  WHERE (("erd_projects"."id" = "erd_tables"."project_id") AND ("erd_projects"."user_id" = "auth"."uid"())))));
--> statement-breakpoint
CREATE POLICY "Users can create their own projects" ON "public"."erd_projects" FOR INSERT WITH CHECK (("auth"."uid"() = "user_id"));
--> statement-breakpoint
CREATE POLICY "Users can delete tables in their projects" ON "public"."erd_tables" FOR DELETE USING ((EXISTS ( SELECT 1
   FROM "public"."erd_projects"
  WHERE (("erd_projects"."id" = "erd_tables"."project_id") AND ("erd_projects"."user_id" = "auth"."uid"())))));
--> statement-breakpoint
CREATE POLICY "Users can delete their own projects" ON "public"."erd_projects" FOR DELETE USING (("auth"."uid"() = "user_id"));
--> statement-breakpoint
CREATE POLICY "Users can update tables in their projects" ON "public"."erd_tables" FOR UPDATE USING ((EXISTS ( SELECT 1
   FROM "public"."erd_projects"
  WHERE (("erd_projects"."id" = "erd_tables"."project_id") AND ("erd_projects"."user_id" = "auth"."uid"())))));
--> statement-breakpoint
CREATE POLICY "Users can update their own projects" ON "public"."erd_projects" FOR UPDATE USING (("auth"."uid"() = "user_id"));
--> statement-breakpoint
CREATE POLICY "Users can view tables in their projects" ON "public"."erd_tables" FOR SELECT USING ((EXISTS ( SELECT 1
   FROM "public"."erd_projects"
  WHERE (("erd_projects"."id" = "erd_tables"."project_id") AND ("erd_projects"."user_id" = "auth"."uid"())))));
--> statement-breakpoint
CREATE POLICY "Users can view their own projects" ON "public"."erd_projects" FOR SELECT USING (("auth"."uid"() = "user_id"));
--> statement-breakpoint
CREATE POLICY "Users can manage columns in their tables" ON "public"."erd_columns" FOR ALL TO "authenticated"
USING (EXISTS (
  SELECT 1 FROM "public"."erd_tables" AS owned_table
  WHERE owned_table."id" = "erd_columns"."table_id"
))
WITH CHECK (EXISTS (
  SELECT 1 FROM "public"."erd_tables" AS owned_table
  WHERE owned_table."id" = "erd_columns"."table_id"
));
--> statement-breakpoint
CREATE POLICY "Users can manage relationships in their project" ON "public"."erd_relationships" FOR ALL TO "authenticated"
USING (
  EXISTS (SELECT 1 FROM "public"."erd_tables" AS source_table
    WHERE source_table."id" = "erd_relationships"."source_table_id")
  AND EXISTS (SELECT 1 FROM "public"."erd_tables" AS target_table
    WHERE target_table."id" = "erd_relationships"."target_table_id")
  AND EXISTS (SELECT 1 FROM "public"."erd_columns" AS source_column
    WHERE source_column."id" = "erd_relationships"."source_column_id")
  AND EXISTS (SELECT 1 FROM "public"."erd_columns" AS target_column
    WHERE target_column."id" = "erd_relationships"."target_column_id")
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM "public"."erd_tables" AS source_table
    JOIN "public"."erd_tables" AS target_table
      ON target_table."id" = "erd_relationships"."target_table_id"
    JOIN "public"."erd_columns" AS source_column
      ON source_column."id" = "erd_relationships"."source_column_id"
    JOIN "public"."erd_columns" AS target_column
      ON target_column."id" = "erd_relationships"."target_column_id"
    WHERE source_table."id" = "erd_relationships"."source_table_id"
      AND source_table."project_id" = target_table."project_id"
      AND source_column."table_id" = "erd_relationships"."source_table_id"
      AND target_column."table_id" = "erd_relationships"."target_table_id"
  )
);
--> statement-breakpoint
ALTER TABLE "public"."erd_projects" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "public"."erd_tables" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "public"."erd_columns" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "public"."erd_relationships" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
REVOKE ALL ON public.erd_projects, public.erd_tables, public.erd_columns, public.erd_relationships FROM PUBLIC, anon, authenticated;
--> statement-breakpoint
GRANT SELECT, INSERT, UPDATE, DELETE ON public.erd_projects, public.erd_tables, public.erd_columns, public.erd_relationships TO authenticated;
--> statement-breakpoint
GRANT ALL ON public.erd_projects, public.erd_tables, public.erd_columns, public.erd_relationships TO service_role;
--> statement-breakpoint
ALTER PUBLICATION supabase_realtime ADD TABLE public.erd_projects, public.erd_tables, public.erd_columns, public.erd_relationships;
