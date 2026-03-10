import { eq } from 'drizzle-orm';
import { Orders } from '../../database/schema';
import { db } from '../../utils/db';

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const { id_order, id_status } = body;

  if (!id_order || !id_status) {
    throw createError({ statusCode: 400, statusMessage: 'Missing id_order or id_status' });
  }

  const updated = await db
    .update(Orders)
    .set({ id_status: parseInt(id_status) })
    .where(eq(Orders.id_order, parseInt(id_order)))
    .returning();

  if (!updated.length) {
    throw createError({ statusCode: 404, statusMessage: 'Order not found' });
  }

  return { success: true, order: updated[0] };
});
