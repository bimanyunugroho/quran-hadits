const pool = require("../config/database");
const logger = require("../config/logger");

const rollbackSQL = `
DROP TABLE IF EXISTS daily_verses CASCADE;
DROP TABLE IF EXISTS notes CASCADE;
DROP TABLE IF EXISTS prayer_times_cache CASCADE;
DROP TABLE IF EXISTS reading_history CASCADE;
DROP TABLE IF EXISTS bookmarks CASCADE;
DROP TABLE IF EXISTS hadiths CASCADE;
DROP TABLE IF EXISTS hadith_collections CASCADE;
DROP TABLE IF EXISTS ayahs CASCADE;
DROP TABLE IF EXISTS surahs CASCADE;
DROP TABLE IF EXISTS users CASCADE;

DROP EXTENSION IF EXISTS "uuid-ossp";
`;

async function runRollback() {
    const client = await pool.connect();
    try {
        logger.warn("Running database rollback...");
        await client.query(rollbackSQL);
        logger.warn("Rollback completed successfully!");
    } catch (err) {
        logger.error("Rollback failed:", err);
        throw err;
    } finally {
        client.release();
    }
}

module.exports = runRollback;

if (require.main === module) {
    runRollback()
        .then(() => process.exit(0))
        .catch(() => process.exit(1));
}