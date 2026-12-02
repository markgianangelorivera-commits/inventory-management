// Supabase connection settings
const SUPABASE_URL = "https://tgqcofowzxlkcmbqsbzf.supabase.co";
const SUPABASE_KEY = "sb_publishable_ojFCVl11OpLOmdPsRs2jLg_rJlJGTiZ";

// Create the connection (the "client")
// "supabase" comes from the library we will load in index.html
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);