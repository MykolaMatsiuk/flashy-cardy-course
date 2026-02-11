import { auth } from "@clerk/nextjs/server";
import { notFound, redirect } from "next/navigation";
import { getDeckByIdForUser, listCardsByDeckId } from "@/db/queries";
import { StudyInterface } from "./components/StudyInterface";

type PageProps = {
  params: Promise<{ deckId: string }>;
};

export default async function StudyPage({ params }: PageProps) {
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

  if (cards.length === 0) {
    redirect(`/decks/${deckId}`);
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-4xl">
        <StudyInterface deckId={deckId} deckTitle={deck.title} cards={cards} />
      </div>
    </div>
  );
}
