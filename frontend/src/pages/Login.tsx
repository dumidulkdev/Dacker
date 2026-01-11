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
    <div className="min-h-screen flex items-center justify-center bg-canvas px-4">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-3xl p-8 shadow-[0_25px_60px_rgba(15,23,42,0.12)]">
        <div className="flex items-center justify-center gap-2 text-sm text-muted">
          <div className="h-9 w-9 rounded-xl bg-brandSoft border border-brand/10 flex items-center justify-center">
            <img src="/logo.png" alt="Dacker logo" className="h-5 w-5 object-contain" />
          </div>
          <span className="font-medium text-ink">Dacker</span>
        </div>
        <h1 className="text-2xl font-semibold text-center mt-4">Sign in</h1>
        <p className="text-muted text-sm text-center mt-1">
          Enter your credentials to continue.
        </p>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 mt-6">
          <label className="text-xs text-muted flex flex-col gap-2">
            Username
            <input
              className="bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-ink focus:outline-none focus:ring-2 focus:ring-brand/20"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              placeholder="admin"
            />
          </label>
          <label className="text-xs text-muted flex flex-col gap-2">
            Password
            <input
              type="password"
              className="bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-ink focus:outline-none focus:ring-2 focus:ring-brand/20"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="admin"
            />
          </label>
          {error ? <div className="text-rose-500 text-sm">{error}</div> : null}
          <button
            className="mt-2 bg-brand text-white font-semibold rounded-xl px-4 py-2.5 hover:bg-[#5b4ee6] transition"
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
