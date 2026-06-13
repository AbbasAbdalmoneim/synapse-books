CREATE TABLE public.learning_path_sections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    path_id UUID NOT NULL REFERENCES public.learning_paths(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    position INTEGER NOT NULL,
    UNIQUE (path_id, position)
);

CREATE INDEX idx_learning_path_sections_path_id ON public.learning_path_sections(path_id);

ALTER TABLE public.learning_path_sections ENABLE ROW LEVEL SECURITY;
CREATE POLICY "sections_select_all" ON public.learning_path_sections FOR SELECT USING (true);