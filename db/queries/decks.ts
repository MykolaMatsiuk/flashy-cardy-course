import { desc, eq, and } from "drizzle-orm";
import { db } from "@/lib/db";
import { decksTable } from "@/src/db/schema";

export async function listDecksByUserId(userId: string) {
  return db
    .select()
    .from(decksTable)
    .where(eq(decksTable.userId, userId))
    .orderBy(desc(decksTable.updatedAt));
}

export async function getDeckByIdForUser(deckId: number, userId: string) {
  const [deck] = await db
    .select()
    .from(decksTable)
    .where(and(eq(decksTable.id, deckId), eq(decksTable.userId, userId)))
    .limit(1);

  return deck ?? null;
}

export async function insertDeckReturningId(
  deck: typeof decksTable.$inferInsert
) {
  const [row] = await db
    .insert(decksTable)
    .values(deck)
    .returning({ id: decksTable.id });
  return row;
}

export async function updateDeckById(
  deckId: number,
  userId: string,
  updates: { title?: string; description?: string | null }
) {
  return db
    .update(decksTable)
    .set({ ...updates, updatedAt: new Date() })
    .where(and(eq(decksTable.id, deckId), eq(decksTable.userId, userId)));
}

export async function deleteDeckById(deckId: number, userId: string) {
  return db
    .delete(decksTable)
    .where(and(eq(decksTable.id, deckId), eq(decksTable.userId, userId)));
}
