import '../config/loadEnv.js';
import { User } from '../models/User.js';
import bcrypt from 'bcrypt';
import { supabaseAdmin } from '../config/supabase.js';

async function seedParent() {
  try {
    const args = process.argv.slice(2);
    const email = args[0] || process.env.PARENT_EMAIL;
    const password = args[1] || process.env.PARENT_PASSWORD;
    const name = args[2] || process.env.PARENT_NAME || 'Pilot Parent';

    if (!email || !password) {
      console.error('\n❌ Error: PARENT_EMAIL and PARENT_PASSWORD are required.');
      console.error('Provide them via environment variables or CLI arguments:');
      console.error('  PARENT_EMAIL=parent@example.com PARENT_PASSWORD=Secret123! npm run seed-parent\n');
      process.exit(1);
    }

    console.log('==============================================');
    console.log('👨‍👩‍👧 Gradia Minds Parent Account Provisioning');
    console.log('==============================================');
    console.log(`📧 Target Email:    ${email}`);
    console.log(`🔑 Target Password: ${'*'.repeat(Math.min(password.length, 12))}`);
    console.log(`👤 Target Name:     ${name}`);

    if (!supabaseAdmin) {
      throw new Error('Supabase admin client not initialized. Check SUPABASE_SERVICE_ROLE_KEY in .env');
    }

    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    const existingUser = await User.findByEmail(email, true);

    if (existingUser) {
      console.log(`\n⚠️  Found existing user [${existingUser.id}]`);
      console.log('🔄 Updating password and setting display name...');

      const { data, error } = await supabaseAdmin
        .from('users')
        .update({
          name,
          role: 'parent',
          password_hash: passwordHash,
          updated_at: new Date().toISOString()
        })
        .eq('email', email)
        .select();

      if (error) {
        throw new Error(`Failed to update parent user: ${error.message}`);
      }

      console.log('✅ Parent password and profile updated successfully!');
    } else {
      console.log('\n👤 Creating new parent account...');

      const { data, error } = await supabaseAdmin
        .from('users')
        .insert({
          name,
          email,
          role: 'parent',
          password_hash: passwordHash
        })
        .select();

      if (error) {
        throw new Error(`Failed to create parent user: ${error.message}`);
      }

      console.log('✅ Parent account created successfully!');
    }

    console.log('\n==============================================');
    console.log('🎉 YOU CAN NOW LOG IN AS PARENT:');
    console.log(`   URL:      http://localhost:5173/login`);
    console.log(`   Email:    ${email}`);
    console.log(`   Password: ${password}`);
    console.log('   Role:     parent (Redirects to /parent)');
    console.log('==============================================\n');

  } catch (error) {
    console.error('\n❌ Parent provisioning failed:', error.message);
    process.exit(1);
  }
}

seedParent();
