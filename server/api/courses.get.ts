import { asc } from 'drizzle-orm';
import { Courses } from '../database/schema';
import { db } from '../utils/db';

const TZ_COURSES = [
  'Основы алгоритмизации и программирования',
  'Основы веб-дизайна',
  'Основы проектирования баз данных',
];

export default defineEventHandler(async () => {
  // Авто-сид: если курсов нет — добавляем автоматически
  const existing = await db.select().from(Courses);
  if (existing.length === 0) {
    await db.insert(Courses).values(
      TZ_COURSES.map((name) => ({ course_name: name }))
    );
  }

  // Возвращаем актуальный список (отсортированный по алфавиту)
  return db.select().from(Courses).orderBy(asc(Courses.course_name));
});
