import { PricingTable } from '@clerk/nextjs';

export default function PricingPage() {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-4xl">
        <div className="text-center">
          <h1 className="text-3xl font-semibold tracking-tight text-zinc-50 sm:text-4xl">
            Pricing
          </h1>
          <p className="mt-4 text-lg text-zinc-400">
            Choose the plan that&apos;s right for you. Upgrade or downgrade at any time.
          </p>
        </div>

        <div className="mt-12">
          <PricingTable />
        </div>
      </div>
    </div>
  );
}
