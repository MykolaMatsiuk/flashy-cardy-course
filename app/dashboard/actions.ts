"use server";

import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { insertDeckReturningId } from "@/db/queries";

const createDeckSchema = z.object({
  title: z.string().min(1, "Title is required").max(255, "Title is too long"),
  description: z.string().max(1024, "Description is too long").optional(),
});

type CreateDeckPayload = z.infer<typeof createDeckSchema>;

export async function createDeck(payload: CreateDeckPayload) {
  // Get authenticated user from Clerk
  const { userId } = await auth();

  if (!userId) {
    throw new Error("Unauthorized");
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
