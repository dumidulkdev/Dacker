import { NavLink } from "react-router-dom";

const navItems = [
  { label: "Dashboard", to: "/", icon: "/icons/dashboard.svg" },
  { label: "Images", to: "/images", icon: "/icons/images.svg" },
  { label: "Containers", to: "/containers", icon: "/icons/containers.svg" }
];

export default function Sidebar() {
  return (
    <aside className="bg-surface border-r border-slate-200 px-6 py-8 flex flex-col gap-8">
      <div className="flex items-center gap-3">
        <span className="bg-brand text-white font-semibold rounded-xl px-3 py-2 shadow-sm">
          D
        </span>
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
            <span className="h-9 w-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center">
              <img src={item.icon} alt="" className="h-5 w-5" />
            </span>
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="mt-auto text-xs text-muted">Local socket access required</div>
    </aside>
  );
}
