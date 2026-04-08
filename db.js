const sql = require('mssql');
require('dotenv').config();

const config = {
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    server: process.env.DB_SERVER,
    pool: {
        max: 10,
        min: 0,
        idleTimeoutMillis: 30000
    },
    options: {
        encrypt: true, // required for azure
        trustServerCertificate: true // change to true for local dev / self-signed certs
    }
};

const poolPromise = new sql.ConnectionPool(config)
    .connect()
    .then(pool => {
        console.log('Connected to Azure SQL Database successfully!');
        return pool;
    })
    .catch(err => {
        console.error('\n❌ Azure Error Details:', err.message, '\n');
        console.log('Azure Database Connection Failed. Starting in Mock Mode.');
        // Don't throw if we want the app to still start in Mock Mode without DB.
        // throw err;
    });

module.exports = {
    sql, poolPromise
};
