import { Orders } from '../../database/schema';
import { db } from '../../utils/db';

export default defineEventHandler(async (event) => {
  const token = getCookie(event, 'auth_token');

  if (!token) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized' });
  }

  if (token === 'admin') {
    throw createError({ statusCode: 403, statusMessage: 'Admins cannot create orders' });
  }

  const userId = parseInt(token);
  if (isNaN(userId)) {
    throw createError({ statusCode: 401, statusMessage: 'Invalid user token' });
  }

  const body = await readBody(event);
  const { id_cours, start_date, payment_method } = body;

  if (!id_cours || !start_date || !payment_method) {
    throw createError({ statusCode: 400, statusMessage: 'Missing course, start date, or payment method' });
  }

  try {
    const [order] = await db.insert(Orders).values({
      id_user: userId,
      id_cours: parseInt(id_cours),
      id_status: 1, // 'Новая'
      pay: '0.00',
      start_date,
      payment_method,
    }).returning();

    return { success: true, order };
  } catch (error: any) {
    console.error('Order creation error:', error);
    throw createError({ statusCode: 500, statusMessage: 'Failed to create order' });
  }
});
