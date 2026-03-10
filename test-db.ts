import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as dotenv from 'dotenv';
import { Users } from './server/database/schema';
dotenv.config();

const client = postgres(process.env.DATABASE_URL!);
const db = drizzle(client);

async function checkUsers() {
  const users = await db.select().from(Users);
  console.log('Users in DB:', users);
  process.exit(0);
}
checkUsers();
