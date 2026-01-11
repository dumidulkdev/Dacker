import { NavLink } from "react-router-dom";

const navItems = [
  { label: "Dashboard", to: "/" },
  { label: "Images", to: "/images" },
  { label: "Containers", to: "/containers" }
];

export default function Sidebar() {
  return (
    <aside className="bg-white border-r border-slate-200 px-6 py-8 flex flex-col gap-8">
      <div className="flex items-center gap-3">
        <span className="bg-slate-900 text-white font-bold rounded-xl px-3 py-2">
          D
        </span>
        <div>
          <div className="text-lg font-semibold">Dacker</div>
          <div className="text-xs text-slate-500">Docker command center</div>
        </div>
      </div>
      <nav className="flex flex-col gap-2">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `px-4 py-2 rounded-xl border transition ${
                isActive
                  ? "text-slate-900 bg-blue-50 border-blue-200"
                  : "text-slate-600 border-transparent hover:text-slate-900 hover:border-slate-200"
              }`
            }
            end={item.to === "/"}
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="mt-auto text-xs text-slate-400">Local socket access required</div>
    </aside>
  );
}
