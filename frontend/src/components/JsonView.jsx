/**
 * Cricbuzz's exact response shape can vary slightly by plan/endpoint version.
 * Where we're confident of the shape we render a proper UI; where we're not,
 * this renders the raw response in a readable, styled way so the page is
 * still useful immediately, and you can see exactly what field names to
 * wire up next.
 */
export default function JsonView({ data, title }) {
  if (data === null || data === undefined) return null;
  return (
    <div className="panel p-4">
      {title && <p className="text-xs uppercase tracking-wider text-sage mb-2">{title}</p>}
      <pre className="text-xs leading-relaxed text-chalk/80 overflow-auto max-h-[32rem] font-score">
        {JSON.stringify(data, null, 2)}
      </pre>
    </div>
  );
}
