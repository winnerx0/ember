BEGIN;

ALTER TABLE public.erd_columns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.erd_relationships ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.erd_columns FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.erd_columns TO authenticated;
REVOKE ALL ON TABLE public.erd_relationships FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.erd_relationships TO authenticated;

DROP POLICY IF EXISTS "Users can manage columns in their tables" ON public.erd_columns;
CREATE POLICY "Users can manage columns in their tables" ON public.erd_columns
  FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.erd_tables AS owned_table
    WHERE owned_table.id = erd_columns.table_id))
  WITH CHECK (EXISTS (SELECT 1 FROM public.erd_tables AS owned_table
    WHERE owned_table.id = erd_columns.table_id));

DROP POLICY IF EXISTS "Users can manage relationships in their project" ON public.erd_relationships;
CREATE POLICY "Users can manage relationships in their project" ON public.erd_relationships
  FOR ALL TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.erd_tables AS source_table
      WHERE source_table.id = erd_relationships.source_table_id)
    AND EXISTS (SELECT 1 FROM public.erd_tables AS target_table
      WHERE target_table.id = erd_relationships.target_table_id)
    AND EXISTS (SELECT 1 FROM public.erd_columns AS source_column
      WHERE source_column.id = erd_relationships.source_column_id)
    AND EXISTS (SELECT 1 FROM public.erd_columns AS target_column
      WHERE target_column.id = erd_relationships.target_column_id)
  )
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.erd_tables AS source_table
      JOIN public.erd_tables AS target_table
        ON target_table.id = erd_relationships.target_table_id
      JOIN public.erd_columns AS source_column
        ON source_column.id = erd_relationships.source_column_id
      JOIN public.erd_columns AS target_column
        ON target_column.id = erd_relationships.target_column_id
      WHERE source_table.id = erd_relationships.source_table_id
        AND source_table.project_id = target_table.project_id
        AND source_column.table_id = erd_relationships.source_table_id
        AND target_column.table_id = erd_relationships.target_table_id
    )
  );

COMMIT;
