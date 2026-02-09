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

export async function insertDeckReturningId(
  deck: typeof decksTable.$inferInsert
) {
  const [row] = await db
    .insert(decksTable)
    .values(deck)
    .returning({ id: decksTable.id });
  return row;
}
