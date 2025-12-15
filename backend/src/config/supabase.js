// 🔧 Supabase Client Configuration

const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

// Check if Supabase is properly configured
if (!supabaseUrl || !supabaseAnonKey ||
    supabaseUrl.includes('your_supabase') ||
    supabaseAnonKey.includes('your_supabase')) {
    console.error('\n❌ SUPABASE NOT CONFIGURED!\n');
    console.error('📖 Please set up your Supabase credentials:');
    console.error('   1. Go to https://supabase.com');
    console.error('   2. Create a new project');
    console.error('   3. Get credentials from Settings → API');
    console.error('   4. Update backend/.env file with real values\n');
    console.error('📘 See HOW_TO_RUN.md for detailed instructions\n');
    throw new Error('Missing or invalid Supabase credentials');
}

// Client for user operations (with RLS)
const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Admin client for service operations (bypasses RLS)
const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

module.exports = {
    supabase,
    supabaseAdmin,
};
