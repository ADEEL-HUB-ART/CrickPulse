import { NavLink } from "react-router-dom";
import { useState } from "react";

const LINKS = [
  { to: "/", label: "Live" },
  { to: "/series", label: "Series" },
  { to: "/teams", label: "Teams" },
  { to: "/players", label: "Players" },
  { to: "/rankings", label: "Rankings" },
  { to: "/stats", label: "Top Stats" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-pitch/95 backdrop-blur border-b border-pitch-line">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          <NavLink to="/" className="flex items-center gap-2 group">
            <span className="w-8 h-8 rounded-full border-2 border-flood flex items-center justify-center">
              <span className="w-2.5 h-2.5 rounded-full bg-flood group-hover:animate-pulse" />
            </span>
            <span className="font-display text-xl tracking-wider text-chalk">
              Crick<span className="text-flood">Pulse</span>
            </span>
          </NavLink>

          <nav className="hidden md:flex items-center gap-7">
            {LINKS.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                className={({ isActive }) =>
                  `nav-link ${isActive ? "nav-link-active" : ""}`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>

          <button
            className="md:hidden text-chalk p-2"
            onClick={() => setOpen((o) => !o)}
            aria-label="Toggle menu"
          >
            <div className="w-5 space-y-1">
              <span className="block h-0.5 bg-chalk" />
              <span className="block h-0.5 bg-chalk" />
              <span className="block h-0.5 bg-chalk" />
            </div>
          </button>
        </div>

        {open && (
          <nav className="md:hidden flex flex-col gap-1 pb-4">
            {LINKS.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `nav-link px-2 py-2 rounded ${isActive ? "nav-link-active bg-pitch-panel" : ""}`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>
        )}
      </div>
    </header>
  );
}
