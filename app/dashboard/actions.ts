"use server";

import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { insertDeckReturningId, listDecksByUserId } from "@/db/queries";

const createDeckSchema = z.object({
  title: z.string().min(1, "Title is required").max(255, "Title is too long"),
  description: z.string().max(1024, "Description is too long").optional(),
});

type CreateDeckPayload = z.infer<typeof createDeckSchema>;

export async function createDeck(payload: CreateDeckPayload) {
  // Get authenticated user from Clerk
  const { userId, has } = await auth();

  if (!userId) {
    throw new Error("Unauthorized");
  }

  // Check if user has the 3 deck limit (free plan)
  const hasDeckLimit = has({ feature: "3_deck_limit" });

  if (hasDeckLimit) {
    // Count existing decks
    const existingDecks = await listDecksByUserId(userId);
    
    if (existingDecks.length >= 3) {
      throw new Error("You've reached the maximum of 3 decks on the free plan. Upgrade to Pro for unlimited decks.");
    }
  }

  // Validate input with Zod
  const validated = createDeckSchema.parse(payload);

  // Insert deck with user ownership
  const result = await insertDeckReturningId({
    userId,
    title: validated.title,
    description: validated.description || null,
    isPublic: false,
  });

  // Redirect to the new deck page
  redirect(`/decks/${result.id}`);
}
