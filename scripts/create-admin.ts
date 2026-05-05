import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import * as path from 'path';

// Load .env file manually
const envPath = path.join(process.cwd(), '.env');
const envContent = fs.readFileSync(envPath, 'utf-8');
const envVars: Record<string, string> = {};

envContent.split('\n').forEach(line => {
  const match = line.match(/^([^=]+)=(.*)$/);
  if (match) {
    const key = match[1].trim();
    const value = match[2].trim().replace(/^["']|["']$/g, '');
    envVars[key] = value;
  }
});

const supabaseUrl = envVars.VITE_SUPABASE_URL;
const supabaseAnonKey = envVars.VITE_SUPABASE_ANON_KEY;
const supabaseServiceKey = envVars.SUPABASE_SERVICE_KEY;

if (!supabaseUrl || !supabaseAnonKey || !supabaseServiceKey) {
  console.error('Missing required environment variables');
  console.error('VITE_SUPABASE_URL:', !!supabaseUrl);
  console.error('VITE_SUPABASE_ANON_KEY:', !!supabaseAnonKey);
  console.error('SUPABASE_SERVICE_KEY:', !!supabaseServiceKey);
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);
const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

async function createAdminAccount() {
  const username = 'admin';
  const password = 'Admin@2026!Secure#RPG$Quest%789';
  const email = `${username}@miaoda.com`;

  console.log('Creating admin account...');
  console.log('Username:', username);
  console.log('Password:', password);

  try {
    // Step 1: Register the account (triggers handle_new_user)
    const { data: authData, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
    });

    if (signUpError) {
      console.error('Error during signup:', signUpError);
      return;
    }

    if (!authData.user) {
      console.error('No user data returned from signup');
      return;
    }

    console.log('User created with ID:', authData.user.id);

    // Step 2: Update role to admin using service role key
    const { error: updateError } = await supabaseAdmin
      .from('profiles')
      .update({ role: 'admin' })
      .eq('id', authData.user.id);

    if (updateError) {
      console.error('Error updating role:', updateError);
      return;
    }

    console.log('✅ Admin account created successfully!');
    console.log('');
    console.log('='.repeat(50));
    console.log('ADMIN CREDENTIALS:');
    console.log('Username:', username);
    console.log('Password:', password);
    console.log('='.repeat(50));
    console.log('');
    console.log('Please save these credentials securely.');
  } catch (error) {
    console.error('Unexpected error:', error);
  }
}

createAdminAccount();
