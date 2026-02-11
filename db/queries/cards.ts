import { desc, eq, inArray, and } from "drizzle-orm";
import { db } from "@/lib/db";
import { cardsTable, decksTable } from "@/src/db/schema";

export async function insertCards(
  cards: (typeof cardsTable.$inferInsert)[],
  userId: string
) {
  // Verify all cards belong to decks owned by the user
  const deckIds = [...new Set(cards.map((c) => c.deckId))];
  const decks = await db
    .select({ id: decksTable.id })
    .from(decksTable)
    .where(and(inArray(decksTable.id, deckIds), eq(decksTable.userId, userId)));

  if (decks.length !== deckIds.length) {
    throw new Error("Cannot insert cards: user does not own all target decks");
  }

  await db.insert(cardsTable).values(cards);
}

export async function listCardsByDeckId(deckId: number, userId: string) {
  // Verify deck ownership first
  const deck = await db
    .select({ id: decksTable.id })
    .from(decksTable)
    .where(and(eq(decksTable.id, deckId), eq(decksTable.userId, userId)))
    .limit(1);

  if (deck.length === 0) {
    throw new Error("Cannot list cards: deck not found or access denied");
  }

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
  userId: string,
  updates: {
    front?: string;
    back?: string;
    hint?: string | null;
  },
) {
  // First verify the card belongs to a deck owned by the user
  const cardCheck = await db
    .select({ id: cardsTable.id })
    .from(cardsTable)
    .innerJoin(decksTable, eq(cardsTable.deckId, decksTable.id))
    .where(and(eq(cardsTable.id, cardId), eq(decksTable.userId, userId)))
    .limit(1);

  if (cardCheck.length === 0) {
    throw new Error("Cannot update card: card not found or access denied");
  }

  // Now perform the update
  return db
    .update(cardsTable)
    .set({ ...updates, updatedAt: new Date() })
    .where(eq(cardsTable.id, cardId));
}

export async function deleteCardById(cardId: number, userId: string) {
  // First verify the card belongs to a deck owned by the user
  const cardCheck = await db
    .select({ id: cardsTable.id })
    .from(cardsTable)
    .innerJoin(decksTable, eq(cardsTable.deckId, decksTable.id))
    .where(and(eq(cardsTable.id, cardId), eq(decksTable.userId, userId)))
    .limit(1);

  if (cardCheck.length === 0) {
    throw new Error("Cannot delete card: card not found or access denied");
  }

  // Now perform the delete
  return db.delete(cardsTable).where(eq(cardsTable.id, cardId));
}
