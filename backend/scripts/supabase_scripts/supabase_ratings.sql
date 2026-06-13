-- 1. Add average columns to existing books table
ALTER TABLE public.books 
ADD COLUMN IF NOT EXISTS avg_rating NUMERIC(3,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS total_ratings INTEGER DEFAULT 0;

-- 2. Create the book_ratings table
CREATE TABLE IF NOT EXISTS public.book_ratings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    book_id UUID NOT NULL REFERENCES public.books(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(book_id, user_id) -- Ensures 1 rating per user per book
);

-- 3. Enable RLS (Row Level Security)
ALTER TABLE public.book_ratings ENABLE ROW LEVEL SECURITY;

-- 4. RLS Policies for book_ratings
-- Users can see all ratings
CREATE POLICY "Anyone can view ratings" 
ON public.book_ratings FOR SELECT 
USING (true);

-- Users can insert their own rating
CREATE POLICY "Users can insert own rating" 
ON public.book_ratings FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Users can update their own rating
CREATE POLICY "Users can update own rating" 
ON public.book_ratings FOR UPDATE 
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Users can delete their own rating
CREATE POLICY "Users can delete own rating" 
ON public.book_ratings FOR DELETE 
USING (auth.uid() = user_id);

-- 5. Create function to recalculate average rating
CREATE OR REPLACE FUNCTION public.update_book_rating_stats()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' OR TG_OP = 'UPDATE' THEN
    UPDATE public.books
    SET 
      avg_rating = (
        SELECT ROUND(AVG(rating)::numeric, 2) 
        FROM public.book_ratings 
        WHERE book_id = NEW.book_id
      ),
      total_ratings = (
        SELECT COUNT(*) 
        FROM public.book_ratings 
        WHERE book_id = NEW.book_id
      )
    WHERE id = NEW.book_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.books
    SET 
      avg_rating = COALESCE((
        SELECT ROUND(AVG(rating)::numeric, 2) 
        FROM public.book_ratings 
        WHERE book_id = OLD.book_id
      ), 0),
      total_ratings = (
        SELECT COUNT(*) 
        FROM public.book_ratings 
        WHERE book_id = OLD.book_id
      )
    WHERE id = OLD.book_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 6. Create trigger to run the function automatically
DROP TRIGGER IF EXISTS on_rating_change ON public.book_ratings;
CREATE TRIGGER on_rating_change
AFTER INSERT OR UPDATE OR DELETE ON public.book_ratings
FOR EACH ROW EXECUTE FUNCTION public.update_book_rating_stats();
