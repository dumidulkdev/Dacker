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
      <div className="flex items-center gap-3">
        <div className="h-11 w-11 rounded-xl bg-brandSoft border border-brand/10 flex items-center justify-center">
          <img src="/logo.png" alt="Dacker logo" className="h-7 w-7 object-contain" />
        </div>
        <div>
          <div className="text-lg font-semibold">Dacker</div>
          <div className="text-xs text-muted">Container workspace</div>
        </div>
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
      <div className="mt-auto text-xs text-muted">Local socket access required</div>
    </aside>
  );
}
