-- Run after schema.sql or the upgrade migration in a disposable PGlite database.
-- The test rolls back its fixtures and expects auth.users(id) and auth.uid().
BEGIN;

INSERT INTO auth.users (id) VALUES
  ('10000000-0000-0000-0000-000000000001'),
  ('10000000-0000-0000-0000-000000000002');

INSERT INTO public.erd_projects (id, user_id, name) VALUES
  ('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'owner project'),
  ('20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000002', 'other user project'),
  ('20000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000001', 'owner second project');

INSERT INTO public.erd_tables (id, project_id, name) VALUES
  ('30000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', 'source'),
  ('30000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000001', 'target'),
  ('30000000-0000-0000-0000-000000000003', '20000000-0000-0000-0000-000000000002', 'foreign'),
  ('30000000-0000-0000-0000-000000000004', '20000000-0000-0000-0000-000000000003', 'owner other project');

INSERT INTO public.erd_columns (id, table_id, name, type) VALUES
  ('40000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000001', 'source_id', 'uuid'),
  ('40000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000002', 'target_id', 'uuid'),
  ('40000000-0000-0000-0000-000000000003', '30000000-0000-0000-0000-000000000003', 'foreign_id', 'uuid'),
  ('40000000-0000-0000-0000-000000000005', '30000000-0000-0000-0000-000000000004', 'owner_other_id', 'uuid');

INSERT INTO public.erd_relationships
  (id, source_table_id, target_table_id, source_column_id, target_column_id, type)
VALUES
  ('50000000-0000-0000-0000-000000000001',
   '30000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000002',
   '40000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000002', 'one-to-many'),
  -- Legacy owner-visible rows: first is repairable, second is cross-project and cannot be retained.
  ('50000000-0000-0000-0000-000000000005',
   '30000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000002',
   '40000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000001', 'one-to-many'),
  ('50000000-0000-0000-0000-000000000006',
   '30000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000004',
   '40000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000005', 'one-to-many'),
  ('50000000-0000-0000-0000-000000000007',
   '30000000-0000-0000-0000-000000000003', '30000000-0000-0000-0000-000000000003',
   '40000000-0000-0000-0000-000000000003', '40000000-0000-0000-0000-000000000003', 'one-to-one');

SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub', '10000000-0000-0000-0000-000000000001', true);

DO $$
DECLARE
  returned_id uuid;
  visible_count integer;
BEGIN
  INSERT INTO public.erd_columns (id, table_id, name, type)
  VALUES ('40000000-0000-0000-0000-000000000004', '30000000-0000-0000-0000-000000000001', 'created', 'text')
  RETURNING id INTO returned_id;
  IF returned_id <> '40000000-0000-0000-0000-000000000004' THEN
    RAISE EXCEPTION 'owner column INSERT RETURNING failed';
  END IF;

  INSERT INTO public.erd_columns (id, table_id, name, type)
  VALUES ('40000000-0000-0000-0000-000000000004', '30000000-0000-0000-0000-000000000001', 'created-updated', 'text')
  ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name
  RETURNING id INTO returned_id;
  IF returned_id <> '40000000-0000-0000-0000-000000000004' THEN
    RAISE EXCEPTION 'owner column upsert RETURNING failed';
  END IF;

  INSERT INTO public.erd_relationships
    (id, source_table_id, target_table_id, source_column_id, target_column_id, type)
  VALUES ('50000000-0000-0000-0000-000000000002',
    '30000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000002',
    '40000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000002', 'one-to-many')
  RETURNING id INTO returned_id;
  IF returned_id <> '50000000-0000-0000-0000-000000000002' THEN
    RAISE EXCEPTION 'owner relationship INSERT RETURNING failed';
  END IF;

  INSERT INTO public.erd_relationships
    (id, source_table_id, target_table_id, source_column_id, target_column_id, type)
  VALUES ('50000000-0000-0000-0000-000000000002',
    '30000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000002',
    '40000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000002', 'one-to-one')
  ON CONFLICT (id) DO UPDATE SET type = EXCLUDED.type
  RETURNING id INTO returned_id;
  IF returned_id <> '50000000-0000-0000-0000-000000000002' THEN
    RAISE EXCEPTION 'owner relationship upsert RETURNING failed';
  END IF;

  SELECT count(*) INTO visible_count FROM public.erd_columns
    WHERE id = '40000000-0000-0000-0000-000000000003';
  IF visible_count <> 0 THEN RAISE EXCEPTION 'other owner column leaked'; END IF;
  SELECT count(*) INTO visible_count FROM public.erd_relationships
    WHERE id = '50000000-0000-0000-0000-000000000001';
  IF visible_count <> 1 THEN RAISE EXCEPTION 'owner relationship is not visible'; END IF;
  SELECT count(*) INTO visible_count FROM public.erd_relationships
    WHERE id = '50000000-0000-0000-0000-000000000007';
  IF visible_count <> 0 THEN RAISE EXCEPTION 'other owner relationship leaked'; END IF;

  UPDATE public.erd_relationships
    SET target_column_id = '40000000-0000-0000-0000-000000000002'
    WHERE id = '50000000-0000-0000-0000-000000000005';
  SELECT count(*) INTO visible_count FROM public.erd_relationships
    WHERE id = '50000000-0000-0000-0000-000000000005'
      AND target_column_id = '40000000-0000-0000-0000-000000000002';
  IF visible_count <> 1 THEN RAISE EXCEPTION 'same-owner legacy relationship repair failed'; END IF;
  DELETE FROM public.erd_relationships WHERE id = '50000000-0000-0000-0000-000000000006';
  GET DIAGNOSTICS visible_count = ROW_COUNT;
  IF visible_count <> 1 THEN RAISE EXCEPTION 'expected one legacy relationship deletion'; END IF;
  SELECT count(*) INTO visible_count FROM public.erd_relationships
    WHERE id = '50000000-0000-0000-0000-000000000006';
  IF visible_count <> 0 THEN RAISE EXCEPTION 'invalid cross-project legacy relationship was not deleted'; END IF;

  BEGIN
    INSERT INTO public.erd_columns (id, table_id, name, type)
    VALUES ('40000000-0000-0000-0000-000000000006', '30000000-0000-0000-0000-000000000003', 'blocked', 'text');
    RAISE EXCEPTION 'column insert into another user table unexpectedly succeeded';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;

  BEGIN
    INSERT INTO public.erd_relationships
      (id, source_table_id, target_table_id, source_column_id, target_column_id, type)
    VALUES ('50000000-0000-0000-0000-000000000003',
      '30000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000004',
      '40000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000005', 'one-to-many');
    RAISE EXCEPTION 'cross-project relationship unexpectedly succeeded';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;

  BEGIN
    INSERT INTO public.erd_relationships
      (id, source_table_id, target_table_id, source_column_id, target_column_id, type)
    VALUES ('50000000-0000-0000-0000-000000000004',
      '30000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000002',
      '40000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000001', 'one-to-many');
    RAISE EXCEPTION 'relationship with mismatched target column unexpectedly succeeded';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
END $$;

ROLLBACK;
