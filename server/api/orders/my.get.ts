import { desc, eq } from 'drizzle-orm';
import { Courses, Orders, Status } from '../../database/schema';
import { db } from '../../utils/db';

export default defineEventHandler(async (event) => {
  const token = getCookie(event, 'auth_token');

  if (!token) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized' });
  }

  if (token === 'admin') {
    throw createError({ statusCode: 403, statusMessage: 'Admins view all orders elsewhere' });
  }

  const userId = parseInt(token);
  if (isNaN(userId)) {
    throw createError({ statusCode: 401, statusMessage: 'Invalid user token' });
  }

  try {
    const userOrders = await db
      .select({
        id_order: Orders.id_order,
        date: Orders.date,
        start_date: Orders.start_date,
        payment_method: Orders.payment_method,
        feedback: Orders.feedback,
        course_name: Courses.course_name,
        status_name: Status.name_status,
        id_status: Status.id_status,
      })
      .from(Orders)
      .leftJoin(Courses, eq(Orders.id_cours, Courses.id_cours))
      .leftJoin(Status, eq(Orders.id_status, Status.id_status))
      .where(eq(Orders.id_user, userId))
      .orderBy(desc(Orders.date));

    return { success: true, orders: userOrders };
  } catch (error: any) {
    console.error('Fetch orders error:', error);
    throw createError({ statusCode: 500, statusMessage: 'Failed to fetch orders' });
  }
});
