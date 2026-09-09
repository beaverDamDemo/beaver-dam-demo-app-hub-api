const { Client } = require('pg');
const c = new Client({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
c.connect()
  .then(() => c.query("DELETE FROM _prisma_migrations WHERE migration_name IN ('20260424211749_init','20260425134758_create_demo_portal_todo')"))
  .then((r) => {
    console.log('deleted rows:', r.rowCount);
    return c.end();
  })
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
