/**
 * Script untuk membuat akun super admin di Supabase.
 * Jalankan sekali saja: node create-superadmin.mjs
 */

import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://jxcpqyfiloezywigztxn.supabase.co';
const SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imp4Y3BxeWZpbG9lenl3aWd6dHhuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODUyMjA2NDQsImV4cCI6MjEwMDc5NjY0NH0.4kwtG4Vem4SNsshdSOjepLhjlDVGzjDjwySbMVF_jDI';

const EMAIL = 'rezaherdiansyah24@gmail.com';
const PASSWORD = '123456';
const FULL_NAME = 'Super Admin';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function main() {
  console.log(`Membuat akun super admin: ${EMAIL}`);

  // 1. Sign up user baru
  const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
    email: EMAIL,
    password: PASSWORD,
    options: {
      data: { full_name: FULL_NAME },
    },
  });

  if (signUpError) {
    // Jika sudah ada, coba login saja
    if (signUpError.message.includes('already registered') || signUpError.message.includes('already been registered')) {
      console.log('User sudah ada, mencoba login untuk mendapatkan ID...');
    } else {
      console.error('Error saat sign up:', signUpError.message);
      process.exit(1);
    }
  }

  // 2. Login untuk mendapatkan session & user ID
  const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({
    email: EMAIL,
    password: PASSWORD,
  });

  if (loginError) {
    console.error('Error saat login:', loginError.message);
    process.exit(1);
  }

  const userId = loginData.user.id;
  console.log(`User ID: ${userId}`);

  // 3. Update role di tabel profiles menjadi super_admin
  const { error: updateError } = await supabase
    .from('profiles')
    .update({ role: 'super_admin', full_name: FULL_NAME })
    .eq('id', userId);

  if (updateError) {
    console.error('Error saat update role:', updateError.message);
    console.log('\nAlternatif: jalankan SQL ini di Supabase SQL Editor:');
    console.log(`UPDATE profiles SET role = 'super_admin' WHERE id = '${userId}';`);
    process.exit(1);
  }

  console.log('\n✅ Berhasil! Akun super admin sudah dibuat:');
  console.log(`   Email    : ${EMAIL}`);
  console.log(`   Password : ${PASSWORD}`);
  console.log(`   Role     : super_admin`);
  console.log(`   User ID  : ${userId}`);

  await supabase.auth.signOut();
}

main();
