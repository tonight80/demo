/// <reference types="node" />
import * as dotenv from 'dotenv';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { Courses, Orders, Status, Users } from './server/database/schema';
dotenv.config();

const client = postgres(process.env.DATABASE_URL!);
const db = drizzle(client);

async function seed() {
  console.log('Clearing old data to prepare for TZ...');
  await db.delete(Orders);
  await db.delete(Courses);
  await db.delete(Status);
  await db.delete(Users);

  console.log('Inserting TZ statuses...');
  await db.insert(Status).values([
    { id_status: 1, name_status: 'Новая' },
    { id_status: 2, name_status: 'Идет обучение' },
    { id_status: 3, name_status: 'Обучение завершено' },
  ]);

  console.log('Inserting TZ courses...');
  await db.insert(Courses).values([
    { course_name: 'Основы алгоритмизации и программирования' },
    { course_name: 'Основы веб-дизайна' },
    { course_name: 'Основы проектирования баз данных' },
  ]);

  console.log('Database seeded and ready!');
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
