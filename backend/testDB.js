const pool = require("./config/db");

async function testConnection() {
  try {
    const result = await pool.query("SELECT current_database(), version()");

    console.log("Database connected successfully!");
    console.log("Database:", result.rows[0].current_database);
    console.log("PostgreSQL:", result.rows[0].version);
  } catch (error) {
    console.error("Database connection failed:", error.message);
  } finally {
    await pool.end();
  }
}

testConnection();