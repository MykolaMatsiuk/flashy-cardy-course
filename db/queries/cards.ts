import { desc, eq, inArray, and } from "drizzle-orm";
import { db } from "@/lib/db";
import { cardsTable, decksTable } from "@/src/db/schema";

export async function insertCards(cards: (typeof cardsTable.$inferInsert)[]) {
  await db.insert(cardsTable).values(cards);
}

export async function listCardsByDeckId(deckId: number) {
  return db
    .select()
    .from(cardsTable)
    .where(eq(cardsTable.deckId, deckId))
    .orderBy(desc(cardsTable.updatedAt));
}

export async function getCardCountsByDeckIds(deckIds: number[]): Promise<Map<number, number>> {
  if (deckIds.length === 0) return new Map();

  const rows = await db
    .select({ deckId: cardsTable.deckId })
    .from(cardsTable)
    .where(inArray(cardsTable.deckId, deckIds));

  const counts = new Map<number, number>();
  for (const id of deckIds) counts.set(id, 0);
  for (const { deckId } of rows) {
    counts.set(deckId, (counts.get(deckId) ?? 0) + 1);
  }
  return counts;
}

export async function getCardByIdForUser(cardId: number, userId: string) {
  const result = await db
    .select({
      id: cardsTable.id,
      front: cardsTable.front,
      back: cardsTable.back,
      hint: cardsTable.hint,
      deckId: cardsTable.deckId,
    })
    .from(cardsTable)
    .innerJoin(decksTable, eq(cardsTable.deckId, decksTable.id))
    .where(and(eq(cardsTable.id, cardId), eq(decksTable.userId, userId)))
    .limit(1);

  return result[0] ?? null;
}

export async function updateCardById(
  cardId: number,
  updates: {
    front?: string;
    back?: string;
    hint?: string | null;
  },
) {
  await db
    .update(cardsTable)
    .set({ ...updates, updatedAt: new Date() })
    .where(eq(cardsTable.id, cardId));
}

export async function deleteCardById(cardId: number) {
  await db.delete(cardsTable).where(eq(cardsTable.id, cardId));
}
