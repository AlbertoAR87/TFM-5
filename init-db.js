const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

const dbPath = path.resolve(__dirname, 'database', 'local.db');
const schemaPath = path.resolve(__dirname, 'database', 'schema.sql');
const seedsPath = path.resolve(__dirname, 'database', 'seeds.sql');

// Ensure the database directory exists
const dbDir = path.dirname(dbPath);
if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
}

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database:', err.message);
    } else {
        console.log('Connected to the SQLite database.');
    }
});

db.serialize(() => {
    // Run schema.sql
    const schema = fs.readFileSync(schemaPath, 'utf8');
    db.exec(schema, (err) => {
        if (err) {
            console.error('Error executing schema.sql:', err.message);
        } else {
            console.log('Schema executed successfully.');
            // Run seeds.sql after schema
            const seeds = fs.readFileSync(seedsPath, 'utf8');
            db.exec(seeds, (err) => {
                if (err) {
                    console.error('Error executing seeds.sql:', err.message);
                } else {
                    console.log('Seeds executed successfully.');
                }
                db.close((err) => {
                    if (err) {
                        console.error('Error closing database:', err.message);
                    } else {
                        console.log('Database connection closed.');
                    }
                });
            });
        }
    });
});