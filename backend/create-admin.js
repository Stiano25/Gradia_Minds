import './config/loadEnv.js';
import { User } from './models/User.js';
import bcrypt from 'bcrypt';
import { supabaseAdmin } from './config/supabase.js';

async function createOrResetAdmin() {
  try {
    const args = process.argv.slice(2);
    const targetEmail = args[0] || process.env.ADMIN_EMAIL;
    const targetPassword = args[1] || process.env.ADMIN_PASSWORD;
    const targetName = args[2] || process.env.ADMIN_NAME || 'System Admin';

    if (!targetEmail || !targetPassword) {
      console.error('\n❌ Error: ADMIN_EMAIL and ADMIN_PASSWORD are required.');
      console.error('Provide them via environment variables:');
      console.error('  ADMIN_EMAIL=admin@example.com ADMIN_PASSWORD=StrongPassword123! npm run create-admin');
      console.error('Or as CLI arguments:');
      console.error('  node create-admin.js <email> <password> [name]\n');
      process.exit(1);
    }

    console.log('==============================================');
    console.log('🔐 Gradia Minds Admin Password Reset / Provisioning');
    console.log('==============================================');
    console.log(`📧 Target Email:    ${targetEmail}`);
    console.log(`🔑 Target Password: ${'*'.repeat(Math.min(targetPassword.length, 12))}`);

    if (!supabaseAdmin) {
      throw new Error('Supabase admin client not initialized. Check SUPABASE_SERVICE_ROLE_KEY in .env');
    }

    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(targetPassword, saltRounds);

    // Check if user already exists
    const existingUser = await User.findByEmail(targetEmail, true);

    if (existingUser) {
      console.log(`\n⚠️  Found existing user [${existingUser.id}] with role "${existingUser.role}"`);
      console.log('🔄 Updating password and ensuring role is "admin"...');

      const { data, error } = await supabaseAdmin
        .from('users')
        .update({
          password_hash: passwordHash,
          role: 'admin',
          updated_at: new Date().toISOString()
        })
        .eq('email', targetEmail)
        .select();

      if (error) {
        throw new Error(`Failed to update user: ${error.message}`);
      }

      console.log('✅ Admin password updated successfully!');
    } else {
      console.log('\n👤 User does not exist. Creating new admin account...');

      const { data, error } = await supabaseAdmin
        .from('users')
        .insert({
          name: targetName,
          email: targetEmail,
          role: 'admin',
          password_hash: passwordHash
        })
        .select();

      if (error) {
        throw new Error(`Failed to create admin user: ${error.message}`);
      }

      console.log('✅ Admin user created successfully!');
    }

    console.log('\n==============================================');
    console.log('🎉 YOU CAN NOW LOG IN WITH:');
    console.log(`   URL:      http://localhost:5173/login`);
    console.log(`   Email:    ${targetEmail}`);
    console.log('   Password: [CONFIGURED]');
    console.log('   Role:     admin (Redirects to /admin)');
    console.log('==============================================\n');

  } catch (error) {
    console.error('\n❌ Admin setup failed:', error.message);
    process.exit(1);
  }
}

createOrResetAdmin();
