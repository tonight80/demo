import { eq } from 'drizzle-orm';
import { Courses, Orders, Status, Users } from '../../database/schema';
import { db } from '../../utils/db';

export default defineEventHandler(async () => {
  const orders = await db
    .select({
      id_order: Orders.id_order,
      date: Orders.date,
      pay: Orders.pay,
      feedback: Orders.feedback,
      id_status: Orders.id_status,
      status_name: Status.name_status,
      id_user: Users.id_user,
      login: Users.login,
      first_name: Users.first_name,
      last_name: Users.last_name,
      email: Users.email,
      phone: Users.phone,
      course_name: Courses.course_name,
      id_cours: Orders.id_cours,
      start_date: Orders.start_date,
      payment_method: Orders.payment_method,
    })
    .from(Orders)
    .leftJoin(Users, eq(Orders.id_user, Users.id_user))
    .leftJoin(Courses, eq(Orders.id_cours, Courses.id_cours))
    .leftJoin(Status, eq(Orders.id_status, Status.id_status))
    .orderBy(Orders.date);

  return orders;
});
