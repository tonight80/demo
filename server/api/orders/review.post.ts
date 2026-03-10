import { and, eq } from 'drizzle-orm';
import { Orders } from '../../database/schema';
import { db } from '../../utils/db';

export default defineEventHandler(async (event) => {
  const token = getCookie(event, 'auth_token');

  if (!token || token === 'admin') {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized' });
  }

  const userId = parseInt(token);
  if (isNaN(userId)) {
    throw createError({ statusCode: 401, statusMessage: 'Invalid user token' });
  }

  const body = await readBody(event);
  const { id_order, feedback } = body;

  if (!id_order || !feedback) {
    throw createError({ statusCode: 400, statusMessage: 'Missing order id or feedback' });
  }

  try {
    // Check if the order belongs to the user and is completed (id_status = 3)
    const [existingOrder] = await db
      .select()
      .from(Orders)
      .where(and(eq(Orders.id_order, parseInt(id_order)), eq(Orders.id_user, userId)));

    if (!existingOrder) {
      throw createError({ statusCode: 404, statusMessage: 'Order not found' });
    }

    if (existingOrder.id_status !== 3) {
      throw createError({ statusCode: 403, statusMessage: 'Feedback can only be submitted for completed courses' });
    }

    await db
      .update(Orders)
      .set({ feedback })
      .where(eq(Orders.id_order, existingOrder.id_order));

    return { success: true, message: 'Feedback added' };
  } catch (error: any) {
    console.error('Feedback error:', error);
    throw createError({ statusCode: 500, statusMessage: 'Failed to submit feedback' });
  }
});
