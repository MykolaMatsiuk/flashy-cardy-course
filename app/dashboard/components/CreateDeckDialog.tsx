"use client";

import { useState, type SubmitEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createDeck } from "../actions";
import { Plus, Crown } from "lucide-react";

interface CreateDeckDialogProps {
  isAtLimit: boolean;
  deckCount: number;
  hasDeckLimit: boolean;
}

export function CreateDeckDialog({ isAtLimit, deckCount, hasDeckLimit }: CreateDeckDialogProps) {
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      await createDeck({ title, description });
      // The server action redirects, but we'll also reset the form
      setTitle("");
      setDescription("");
      setOpen(false);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create deck");
      setIsSubmitting(false);
    }
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!isSubmitting) {
      setOpen(newOpen);
      if (!newOpen) {
        // Reset form when closing
        setTitle("");
        setDescription("");
        setError("");
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button size="lg" className="gap-2" disabled={isAtLimit}>
          <Plus className="h-5 w-5" />
          Create New Deck
          {hasDeckLimit && <span className="text-xs opacity-75">({deckCount}/3)</span>}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Create New Deck</DialogTitle>
            <DialogDescription>
              {isAtLimit ? (
                <span className="flex flex-col gap-2">
                  <span>You&apos;ve reached the maximum of 3 decks on the free plan.</span>
                  <Link
                    href="/pricing"
                    className="inline-flex items-center gap-1 text-primary hover:underline"
                  >
                    <Crown className="h-4 w-4" />
                    Upgrade to Pro for unlimited decks
                  </Link>
                </span>
              ) : (
                "Create a new flashcard deck. Give it a title and optional description."
              )}
            </DialogDescription>
          </DialogHeader>
          {!isAtLimit && (
            <>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="title">
                    Title <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="title"
                    placeholder="e.g., Spanish Vocabulary"
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    disabled={isSubmitting}
                    required
                    maxLength={255}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="description">Description (optional)</Label>
                  <Textarea
                    id="description"
                    placeholder="e.g., Common Spanish words and phrases for beginners"
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    disabled={isSubmitting}
                    maxLength={1024}
                    rows={3}
                  />
                </div>
                {error && (
                  <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                    {error}
                  </div>
                )}
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleOpenChange(false)}
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Creating..." : "Create Deck"}
                </Button>
              </DialogFooter>
            </>
          )}
          {isAtLimit && (
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
                Close
              </Button>
              <Button asChild>
                <Link href="/pricing">
                  <Crown className="mr-2 h-4 w-4" />
                  View Pricing
                </Link>
              </Button>
            </DialogFooter>
          )}
        </form>
      </DialogContent>
    </Dialog>
  );
}
