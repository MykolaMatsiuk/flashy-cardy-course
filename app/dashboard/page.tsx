import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { listDecksByUserId, getCardCountsByDeckIds } from "@/db/queries";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { CreateDeckDialog } from "./components/CreateDeckDialog";
import { Crown, Sparkles } from "lucide-react";

export default async function DashboardPage() {
  const { userId, has } = await auth();

  if (!userId) {
    redirect("/");
  }

  const decks = await listDecksByUserId(userId);
  const deckIds = decks.map(d => d.id);
  const cardCounts = await getCardCountsByDeckIds(deckIds);

  // Check if user has the 3 deck limit (free plan)
  const hasDeckLimit = has({ feature: "3_deck_limit" });
  const deckCount = decks.length;
  const isAtLimit = hasDeckLimit && deckCount >= 3;

  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-4xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-50 sm:text-3xl">
              Dashboard
            </h1>
            <p className="mt-2 text-zinc-400">
              Welcome back. Manage your decks and study sessions from here.
            </p>
          </div>
          <CreateDeckDialog 
            isAtLimit={isAtLimit}
            deckCount={deckCount}
            hasDeckLimit={hasDeckLimit}
          />
        </div>

        {isAtLimit && (
          <Alert className="mt-6 border-amber-500/50 bg-amber-500/10">
            <Crown className="h-5 w-5 text-amber-500" />
            <AlertTitle className="text-amber-500">Deck Limit Reached</AlertTitle>
            <AlertDescription className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-zinc-300">
                You've reached the maximum of 3 decks on the free plan. Upgrade to Pro for unlimited decks and AI-powered flashcard generation.
              </span>
              <Button asChild className="shrink-0">
                <Link href="/pricing" className="gap-2">
                  <Sparkles className="h-4 w-4" />
                  Upgrade to Pro
                </Link>
              </Button>
            </AlertDescription>
          </Alert>
        )}

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {decks.length === 0 ? (
            <Card className="sm:col-span-2 lg:col-span-3">
              <CardHeader>
                <CardTitle>No decks yet</CardTitle>
                <CardDescription>
                  Create a deck to start adding flashcards and studying.
                </CardDescription>
              </CardHeader>
            </Card>
          ) : (
            decks.map(deck => (
              <Link key={deck.id} href={`/decks/${deck.id}`} className="block">
                <Card className="flex flex-col transition-colors hover:bg-zinc-800/80 cursor-pointer h-full">
                  <CardHeader>
                    <CardTitle className="line-clamp-1">{deck.title}</CardTitle>
                    {deck.description && (
                      <CardDescription className="line-clamp-2">{deck.description}</CardDescription>
                    )}
                  </CardHeader>
                  <CardFooter className="mt-auto flex items-center border-t pt-4">
                    <span className="text-sm text-muted-foreground">
                      {cardCounts.get(deck.id) ?? 0} cards
                    </span>
                  </CardFooter>
                </Card>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
