import { auth } from "@clerk/nextjs/server";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { getDeckByIdForUser, listCardsByDeckId } from "@/db/queries";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AddCardDialog } from "./components/AddCardDialog";
import { EditDeckDialog } from "./components/EditDeckDialog";
import { EditCardDialog } from "./components/EditCardDialog";
import { DeleteCardDialog } from "./components/DeleteCardDialog";
import { DeleteDeckDialog } from "./components/DeleteDeckDialog";
import { GenerateCardsWithAI } from "./components/GenerateCardsWithAI";

type PageProps = {
  params: Promise<{ deckId: string }>;
};

export default async function DeckPage({ params }: PageProps) {
  const { userId } = await auth();

  if (!userId) {
    redirect("/");
  }

  const { deckId: deckIdParam } = await params;
  const deckId = Number(deckIdParam);
  if (Number.isNaN(deckId)) {
    notFound();
  }

  const deck = await getDeckByIdForUser(deckId, userId);
  if (!deck) {
    notFound();
  }

  const cards = await listCardsByDeckId(deckId, userId);

  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-4xl">
        <div className="mb-6 flex items-center gap-4">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/dashboard">← Back to dashboard</Link>
          </Button>
        </div>

        <Card className="mb-8">
          <CardHeader>
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <CardTitle className="text-2xl">{deck.title}</CardTitle>
                {deck.description && (
                  <CardDescription className="mt-1">{deck.description}</CardDescription>
                )}
                <p className="text-sm text-muted-foreground mt-2">
                  {cards.length} card{cards.length !== 1 ? "s" : ""}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <EditDeckDialog
                  deckId={deckId}
                  currentTitle={deck.title}
                  currentDescription={deck.description}
                />
                <DeleteDeckDialog
                  deckId={deckId}
                  deckTitle={deck.title}
                  cardCount={cards.length}
                />
              </div>
            </div>
          </CardHeader>
        </Card>

        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-zinc-50">Cards</h2>
          <div className="flex items-center gap-2">
            {cards.length > 0 && (
              <Button asChild>
                <Link href={`/decks/${deckId}/study`}>Study Deck</Link>
              </Button>
            )}
            <GenerateCardsWithAI 
              deckId={deckId} 
              hasDescription={!!deck.description}
            />
            <AddCardDialog deckId={deckId} />
          </div>
        </div>
        {cards.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              No cards in this deck yet. Add cards to start studying.
            </CardContent>
          </Card>
        ) : (
          <ul className="space-y-3">
            {cards.map(card => (
              <li key={card.id}>
                <Card>
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <CardTitle className="text-base font-medium">{card.front}</CardTitle>
                        {card.hint && (
                          <CardDescription className="text-sm">{card.hint}</CardDescription>
                        )}
                      </div>
                      <div className="flex items-center gap-1">
                        <EditCardDialog
                          cardId={card.id}
                          currentFront={card.front}
                          currentBack={card.back}
                          currentHint={card.hint}
                        />
                        <DeleteCardDialog cardId={card.id} cardFront={card.front} />
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <p className="text-sm text-zinc-400">{card.back}</p>
                  </CardContent>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
