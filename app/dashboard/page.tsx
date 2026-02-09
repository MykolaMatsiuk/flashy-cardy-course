import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/");
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-4xl">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-50 sm:text-3xl">
          Dashboard
        </h1>
        <p className="mt-2 text-zinc-400">
          Welcome back. Manage your decks and study sessions from here.
        </p>
      </div>
    </div>
  );
}
