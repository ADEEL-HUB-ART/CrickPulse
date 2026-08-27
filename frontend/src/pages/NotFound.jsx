import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-24 text-center">
      <p className="scoreboard text-flood text-6xl mb-4">404</p>
      <h1 className="text-2xl text-chalk mb-2">Stumped.</h1>
      <p className="text-sage mb-6">That page doesn't exist.</p>
      <Link to="/" className="pill bg-flood text-pitch font-semibold px-5 py-2 inline-flex hover:bg-flood-soft transition-colors">
        Back to live scores
      </Link>
    </div>
  );
}
