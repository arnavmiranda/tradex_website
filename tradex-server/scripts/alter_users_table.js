const pool = require('../src/config/database');

async function migrate() {
    console.log('Connecting to database...');
    const client = await pool.connect();
    try {
        console.log('Beginning alter users table transaction...');
        await client.query('BEGIN');

        console.log('Adding email and password_hash to users table...');
        await client.query(`
            ALTER TABLE users 
            ADD COLUMN IF NOT EXISTS email VARCHAR(255) UNIQUE,
            ADD COLUMN IF NOT EXISTS password_hash VARCHAR(255);
        `);

        // If you need to make existing users viable, you could assign mock emails here.
        // Or wait for the constraints to pass since they allow NULLs by default? 
        // Wait, the prompt says "Add columns for email (VARCHAR UNIQUE) and password_hash (VARCHAR)."
        // The default nullable is fine.

        await client.query('COMMIT');
        console.log('Migration completed successfully.');
    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Migration failed:', error);
    } finally {
        client.release();
        process.exit();
    }
}

migrate();
