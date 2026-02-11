"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Protect } from "@clerk/nextjs";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Sparkles } from "lucide-react";
import { generateCardsWithAI } from "@/app/decks/[deckId]/actions";

type GenerateCardsWithAIProps = {
  deckId: number;
  hasDescription: boolean;
};

function ProUserButton({ deckId, hasDescription }: GenerateCardsWithAIProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleGenerate() {
    setIsGenerating(true);
    setError(null);

    try {
      const result = await generateCardsWithAI({ deckId });
      if (result.success) {
        // Success feedback could be added here
        console.log(`Successfully generated ${result.cardsGenerated} cards`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate cards");
      console.error("Error generating cards:", err);
    } finally {
      setIsGenerating(false);
    }
  }

  // If deck doesn't have a description, show disabled button with tooltip
  if (!hasDescription) {
    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <span className="inline-block">
              <Button disabled variant="outline">
                <Sparkles className="h-4 w-4 mr-2" />
                Generate cards with AI
              </Button>
            </span>
          </TooltipTrigger>
          <TooltipContent>
            <p>Please add a description to your deck first to use AI generation.</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }

  return (
    <>
      <Button onClick={handleGenerate} disabled={isGenerating} variant="outline">
        <Sparkles className="h-4 w-4 mr-2" />
        {isGenerating ? "Generating..." : "Generate cards with AI"}
      </Button>
      {error && (
        <div className="text-sm text-red-500 mt-2">
          {error}
        </div>
      )}
    </>
  );
}

function FreeUserButton() {
  const router = useRouter();

  function handleClick() {
    router.push("/pricing");
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button onClick={handleClick} variant="outline">
            <Sparkles className="h-4 w-4 mr-2" />
            Generate cards with AI
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          <p>This is a paid feature. Upgrade to Pro to use AI generation.</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

export function GenerateCardsWithAI({ deckId, hasDescription }: GenerateCardsWithAIProps) {
  return (
    <Protect
      feature="ai_flashcard_generation"
      fallback={<FreeUserButton />}
    >
      <ProUserButton deckId={deckId} hasDescription={hasDescription} />
    </Protect>
  );
}
