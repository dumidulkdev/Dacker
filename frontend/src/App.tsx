import { useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { FiSearch, FiUser } from "react-icons/fi";
import { changePassword, clearToken, getToken, login } from "./api";
import Sidebar from "./components/Sidebar";
import Modal from "./components/Modal";
import Dashboard from "./pages/Dashboard";
import Images from "./pages/Images";
import Containers from "./pages/Containers";
import Login from "./pages/Login";

export default function App() {
  const [token, setToken] = useState<string | null>(null);
  const [forceChange, setForceChange] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    setToken(getToken());
  }, []);

  const handleLogin = async (username: string, password: string) => {
    const data = await login(username, password);
    setToken(data.access_token);
    setForceChange(data.force_change);
  };

  const handleLogout = () => {
    clearToken();
    setToken(null);
  };

  const handlePasswordChange = async () => {
    try {
      await changePassword(newPassword, confirmPassword);
      setForceChange(false);
      setNewPassword("");
      setConfirmPassword("");
      setError(null);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  if (!token) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-[260px_1fr] bg-canvas">
      <Sidebar />
      <main className="p-6 lg:p-10 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="text-sm font-semibold text-muted">Dashboard</div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <input
                className="pl-10 pr-4 py-2 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-brand/20"
                placeholder="Search containers, images..."
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
              />
              <FiSearch className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            </div>
            <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm">
              <span className="h-7 w-7 rounded-full bg-brandSoft border border-brand/10 flex items-center justify-center text-brand">
                <FiUser className="h-4 w-4" />
              </span>
              <span className="text-muted">Admin</span>
            </div>
            <button
              className="px-3 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-sm"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>
        </div>
        <Routes>
          <Route path="/" element={<Dashboard searchQuery={searchQuery} />} />
          <Route path="/images" element={<Images searchQuery={searchQuery} />} />
          <Route path="/containers" element={<Containers searchQuery={searchQuery} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            borderRadius: "14px",
            background: "#ffffff",
            color: "#1F2340",
            border: "1px solid #E2E8F0",
            boxShadow: "0 18px 40px rgba(15,23,42,0.12)"
          },
          duration: 2600
        }}
      />
      {forceChange ? (
        <Modal title="Set a new password" onClose={() => {}}>
          <div className="space-y-3">
            <p className="text-slate-500">
              The default password is active. Please set a new admin password.
            </p>
            <label className="text-xs text-slate-500 flex flex-col gap-1">
              New password
              <input
                type="password"
                className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-200"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
              />
            </label>
            <label className="text-xs text-slate-500 flex flex-col gap-1">
              Confirm password
              <input
                type="password"
                className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-200"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
              />
            </label>
            {error ? <div className="text-red-500 text-sm">{error}</div> : null}
            <button
              className="bg-blue-600 text-white font-semibold rounded-lg px-4 py-2 hover:bg-blue-700 transition"
              onClick={handlePasswordChange}
            >
              Update password
            </button>
          </div>
        </Modal>
      ) : null}
    </div>
  );
}
