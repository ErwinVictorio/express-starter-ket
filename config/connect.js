/**
 * @file db.js
 * @description SQL Server helper with connection pooling, parameterized queries, 
 *              and sample usage documentation.
 */

import sql from 'mssql';
import dotenv from 'dotenv';

dotenv.config(); // Load environment variables from .env

// -----------------------------
// SQL Server Configuration
// -----------------------------
const config = {
  server: process.env.DB_SERVER,       // e.g., 'localhost'
  database: process.env.DB_NAME,       // e.g., 'TestDB'
  user: process.env.DB_USER,           // e.g., 'sa'
  password: process.env.DB_PASSWORD,   // your DB password
  options: {
    encrypt: false,                    // true if using Azure
    trustServerCertificate: true,      // true if self-signed certificate
  },
};

// Connection pool
let pool;

/**
 * Get or create a reusable SQL pool connection
 * @returns {Promise<sql.ConnectionPool>}
 */
async function getPool() {
  if (pool) return pool; // reuse existing connection

  try {
    pool = await sql.connect(config);
    console.log(' Connected to SQL Server');
    return pool;
  } catch (err) {
    console.error('SQL connection error:', err);
    throw err;
  }
}

/**
 * Execute a query and return recordset
 * @param {string} query - SQL query string
 * @param {Object} [params] - Optional parameters: { paramName: value }
 * @returns {Promise<Array>} - Array of rows
 */
export async function executeRecordSet(query, params = {}) {
  try {
    const pool = await getPool();
    const request = pool.request();

    // Add query parameters if provided
    for (const [key, value] of Object.entries(params)) {
      request.input(key, value);
    }

    const result = await request.query(query);
    return result.recordset;
  } catch (err) {
    console.error(' Query execution error:', err);
    throw err;
  }
}

/**
 * Execute a query without returning data
 * @param {string} query - SQL query string
 * @param {Object} [params] - Optional parameters
 * @returns {Promise<Object>} - Status message
 */
export async function executeQuery(query, params = {}) {
  try {
    const pool = await getPool();
    const request = pool.request();

    for (const [key, value] of Object.entries(params)) {
      request.input(key, value);
    }

    await request.query(query);
    return { status: 'ok', message: 'Query executed successfully.' };
  } catch (err) {
    console.error('❌ Query execution error:', err);
    throw err;
  }
}













// -----------------------------
// Sample Usage
// -----------------------------
/**
 * 1️⃣ Fetch all users
 * const users = await executeRecordSet('SELECT * FROM Users');
 */

/**
 * 2️⃣ Fetch user by ID
 * const user = await executeRecordSet(
 *   'SELECT * FROM Users WHERE Id = @Id',
 *   { Id: 1 }
 * );
 */

/**
 * 3️⃣ Insert a new user
 * const result = await executeQuery(
 *   'INSERT INTO Users (Name, Email) VALUES (@Name, @Email)',
 *   { Name: 'John', Email: 'john@test.com' }
 * );
 */

/**
 * 4️⃣ Update user email
 * const result = await executeQuery(
 *   'UPDATE Users SET Email = @Email WHERE Id = @Id',
 *   { Email: 'newemail@test.com', Id: 1 }
 * );
 */

/**
 * 5️⃣ Delete a user
 * const result = await executeQuery(
 *   'DELETE FROM Users WHERE Id = @Id',
 *   { Id: 1 }
 * );
 */
