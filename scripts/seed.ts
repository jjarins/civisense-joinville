import { getDatabase, getDatabasePath } from "../lib/db";

getDatabase();
process.stdout.write(`Banco pronto em ${getDatabasePath()}\n`);
