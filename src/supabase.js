import { createClient } from '@supabase/supabase-js';

// Reemplaza con los datos que copiaste
const supabaseUrl = 'https://blugqswhczwigmmjkllk.supabase.co';
const supabaseKey = 'sb_publishable_RJuJ0hGy_WUHaZjgUEEYHQ_x6t7CAcm';

export const supabase = createClient(supabaseUrl, supabaseKey);
