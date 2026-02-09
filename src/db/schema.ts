import { boolean, integer, pgTable, timestamp, varchar } from 'drizzle-orm/pg-core';

// Decks created by a Clerk-authenticated user
export const decksTable = pgTable('decks', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  // Clerk user ID (e.g. "user_123...")
  userId: varchar({ length: 255 }).notNull(),
  title: varchar({ length: 255 }).notNull(),
  description: varchar({ length: 1024 }),
  isPublic: boolean().notNull().default(false),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

// Individual flashcards associated with a deck
export const cardsTable = pgTable('cards', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  deckId: integer()
    .notNull()
    .references(() => decksTable.id, { onDelete: 'cascade' }),
  // Front of the card, e.g. "Dog" or a question prompt
  front: varchar({ length: 512 }).notNull(),
  // Back of the card, e.g. "Anjing" or the answer
  back: varchar({ length: 512 }).notNull(),
  hint: varchar({ length: 512 }),
  orderIndex: integer().notNull().default(0),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

