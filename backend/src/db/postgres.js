import pg from 'pg';

const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.SANDBOX_DATABASE_URL,
  max: 10,
  idleTimeoutMillis: 30000,
});

export async function query(text, params = []) {
  const client = await pool.connect();
  try {
    const result = await client.query(text, params);
    return result;
  } finally {
    client.release();
  }
}

export async function getTableSchema(tableName) {
  const result = await query(
    `SELECT column_name, data_type 
     FROM information_schema.columns 
     WHERE table_schema = 'public' AND table_name = $1 
     ORDER BY ordinal_position`,
    [tableName]
  );
  return result.rows;
}

export async function getTableSample(tableName, limit = 5) {
  const safeName = tableName.replace(/[^a-zA-Z0-9_]/g, '');
  const result = await query(`SELECT * FROM "${safeName}" LIMIT $1`, [limit]);
  return result.rows;
}

export { pool };
