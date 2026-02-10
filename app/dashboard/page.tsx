import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { listDecksByUserId, getCardCountsByDeckIds } from "@/db/queries";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { CreateDeckDialog } from "./components/CreateDeckDialog";

export default async function DashboardPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/");
  }

  const decks = await listDecksByUserId(userId);
  const deckIds = decks.map(d => d.id);
  const cardCounts = await getCardCountsByDeckIds(deckIds);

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
          <CreateDeckDialog />
        </div>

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
