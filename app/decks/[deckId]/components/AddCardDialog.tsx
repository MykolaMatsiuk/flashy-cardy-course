"use client";

import { useState, type SubmitEvent } from "react";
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
import { createCard } from "@/app/decks/[deckId]/actions";
import { Plus } from "lucide-react";

type AddCardDialogProps = {
  deckId: number;
};

type CardFormData = {
  front: string;
  back: string;
  hint?: string;
};

export function AddCardDialog({ deckId }: AddCardDialogProps) {
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState<CardFormData>({
    front: "",
    back: "",
    hint: "",
  });

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      await createCard({
        deckId,
        front: formData.front,
        back: formData.back,
        hint: formData.hint || undefined,
      });

      // Reset form and close dialog on success
      setFormData({ front: "", back: "", hint: "" });
      setOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add card");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Add Card
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[525px]">
        <DialogHeader>
          <DialogTitle>Add New Card</DialogTitle>
          <DialogDescription>
            Create a new flashcard for this deck. Fill in the front and back of the card.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="front">
                Front <span className="text-red-500">*</span>
              </Label>
              <Textarea
                id="front"
                placeholder="Enter the question or term..."
                required
                className="resize-none"
                rows={3}
                value={formData.front}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, front: e.target.value }))
                }
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="back">
                Back <span className="text-red-500">*</span>
              </Label>
              <Textarea
                id="back"
                placeholder="Enter the answer or definition..."
                required
                className="resize-none"
                rows={3}
                value={formData.back}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, back: e.target.value }))
                }
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="hint">Hint (optional)</Label>
              <Input
                id="hint"
                placeholder="Enter a hint..."
                value={formData.hint}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, hint: e.target.value }))
                }
              />
            </div>
            {error && (
              <div className="text-sm text-red-500 bg-red-50 dark:bg-red-950/30 p-3 rounded-md">
                {error}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Adding..." : "Add Card"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
