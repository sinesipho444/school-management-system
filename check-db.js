const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const dbPath = path.join(process.env.APPDATA || process.env.HOME, "mbowaadmin", "mbowa.db");

console.log("Trying database path:", dbPath);

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error("Database connection error:", err.message);
    console.log("\nCheck your Electron app console for the actual database path");
    process.exit(1);
  } else {
    console.log("Database connected!\n");
    
    db.all("PRAGMA table_info(students)", (err, columns) => {
      if (err) {
        console.error("Error:", err);
      } else {
        console.log(`Total columns in 'students' table: ${columns.length}\n`);
        console.log("Column list:");
        console.log("=".repeat(50));
        
        columns.forEach((col, i) => {
          console.log(`${(i + 1).toString().padStart(2)}. ${col.name.padEnd(30)} ${col.type}`);
        });
        
        console.log("\n" + "=".repeat(50));
        console.log(`Expected for INSERT: ${columns.length} columns`);
      }
      
      db.close();
      process.exit(0);
    });
  }
});
