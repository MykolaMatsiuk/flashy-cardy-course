"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { deleteDeck } from "@/app/decks/[deckId]/actions";
import { Trash2 } from "lucide-react";

type DeleteDeckDialogProps = {
  deckId: number;
  deckTitle: string;
  cardCount: number;
};

export function DeleteDeckDialog({ deckId, deckTitle, cardCount }: DeleteDeckDialogProps) {
  const [open, setOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDelete() {
    setIsDeleting(true);
    setError(null);

    try {
      await deleteDeck({ deckId });
      // The server action will redirect to the dashboard, so no need to close the dialog
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete deck");
      setIsDeleting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm">
          <Trash2 className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[525px]">
        <DialogHeader>
          <DialogTitle>Delete Deck</DialogTitle>
          <DialogDescription>
            Are you sure you want to delete this deck? This action cannot be undone.
            {cardCount > 0 && (
              <span className="block mt-2 text-orange-600 dark:text-orange-400 font-medium">
                This will also permanently delete all {cardCount} card{cardCount !== 1 ? "s" : ""} in this deck.
              </span>
            )}
            <span className="block mt-2 font-medium text-foreground">
              &quot;{deckTitle.length > 100 ? deckTitle.substring(0, 100) + "..." : deckTitle}&quot;
            </span>
          </DialogDescription>
        </DialogHeader>
        {error && (
          <div className="text-sm text-red-500 bg-red-50 dark:bg-red-950/30 p-3 rounded-md">
            {error}
          </div>
        )}
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => setOpen(false)}
            disabled={isDeleting}
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleDelete}
            disabled={isDeleting}
            className="bg-red-600 hover:bg-red-700 focus:ring-red-600"
          >
            {isDeleting ? "Deleting..." : "Delete"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
