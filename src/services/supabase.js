// el cliente de supabase que usan todos los services.
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://flswtjcvqmfjlcatiekq.supabase.co";
const SUPABASE_KEY = "sb_publishable_FzYEHu9rwo2HK0_xzl0cFA_6khbn0Kb";

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

export default supabase;
