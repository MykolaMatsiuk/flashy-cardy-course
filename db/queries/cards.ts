import { inArray } from "drizzle-orm";
import { db } from "@/lib/db";
import { cardsTable } from "@/src/db/schema";

export async function insertCards(
  cards: (typeof cardsTable.$inferInsert)[]
) {
  await db.insert(cardsTable).values(cards);
}

export async function getCardCountsByDeckIds(
  deckIds: number[]
): Promise<Map<number, number>> {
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
