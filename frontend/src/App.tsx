import { useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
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
    <div className="min-h-screen grid lg:grid-cols-[260px_1fr] bg-[#f6f7fb]">
      <Sidebar />
      <main className="p-6 lg:p-10">
        <div className="flex items-center justify-between mb-6">
          <div className="text-xs uppercase tracking-[0.12em] text-slate-500">Admin workspace</div>
          <button
            className="px-3 py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-50"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/images" element={<Images />} />
          <Route path="/containers" element={<Containers />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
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
