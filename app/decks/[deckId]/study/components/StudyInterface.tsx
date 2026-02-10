"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Shuffle, ChevronLeft, ChevronRight, RotateCw, CheckCircle, XCircle } from "lucide-react";

type CardData = {
  id: number;
  front: string;
  back: string;
  hint: string | null;
};

type CardResult = {
  cardId: number;
  correct: boolean;
};

type StudyInterfaceProps = {
  deckId: number;
  deckTitle: string;
  cards: CardData[];
};

export function StudyInterface({ deckId, deckTitle, cards }: StudyInterfaceProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [studyCards, setStudyCards] = useState(cards);
  const [results, setResults] = useState<CardResult[]>([]);

  const currentCard = studyCards[currentIndex];
  const progress = ((currentIndex + 1) / studyCards.length) * 100;
  const currentResult = results.find(r => r.cardId === currentCard.id);
  const correctCount = results.filter(r => r.correct).length;
  const incorrectCount = results.filter(r => !r.correct).length;

  const handleFlip = useCallback(() => {
    setIsFlipped(prev => !prev);
  }, []);

  const handleNext = useCallback(() => {
    if (currentIndex < studyCards.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setIsFlipped(false);
    }
  }, [currentIndex, studyCards.length]);

  const handlePrevious = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
      setIsFlipped(false);
    }
  }, [currentIndex]);

  const handleMarkCorrect = useCallback(() => {
    setResults(prev => {
      const filtered = prev.filter(r => r.cardId !== currentCard.id);
      return [...filtered, { cardId: currentCard.id, correct: true }];
    });
  }, [currentCard.id]);

  const handleMarkIncorrect = useCallback(() => {
    setResults(prev => {
      const filtered = prev.filter(r => r.cardId !== currentCard.id);
      return [...filtered, { cardId: currentCard.id, correct: false }];
    });
  }, [currentCard.id]);

  const handleShuffle = useCallback(() => {
    const shuffled = [...studyCards].sort(() => Math.random() - 0.5);
    setStudyCards(shuffled);
    setCurrentIndex(0);
    setIsFlipped(false);
    setResults([]);
  }, [studyCards]);

  const handleRestart = useCallback(() => {
    setCurrentIndex(0);
    setIsFlipped(false);
    setResults([]);
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        handleFlip();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        handleNext();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        handlePrevious();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleFlip, handleNext, handlePrevious]);

  return (
    <>
      <div className="mb-6 flex items-center justify-between gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href={`/decks/${deckId}`}>← Back to deck</Link>
        </Button>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleRestart}>
            <RotateCw className="mr-2 h-4 w-4" />
            Restart
          </Button>
          <Button variant="outline" size="sm" onClick={handleShuffle}>
            <Shuffle className="mr-2 h-4 w-4" />
            Shuffle
          </Button>
        </div>
      </div>

      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-2xl font-bold">{deckTitle}</h1>
          <div className="flex items-center gap-4">
            {results.length > 0 && (
              <div className="flex items-center gap-3 text-sm">
                <span className="flex items-center gap-1 text-green-500">
                  <CheckCircle className="h-4 w-4" />
                  {correctCount}
                </span>
                <span className="flex items-center gap-1 text-red-500">
                  <XCircle className="h-4 w-4" />
                  {incorrectCount}
                </span>
              </div>
            )}
            <span className="text-sm text-muted-foreground">
              {currentIndex + 1} / {studyCards.length}
            </span>
          </div>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      <div className="mb-8 perspective-1000">
        <div
          className={`relative w-full transition-transform duration-500 transform-style-3d cursor-pointer ${
            isFlipped ? "rotate-y-180" : ""
          }`}
          onClick={handleFlip}
          style={{
            transformStyle: "preserve-3d",
            minHeight: "400px",
          }}
        >
          {/* Front of card */}
          <Card
            className={`absolute inset-0 backface-hidden ${isFlipped ? "invisible" : "visible"}`}
            style={{
              backfaceVisibility: "hidden",
              transform: "rotateY(0deg)",
            }}
          >
            <CardContent className="flex flex-col items-center justify-center p-12 min-h-[400px]">
              <div className="text-center">
                <p className="text-3xl font-semibold mb-4">{currentCard.front}</p>
                {currentCard.hint && (
                  <p className="text-sm text-muted-foreground italic">Hint: {currentCard.hint}</p>
                )}
              </div>
              <p className="mt-8 text-xs text-muted-foreground">
                Click or press Space to reveal answer
              </p>
            </CardContent>
          </Card>

          {/* Back of card */}
          <Card
            className={`absolute inset-0 backface-hidden ${isFlipped ? "visible" : "invisible"}`}
            style={{
              backfaceVisibility: "hidden",
              transform: "rotateY(180deg)",
            }}
          >
            <CardContent className="flex flex-col items-center justify-center p-12 min-h-[400px]">
              <div className="text-center flex-1 flex flex-col items-center justify-center">
                <p className="text-sm text-muted-foreground mb-2">Answer:</p>
                <p className="text-3xl font-semibold">{currentCard.back}</p>
                
                <div className="mt-8 flex items-center gap-4">
                  <Button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleMarkIncorrect();
                    }}
                    variant={currentResult && !currentResult.correct ? "destructive" : "outline"}
                    size="lg"
                    className="min-w-[140px]"
                  >
                    <XCircle className="mr-2 h-5 w-5" />
                    Incorrect
                  </Button>
                  <Button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleMarkCorrect();
                    }}
                    variant={currentResult?.correct ? "default" : "outline"}
                    size="lg"
                    className="min-w-[140px] bg-green-600 hover:bg-green-700"
                  >
                    <CheckCircle className="mr-2 h-5 w-5" />
                    Correct
                  </Button>
                </div>
              </div>
              <p className="mt-4 text-xs text-muted-foreground">
                Click card to flip back • Mark your answer
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="flex items-center justify-between gap-4">
        <Button variant="outline" size="lg" onClick={handlePrevious} disabled={currentIndex === 0}>
          <ChevronLeft className="mr-2 h-5 w-5" />
          Previous
        </Button>

        <div className="text-sm text-muted-foreground">Use arrow keys to navigate</div>

        <Button
          variant="outline"
          size="lg"
          onClick={handleNext}
          disabled={currentIndex === studyCards.length - 1}
        >
          Next
          <ChevronRight className="ml-2 h-5 w-5" />
        </Button>
      </div>

      {results.length === studyCards.length && results.length > 0 && (
        <div className="mt-8 text-center">
          <Card className="bg-primary/5 border-primary/20">
            <CardContent className="py-6">
              <p className="text-lg font-semibold mb-4">Study Session Complete!</p>
              
              <div className="mb-6 flex items-center justify-center gap-8">
                <div className="text-center">
                  <div className="flex items-center justify-center gap-2 text-green-500 mb-1">
                    <CheckCircle className="h-6 w-6" />
                    <span className="text-3xl font-bold">{correctCount}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">Correct</p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center gap-2 text-red-500 mb-1">
                    <XCircle className="h-6 w-6" />
                    <span className="text-3xl font-bold">{incorrectCount}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">Incorrect</p>
                </div>
                <div className="text-center">
                  <p className="text-3xl font-bold mb-1">
                    {Math.round((correctCount / results.length) * 100)}%
                  </p>
                  <p className="text-sm text-muted-foreground">Accuracy</p>
                </div>
              </div>
              
              <div className="flex items-center justify-center gap-4">
                <Button onClick={handleRestart}>
                  <RotateCw className="mr-2 h-4 w-4" />
                  Study Again
                </Button>
                <Button variant="outline" asChild>
                  <Link href={`/decks/${deckId}`}>Back to Deck</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </>
  );
}
