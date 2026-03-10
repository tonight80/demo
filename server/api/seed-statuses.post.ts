import { Status } from '../database/schema';
import { db } from '../utils/db';

const TZ_STATUSES = [
  { id_status: 1, name_status: 'Новая' },
  { id_status: 2, name_status: 'Идет обучение' },
  { id_status: 3, name_status: 'Обучение завершено' },
];

export default defineEventHandler(async () => {
  const existing = await db.select().from(Status);
  if (existing.length > 0) {
    return { message: 'Statuses already seeded', count: existing.length };
  }

  const inserted = await db.insert(Status).values(TZ_STATUSES).returning();

  return { message: 'Statuses seeded successfully', count: inserted.length };
});
