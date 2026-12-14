"use client";
export default function AppError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const forbidden = /forbidden|permission|access/i.test(error.message);
  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
      <h1 className="text-lg font-semibold">{forbidden ? "You don't have access to this page" : "Something went wrong"}</h1>
      <p className="mt-2 text-sm text-slate-600">{forbidden ? "Ask your clinic owner or admin if you need access." : "The page could not be loaded. Your data has not been changed."}</p>
      {!forbidden && <button onClick={reset} className="mt-4 rounded-lg bg-brand-700 px-4 py-2 text-sm font-medium text-white">Try again</button>}
    </div>
  );
}
