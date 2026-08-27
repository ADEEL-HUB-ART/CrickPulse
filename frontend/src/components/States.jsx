export function LoadingState({ label = "Loading" }) {
  return (
    <div className="flex items-center gap-3 py-16 justify-center text-sage">
      <span className="w-2 h-2 rounded-full bg-flood animate-pulse" />
      <span className="w-2 h-2 rounded-full bg-flood animate-pulse [animation-delay:0.2s]" />
      <span className="w-2 h-2 rounded-full bg-flood animate-pulse [animation-delay:0.4s]" />
      <span className="ml-2 text-sm font-medium tracking-wide">{label}…</span>
    </div>
  );
}

export function ErrorState({ message = "Couldn't load this data.", onRetry }) {
  return (
    <div className="panel py-10 px-6 text-center">
      <p className="text-chalk font-medium mb-1">Something went wrong</p>
      <p className="text-sage text-sm mb-4">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="pill bg-flood/15 text-flood hover:bg-flood/25 transition-colors"
        >
          Try again
        </button>
      )}
    </div>
  );
}

export function EmptyState({ message = "Nothing here yet." }) {
  return (
    <div className="py-16 text-center text-sage text-sm">
      {message}
    </div>
  );
}
