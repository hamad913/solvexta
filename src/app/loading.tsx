export default function Loading() {
  return <div className="wrap py-24" aria-busy="true"><div className="h-4 w-32 animate-pulse rounded bg-stone" /><div className="mt-5 h-12 w-2/3 animate-pulse rounded bg-stone" />
    <div className="mt-10 grid gap-5 md:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="h-64 animate-pulse rounded-xl bg-stone" />)}</div></div>;
}
