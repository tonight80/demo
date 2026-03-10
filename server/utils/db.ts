import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from '../database/schema';

// Connection details from env
const connectionString = process.env.DATABASE_URL!;

// Set up postgres client. { prepare: false } helps with serverless postgres integrations
const client = postgres(connectionString, { prepare: false });

// Export Drizzle database instance
export const db = drizzle(client, { schema });
