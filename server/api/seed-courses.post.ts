import { Courses } from '../database/schema';
import { db } from '../utils/db';

const TZ_COURSES = [
  'Основы алгоритмизации и программирования',
  'Основы веб-дизайна',
  'Основы проектирования баз данных',
];

export default defineEventHandler(async () => {
  const existing = await db.select().from(Courses);
  if (existing.length > 0) {
    return { message: 'Courses already seeded', count: existing.length };
  }

  const inserted = await db.insert(Courses).values(
    TZ_COURSES.map((name) => ({ course_name: name }))
  ).returning();

  return { message: 'Courses seeded successfully', count: inserted.length };
});
