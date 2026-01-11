import { FormEvent, useState } from "react";

interface LoginProps {
  onLogin: (username: string, password: string) => Promise<void>;
}

export default function Login({ onLogin }: LoginProps) {
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("admin");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await onLogin(username, password);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f6f7fb] px-4">
      <div className="w-full max-w-sm bg-white border border-slate-200 rounded-2xl p-8 shadow-[0_18px_40px_rgba(15,23,42,0.08)]">
        <div className="text-xs uppercase tracking-[0.2em] text-slate-400 text-center">
          Dacker
        </div>
        <h1 className="text-2xl font-semibold text-center mt-3">Sign in</h1>
        <p className="text-slate-500 text-sm text-center mt-1">
          Enter your credentials to continue.
        </p>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3 mt-6">
          <label className="text-xs text-slate-500 flex flex-col gap-1">
            Username
            <input
              className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-200"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              placeholder="admin"
            />
          </label>
          <label className="text-xs text-slate-500 flex flex-col gap-1">
            Password
            <input
              type="password"
              className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-200"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="admin"
            />
          </label>
          {error ? <div className="text-red-500 text-sm">{error}</div> : null}
          <button
            className="mt-2 bg-blue-600 text-white font-semibold rounded-lg px-4 py-2 hover:bg-blue-700 transition"
            type="submit"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
}
