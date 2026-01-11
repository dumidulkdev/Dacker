import { NavLink } from "react-router-dom";
import { FiBox, FiGrid, FiLayers } from "react-icons/fi";

const navItems = [
  { label: "Dashboard", to: "/", icon: FiGrid },
  { label: "Images", to: "/images", icon: FiLayers },
  { label: "Containers", to: "/containers", icon: FiBox }
];

export default function Sidebar() {
  return (
    <aside className="bg-surface border-r border-slate-200 px-6 py-8 flex flex-col gap-8">
      <div className="flex items-center">
        <img src="/logo.png" alt="Dacker logo" className="h-12 object-contain" />
      </div>
      <nav className="flex flex-col gap-2">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `px-4 py-2 rounded-xl border transition flex items-center gap-3 ${
                isActive
                  ? "text-brand bg-brandSoft border-brand/20"
                  : "text-muted border-transparent hover:text-ink hover:border-slate-200"
              }`
            }
            end={item.to === "/"}
          >
            <span className="h-9 w-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-500">
              <item.icon className="h-4 w-4" />
            </span>
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="mt-auto space-y-2 text-xs text-muted">
        <div>Local socket access required</div>
        <div>
          Made by{" "}
          <a
            href="https://linktr.ee/dumidulk.dev"
            target="_blank"
            rel="noreferrer"
            className="text-brand hover:underline"
          >
            dumidulkdev
          </a>
        </div>
      </div>
    </aside>
  );
}
