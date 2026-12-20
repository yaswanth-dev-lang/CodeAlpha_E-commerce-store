const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const env = require('../config/env');

async function initDatabase() {
  const schemaPath = path.resolve(__dirname, '..', '..', 'database', 'schema.sql');
  const seedPath = path.resolve(__dirname, '..', '..', 'database', 'seed.sql');

  const schemaSql = fs.readFileSync(schemaPath, 'utf8');
  const seedSql = fs.readFileSync(seedPath, 'utf8');

  const connection = await mysql.createConnection({
    host: env.db.host,
    port: env.db.port,
    user: env.db.user,
    password: env.db.password,
    multipleStatements: true,
  });

  try {
    console.log('Running database/schema.sql ...');
    await connection.query(schemaSql);
    console.log('Running database/seed.sql ...');
    await connection.query(seedSql);
    console.log('✓ Database ecommerce_db initialized and seeded successfully!');
    console.log('  Demo Customer: alex@novamart.com / Demo1234!');
    console.log('  Demo Admin:    admin@novamart.com / Admin1234!');
  } finally {
    await connection.end();
  }
}

initDatabase().catch((err) => {
  console.error('Database initialization failed:', err.message);
  process.exit(1);
});
