import { relations } from 'drizzle-orm';
import { integer, numeric, pgTable, serial, text, timestamp, varchar } from 'drizzle-orm/pg-core';

export const Users = pgTable('User', {
  id_user: serial('id_user').primaryKey(),
  login: varchar('login', { length: 50 }).notNull().unique(), // increased from 8
  pass: varchar('pass', { length: 255 }).notNull(), // increased for future hashes, minimum 8 in validation
  first_name: varchar('first_name', { length: 50 }).notNull(),
  last_name: varchar('last_name', { length: 50 }).notNull(),
  surname: varchar('surname', { length: 50 }),
  phone: varchar('phone', { length: 20 }),
  email: varchar('email', { length: 100 }).notNull().unique(),
});

export const Courses = pgTable('courses', {
  id_cours: serial('id_cours').primaryKey(),
  course_name: varchar('course_name', { length: 255 }).notNull(),
});

export const Status = pgTable('status', {
  id_status: integer('id_status').primaryKey(),
  name_status: varchar('name_status', { length: 50 }).notNull(),
});

export const Orders = pgTable('orders', {
  id_order: serial('id_order').primaryKey(),
  date: timestamp('date', { mode: 'date' }).defaultNow().notNull(),
  id_cours: integer('id_cours').notNull().references(() => Courses.id_cours, { onDelete: 'cascade' }),
  pay: numeric('pay', { precision: 10, scale: 2 }).default('0.00').notNull(),
  id_status: integer('id_status').default(1).notNull().references(() => Status.id_status, { onDelete: 'restrict' }),
  id_user: integer('id_user').notNull().references(() => Users.id_user, { onDelete: 'cascade' }),
  feedback: text('feedback'),
  start_date: varchar('start_date', { length: 20 }), // DD.MM.YYYY
  payment_method: varchar('payment_method', { length: 50 }), // 'Наличными' | 'Переводом'
});

// Relations
export const usersRelations = relations(Users, ({ many }) => ({
  orders: many(Orders),
}));

export const coursesRelations = relations(Courses, ({ many }) => ({
  orders: many(Orders),
}));

export const statusRelations = relations(Status, ({ many }) => ({
  orders: many(Orders),
}));

export const ordersRelations = relations(Orders, ({ one }) => ({
  course: one(Courses, {
    fields: [Orders.id_cours],
    references: [Courses.id_cours],
  }),
  status: one(Status, {
    fields: [Orders.id_status],
    references: [Status.id_status],
  }),
  user: one(Users, {
    fields: [Orders.id_user],
    references: [Users.id_user],
  }),
}));
