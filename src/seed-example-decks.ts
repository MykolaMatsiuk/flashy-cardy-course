import "dotenv/config";
import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import { cardsTable, decksTable } from "./db/schema";

const USER_ID = "user_39QyQTIpsQQGJ6ARSSwGikISiGX";

const sql = neon(process.env.DATABASE_URL!);
const db = drizzle({ client: sql });

const SPANISH_DECK = {
  userId: USER_ID,
  title: "English → Spanish",
  description: "Learn common English words and their Spanish translations.",
  isPublic: false,
};

const SPANISH_CARDS = [
  { front: "Hello", back: "Hola", orderIndex: 0 },
  { front: "Goodbye", back: "Adiós", orderIndex: 1 },
  { front: "Please", back: "Por favor", orderIndex: 2 },
  { front: "Thank you", back: "Gracias", orderIndex: 3 },
  { front: "Water", back: "Agua", orderIndex: 4 },
  { front: "Food", back: "Comida", orderIndex: 5 },
  { front: "House", back: "Casa", orderIndex: 6 },
  { front: "Book", back: "Libro", orderIndex: 7 },
  { front: "Friend", back: "Amigo / Amiga", orderIndex: 8 },
  { front: "Family", back: "Familia", orderIndex: 9 },
  { front: "Morning", back: "Mañana", orderIndex: 10 },
  { front: "Night", back: "Noche", orderIndex: 11 },
  { front: "Yes", back: "Sí", orderIndex: 12 },
  { front: "No", back: "No", orderIndex: 13 },
  { front: "I love you", back: "Te quiero / Te amo", orderIndex: 14 },
];

const BRITISH_HISTORY_DECK = {
  userId: USER_ID,
  title: "British History",
  description: "Key questions and answers about British history.",
  isPublic: false,
};

const BRITISH_HISTORY_CARDS = [
  {
    front: "In which year did the Battle of Hastings take place?",
    back: "1066. William the Conqueror defeated King Harold II.",
    orderIndex: 0,
  },
  {
    front: "Who signed the Magna Carta and in which year?",
    back: "King John signed it in 1215 at Runnymede.",
    orderIndex: 1,
  },
  {
    front: "Which English king had six wives?",
    back: "Henry VIII (1491–1547).",
    orderIndex: 2,
  },
  {
    front: "When did the Great Fire of London occur?",
    back: "1666. It started in a bakery on Pudding Lane.",
    orderIndex: 3,
  },
  {
    front: "Who was the first Prime Minister of Great Britain?",
    back: "Robert Walpole (1721–1742).",
    orderIndex: 4,
  },
  {
    front: "In which year did the Act of Union unite England and Scotland?",
    back: "1707. The Kingdom of Great Britain was formed.",
    orderIndex: 5,
  },
  {
    front: "Which queen reigned during the Spanish Armada?",
    back: "Elizabeth I. The Armada was defeated in 1588.",
    orderIndex: 6,
  },
  {
    front: "When did the British Empire abolish the slave trade?",
    back: "1807. The Slave Trade Act outlawed the trade in the British Empire.",
    orderIndex: 7,
  },
  {
    front: "Who was the British monarch during most of World War II?",
    back: "George VI (1936–1952).",
    orderIndex: 8,
  },
  {
    front: "In which year did the United Kingdom join the European Economic Community?",
    back: "1973. It left in 2020 (Brexit).",
    orderIndex: 9,
  },
  {
    front: "What was the Wars of the Roses?",
    back: "A series of civil wars (1455–1487) between the House of Lancaster and the House of York.",
    orderIndex: 10,
  },
  {
    front: "Who was the British Prime Minister during the Battle of Britain?",
    back: "Winston Churchill (1940–1945).",
    orderIndex: 11,
  },
  {
    front: "When did women in the UK first get the right to vote?",
    back: "1918 for women over 30; full equality with men in 1928.",
    orderIndex: 12,
  },
  {
    front: "Which English king was forced to sign the Petition of Right in 1628?",
    back: "Charles I.",
    orderIndex: 13,
  },
  {
    front: "When did the Industrial Revolution broadly begin in Britain?",
    back: "Mid-to-late 18th century (around 1760s–1780s).",
    orderIndex: 14,
  },
];

async function seed() {
  console.log("Seeding example decks for FlashyCardyCourse...");

  const [spanishDeck] = await db
    .insert(decksTable)
    .values(SPANISH_DECK)
    .returning({ id: decksTable.id });

  if (!spanishDeck) throw new Error("Failed to insert Spanish deck");
  console.log("Created deck: English → Spanish (id:", spanishDeck.id, ")");

  await db.insert(cardsTable).values(
    SPANISH_CARDS.map(c => ({
      deckId: spanishDeck.id,
      front: c.front,
      back: c.back,
      orderIndex: c.orderIndex,
    })),
  );
  console.log("Inserted", SPANISH_CARDS.length, "Spanish cards.");

  const [historyDeck] = await db
    .insert(decksTable)
    .values(BRITISH_HISTORY_DECK)
    .returning({ id: decksTable.id });

  if (!historyDeck) throw new Error("Failed to insert British History deck");
  console.log("Created deck: British History (id:", historyDeck.id, ")");

  await db.insert(cardsTable).values(
    BRITISH_HISTORY_CARDS.map(c => ({
      deckId: historyDeck.id,
      front: c.front,
      back: c.back,
      orderIndex: c.orderIndex,
    })),
  );
  console.log("Inserted", BRITISH_HISTORY_CARDS.length, "British History cards.");

  console.log(
    "Done. 2 decks and",
    SPANISH_CARDS.length + BRITISH_HISTORY_CARDS.length,
    "cards created.",
  );
}

seed().catch(err => {
  console.error("Seed failed:", err);
  process.exit(1);
});
