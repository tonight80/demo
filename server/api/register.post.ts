import { Users } from '../database/schema';
import { db } from '../utils/db';

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const { login, pass, First_name, Last_name, Surname, Phone, Email } = body;

  if (!login || !pass || !First_name || !Last_name || !Email) {
    throw createError({ statusCode: 400, statusMessage: 'Missing required fields' });
  }

  try {
    const [user] = await db.insert(Users).values({
      login,
      pass,
      first_name: First_name,
      last_name: Last_name,
      surname: Surname,
      phone: Phone,
      email: Email,
    }).returning();

    return { success: true, user };
  } catch (error: any) {
    if (error.code === '23505') {
      throw createError({
        statusCode: 409,
        statusMessage: 'User with this login or email already exists',
      });
    }

    console.error('Registration Error:', error);
    throw createError({
      statusCode: 500,
      statusMessage: 'Internal server error during registration',
    });
  }
});
