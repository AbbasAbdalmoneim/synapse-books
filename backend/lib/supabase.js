const { createClient } = require('@supabase/supabase-js');

// Two clients:
// 1. supabase      → uses the anon key. Respects Row Level Security.
//                    Use this for anything a logged-in user does.
// 2. supabaseAdmin → uses the service role key. Bypasses RLS.
//                    Use this ONLY for trusted server-side operations
//                    (e.g. inserting books, checking badges).

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

const supabaseAdmin = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

module.exports = { supabase, supabaseAdmin };
