"use client";
export default function Error({ reset }: { error: Error; reset: () => void }) {
  return <div className="wrap py-32 text-center"><h1 className="text-3xl font-extrabold">Something went wrong</h1><p className="mt-3 text-slate">Please try again in a moment.</p>
    <button onClick={reset} className="mt-6 rounded-lg bg-cobalt px-5 py-3 text-sm font-medium text-white">Try again</button></div>;
}
