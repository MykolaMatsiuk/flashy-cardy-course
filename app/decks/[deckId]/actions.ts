"use server";

import { auth } from "@clerk/nextjs/server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getDeckByIdForUser, updateDeckById, deleteDeckById } from "@/db/queries";
import {
  insertCards,
  getCardByIdForUser,
  updateCardById,
  deleteCardById,
} from "@/db/queries/cards";
import { generateText, Output } from "ai";
import { openai } from "@ai-sdk/openai";

// Zod schema for card creation
const createCardSchema = z.object({
  front: z.string().min(1, "Front text is required").max(512, "Front text is too long"),
  back: z.string().min(1, "Back text is required").max(512, "Back text is too long"),
  hint: z.string().max(512, "Hint text is too long").optional(),
  deckId: z.number().int().positive("Invalid deck ID"),
});

// Type inference from Zod schema
type CreateCardInput = z.infer<typeof createCardSchema>;

export async function createCard(input: CreateCardInput) {
  // Get authenticated user
  const { userId } = await auth();

  if (!userId) {
    throw new Error("Unauthorized: You must be signed in to add cards");
  }

  // Validate input with Zod
  const validatedInput = createCardSchema.parse(input);

  // Verify user owns the deck
  const deck = await getDeckByIdForUser(validatedInput.deckId, userId);

  if (!deck) {
    throw new Error("Deck not found or you don't have permission to add cards to it");
  }

  // Insert the card
  await insertCards(
    [
      {
        deckId: validatedInput.deckId,
        front: validatedInput.front,
        back: validatedInput.back,
        hint: validatedInput.hint || null,
        orderIndex: 0, // You can enhance this to get the max orderIndex + 1
      },
    ],
    userId,
  );

  // Revalidate the deck page to show the new card
  revalidatePath(`/decks/${validatedInput.deckId}`);

  return { success: true };
}

// Zod schema for deck update
const updateDeckSchema = z.object({
  deckId: z.number().int().positive("Invalid deck ID"),
  title: z.string().min(1, "Title is required").max(255, "Title is too long"),
  description: z.string().max(1024, "Description is too long").optional(),
});

// Type inference from Zod schema
type UpdateDeckInput = z.infer<typeof updateDeckSchema>;

export async function updateDeck(input: UpdateDeckInput) {
  // Get authenticated user
  const { userId } = await auth();

  if (!userId) {
    throw new Error("Unauthorized: You must be signed in to update decks");
  }

  // Validate input with Zod
  const validatedInput = updateDeckSchema.parse(input);

  // Verify user owns the deck
  const deck = await getDeckByIdForUser(validatedInput.deckId, userId);

  if (!deck) {
    throw new Error("Deck not found or you don't have permission to update it");
  }

  // Update the deck
  await updateDeckById(validatedInput.deckId, userId, {
    title: validatedInput.title,
    description: validatedInput.description || null,
  });

  // Revalidate the deck page and dashboard to show the updated deck
  revalidatePath(`/decks/${validatedInput.deckId}`);
  revalidatePath("/dashboard");

  return { success: true };
}

// Zod schema for card update
const updateCardSchema = z.object({
  cardId: z.number().int().positive("Invalid card ID"),
  front: z.string().min(1, "Front text is required").max(512, "Front text is too long"),
  back: z.string().min(1, "Back text is required").max(512, "Back text is too long"),
  hint: z.string().max(512, "Hint text is too long").optional(),
});

// Type inference from Zod schema
type UpdateCardInput = z.infer<typeof updateCardSchema>;

export async function updateCard(input: UpdateCardInput) {
  // Get authenticated user
  const { userId } = await auth();

  if (!userId) {
    throw new Error("Unauthorized: You must be signed in to update cards");
  }

  // Validate input with Zod
  const validatedInput = updateCardSchema.parse(input);

  // Verify user owns the card (through the deck)
  const card = await getCardByIdForUser(validatedInput.cardId, userId);

  if (!card) {
    throw new Error("Card not found or you don't have permission to update it");
  }

  // Update the card
  await updateCardById(validatedInput.cardId, userId, {
    front: validatedInput.front,
    back: validatedInput.back,
    hint: validatedInput.hint || null,
  });

  // Revalidate the deck page to show the updated card
  revalidatePath(`/decks/${card.deckId}`);

  return { success: true };
}

// Zod schema for card deletion
const deleteCardSchema = z.object({
  cardId: z.number().int().positive("Invalid card ID"),
});

