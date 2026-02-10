import { desc, eq } from "drizzle-orm";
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
    .where(eq(decksTable.id, deckId))
    .limit(1);

  if (!deck || deck.userId !== userId) return null;
  return deck;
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
  updates: { title?: string; description?: string | null }
) {
  return db
    .update(decksTable)
    .set({ ...updates, updatedAt: new Date() })
    .where(eq(decksTable.id, deckId));
}

export async function deleteDeckById(deckId: number) {
  return db.delete(decksTable).where(eq(decksTable.id, deckId));
}
