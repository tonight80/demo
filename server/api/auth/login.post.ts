import { eq } from 'drizzle-orm';
import { Users } from '../../database/schema';
import { db } from '../../utils/db';

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const { login, pass } = body;

  if (!login || !pass) {
    throw createError({ statusCode: 400, statusMessage: 'Login and password are required' });
  }

  // Check for admin role logic
  if (login === 'Admin' && pass === 'KorNET') {
    setCookie(event, 'auth_token', 'admin', {
      path: '/',
      maxAge: 60 * 60 * 24 * 7 // 1 week
    });
    return { success: true, role: 'admin' };
  }

  // Database check for regular users
  const [user] = await db.select().from(Users).where(eq(Users.login, login));

  if (!user || user.pass !== pass) {
    throw createError({ statusCode: 401, statusMessage: 'Invalid credentials' });
  }

  setCookie(event, 'auth_token', String(user.id_user), {
    path: '/',
    maxAge: 60 * 60 * 24 * 7 // 1 week
  });

  return { success: true, role: 'user', user: { id: user.id_user, login: user.login } };
});
