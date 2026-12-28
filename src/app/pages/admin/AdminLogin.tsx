
import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { supabase } from "../../../lib/supabase";

export default function AdminLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoading(true);
    setError("");

    try {
      const { data, error: loginError } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

      if (loginError) throw loginError;

      const { data: isAdmin, error: adminError } =
        await supabase.rpc("is_portfolio_admin");

      if (adminError || !isAdmin) {
        await supabase.auth.signOut();
        throw new Error("This account is not authorized to access the dashboard.");
      }

      if (data.session) {
        navigate("/admin");
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to sign in. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#080808] text-white flex items-center justify-center px-5">
      <div className="w-full max-w-md">
        <div className="mb-10">
          <p className="text-xs uppercase tracking-[0.35em] text-neutral-500 mb-4">
            Emmanuel Izuchukwu
          </p>

          <h1 className="text-4xl font-bold tracking-tight">
            Welcome back.
          </h1>

          <p className="text-neutral-500 mt-3">
            Sign in to manage your portfolio.
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-sm text-neutral-400 mb-2">
              Email address
            </label>

            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              required
              autoComplete="email"
              className="w-full rounded-lg border border-neutral-800 bg-neutral-900 px-4 py-4 text-white outline-none transition focus:border-white"
            />
          </div>

          <div>
            <label className="block text-sm text-neutral-400 mb-2">
              Password
            </label>

            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
              required
              autoComplete="current-password"
              className="w-full rounded-lg border border-neutral-800 bg-neutral-900 px-4 py-4 text-white outline-none transition focus:border-white"
            />
          </div>

          {error && (
            <p className="text-sm text-red-400">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-white py-4 font-semibold text-black transition hover:bg-neutral-200 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="mt-10 text-center text-xs text-neutral-600">
          Private administration · Octaas Portfolio
        </p>
      </div>
    </main>
  );
}