// Type inference from Zod schema
type DeleteCardInput = z.infer<typeof deleteCardSchema>;

export async function deleteCard(input: DeleteCardInput) {
  // Get authenticated user
  const { userId } = await auth();

  if (!userId) {
    throw new Error("Unauthorized: You must be signed in to delete cards");
  }

  // Validate input with Zod
  const validatedInput = deleteCardSchema.parse(input);

  // Verify user owns the card (through the deck)
  const card = await getCardByIdForUser(validatedInput.cardId, userId);

  if (!card) {
    throw new Error("Card not found or you don't have permission to delete it");
  }

  // Delete the card
  await deleteCardById(validatedInput.cardId, userId);

  // Revalidate the deck page to remove the deleted card
  revalidatePath(`/decks/${card.deckId}`);

  return { success: true };
}

// Zod schema for deck deletion
const deleteDeckSchema = z.object({
  deckId: z.number().int().positive("Invalid deck ID"),
});

// Type inference from Zod schema
type DeleteDeckInput = z.infer<typeof deleteDeckSchema>;

export async function deleteDeck(input: DeleteDeckInput) {
  // Get authenticated user
  const { userId } = await auth();

  if (!userId) {
    throw new Error("Unauthorized: You must be signed in to delete decks");
  }

  // Validate input with Zod
  const validatedInput = deleteDeckSchema.parse(input);

  // Verify user owns the deck
  const deck = await getDeckByIdForUser(validatedInput.deckId, userId);

  if (!deck) {
    throw new Error("Deck not found or you don't have permission to delete it");
  }

  // Delete the deck (cascade delete will automatically remove all associated cards)
  await deleteDeckById(validatedInput.deckId, userId);

  // Revalidate the dashboard to remove the deleted deck
  revalidatePath("/dashboard");

  // Redirect to dashboard after successful deletion
  redirect("/dashboard");
}

// Zod schema for AI flashcard generation
const generateCardsWithAISchema = z.object({
  deckId: z.number().int().positive("Invalid deck ID"),
});

// Type inference from Zod schema
type GenerateCardsWithAIInput = z.infer<typeof generateCardsWithAISchema>;

export async function generateCardsWithAI(input: GenerateCardsWithAIInput) {
  // Get authenticated user
  const { userId, has } = await auth();

  if (!userId) {
    throw new Error("Unauthorized: You must be signed in to generate cards");
  }

  // Check for AI flashcard generation feature (pro plan only)
  if (!has({ feature: "ai_flashcard_generation" })) {
    throw new Error("AI flashcard generation requires a Pro subscription");
  }

  // Validate input with Zod
  const validatedInput = generateCardsWithAISchema.parse(input);

  // Verify user owns the deck
  const deck = await getDeckByIdForUser(validatedInput.deckId, userId);

  if (!deck) {
    throw new Error("Deck not found or you don't have permission to generate cards for it");
  }

  // Ensure deck has a description for AI generation
  if (!deck.description || deck.description.trim() === "") {
    throw new Error("Please add a description to your deck before generating cards with AI");
  }

  // Build the prompt with deck title and description
  const deckContext = deck.description
    ? `Title: ${deck.title}\nDescription: ${deck.description}`
    : `Title: ${deck.title}`;

  const prompt = `Generate exactly 20 high-quality flashcards based on the following deck information:

${deckContext}

Create educational flashcards that would help someone learn about this topic. Each flashcard should have:
- A clear, concise question or term on the front
- A detailed, informative answer on the back

Make the cards progressively cover different aspects of the topic, from basic concepts to more advanced details.`;

  // Generate flashcards with AI
  const { output } = await generateText({
    model: openai("gpt-4o"),
    output: Output.object({
      schema: z.object({
        flashcards: z.array(
          z.object({
            front: z.string(),
            back: z.string(),
          }),
        ),
      }),
    }),
    prompt,
  });

  // Prepare cards for insertion
  const cardsToInsert = output.flashcards.map((card, index) => ({
    deckId: validatedInput.deckId,
    front: card.front.substring(0, 512), // Ensure it fits within the max length
    back: card.back.substring(0, 512), // Ensure it fits within the max length
    hint: null,
    orderIndex: index,
  }));

  // Insert all generated cards
  await insertCards(cardsToInsert, userId);

  // Revalidate the deck page to show the new cards
  revalidatePath(`/decks/${validatedInput.deckId}`);

  return { success: true, cardsGenerated: cardsToInsert.length };
}
