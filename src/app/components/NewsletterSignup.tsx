
import { useState, type FormEvent } from "react";
import { supabase } from "../../lib/supabase";

export default function NewsletterSignup() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");
    setSuccess(false);

    const cleanEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setMessage("Please enter a valid email address.");
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase
        .from("newsletter_subscribers")
        .insert({
          email: cleanEmail,
          status: "pending",
        });

      if (error?.code === "23505") {
        setMessage("This email is already subscribed or registered.");
      } else if (error) {
        throw error;
      } else {
        setSuccess(true);
        setEmail("");
        setMessage("You're on the list. Welcome to Oracle.");
      }
    } catch {
      setMessage("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="bg-[#20211f] px-6 py-24 text-[#f5f5f2] md:px-12 md:py-32">
      <div className="mx-auto grid max-w-[1440px] gap-12 md:grid-cols-2 md:items-center">
        <div>
          <p className="mb-6 text-[10px] font-bold uppercase tracking-[0.25em] text-white/50">
            The Oracle letter
          </p>

          <h2 className="max-w-xl font-serif text-5xl leading-[1.08] tracking-tight md:text-7xl">
            Ideas worth keeping. Delivered to your inbox.
          </h2>

          <p className="mt-7 max-w-lg text-base leading-8 text-white/60">
            A considered letter on ideas, discipline, personal growth and
            the principles that shape a meaningful life. No noise. Just
            thoughtful writing.
          </p>
        </div>

        <div className="md:pl-12">
          <form onSubmit={handleSubmit}>
            <label
              htmlFor="newsletter-email"
              className="mb-3 block text-xs font-semibold uppercase tracking-[0.15em] text-white/60"
            >
              Your email address
            </label>

            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                id="newsletter-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="min-w-0 flex-1 border border-white/20 bg-transparent px-5 py-4 text-sm text-white outline-none placeholder:text-white/30 focus:border-white"
              />

              <button
                type="submit"
                disabled={loading}
                className="bg-[#f5f5f2] px-7 py-4 text-xs font-bold uppercase tracking-[0.12em] text-[#20211f] transition hover:bg-white/80 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? "Joining..." : "Subscribe"}
              </button>
            </div>

            {message && (
              <p
                className={`mt-4 text-sm ${
                  success ? "text-green-300" : "text-red-300"
                }`}
                role="status"
              >
                {message}
              </p>
            )}

            <p className="mt-5 text-xs leading-6 text-white/40">
              By subscribing, you agree to receive occasional emails from
              Oracle of Wisdom. Unsubscribe whenever you wish.
            </p>
          </form>
        </div>
      </div>
    </section>
  );
}
