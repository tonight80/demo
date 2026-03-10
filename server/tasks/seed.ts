import { Courses, Orders, Status, Users } from '../database/schema';
import { db } from '../utils/db';

export default defineTask({
  meta: {
    name: 'db:seed',
    description: 'Run database seeds',
  },
  async run() {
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

    return { result: 'Database seeded and ready!' };
  },
});
