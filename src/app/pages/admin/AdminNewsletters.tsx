
import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";

type Newsletter = {
  id: string;
  subject: string;
  preview_text: string | null;
  content: string;
  status: "draft" | "published";
  published_at: string | null;
  created_at: string;
  updated_at: string;
};

type NewsletterForm = {
  subject: string;
  preview_text: string;
  content: string;
};

const emptyForm: NewsletterForm = {
  subject: "",
  preview_text: "",
  content: "",
};

export default function AdminNewsletters() {
  const [newsletters, setNewsletters] = useState<Newsletter[]>([]);
  const [form, setForm] = useState<NewsletterForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [preview, setPreview] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    fetchNewsletters();
  }, []);

  async function fetchNewsletters() {
    setLoading(true);

    const { data, error } = await supabase
      .from("newsletters")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setError(error.message);
    } else {
      setNewsletters((data ?? []) as Newsletter[]);
    }

    setLoading(false);
  }

  function openNewNewsletter() {
    setForm(emptyForm);
    setEditingId(null);
    setPreview(false);
    setShowForm(true);
    setError("");
    setMessage("");
  }

  function openEditNewsletter(newsletter: Newsletter) {
    setForm({
      subject: newsletter.subject,
      preview_text: newsletter.preview_text ?? "",
      content: newsletter.content,
    });

    setEditingId(newsletter.id);
    setPreview(false);
    setShowForm(true);
    setError("");
    setMessage("");
  }

  async function saveNewsletter(status: "draft" | "published") {
    if (!form.subject.trim()) {
      setError("Please enter a newsletter subject.");
      return;
    }

    if (!form.content.trim()) {
      setError("Please write some newsletter content.");
      return;
    }

    if (status === "published") {
      const confirmed = window.confirm(
        "This will send a real email to ALL active subscribers. Continue?"
      );

      if (!confirmed) return;
    }

    setSaving(true);
    setError("");
    setMessage("");

    const now = new Date().toISOString();

    const payload = {
      subject: form.subject.trim(),
      preview_text: form.preview_text.trim() || null,
      content: form.content.trim(),
      status,
      updated_at: now,
      ...(status === "published"
        ? { published_at: now }
        : {}),
    };

    const result = editingId
      ? await supabase
          .from("newsletters")
          .update(payload)
          .eq("id", editingId)
          .select("id")
          .single()
      : await supabase
          .from("newsletters")
          .insert(payload)
          .select("id")
          .single();

    if (result.error || !result.data) {
      setError(result.error?.message || "Unable to save newsletter.");
      setSaving(false);
      return;
    }

    const newsletterId = result.data.id;

    if (status === "draft") {
      setMessage("Newsletter saved as draft.");
      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);
      await fetchNewsletters();
      setSaving(false);
      return;
    }

    setMessage("Newsletter published. Contacting email delivery service...");

    try {
      const { data: sendResult, error: sendError } =
        await supabase.functions.invoke("send-newsletter", {
          body: { newsletterId },
        });

      if (sendError) {
        let details = sendError.message;

        try {
          const context = (
            sendError as typeof sendError & {
              context?: Response;
            }
          ).context;

          if (context) {
            const responseBody = await context.json();
            details = JSON.stringify(responseBody, null, 2);
          }
        } catch {
          // Preserve the original error.
        }

        setError(
          `Email function request failed:\n${details}`
        );
        setMessage("");
        return;
      }

      if (!sendResult) {
        setError("The sending function returned an empty response.");
        setMessage("");
        return;
      }

      if (sendResult.error || sendResult.success !== true) {
        setError(
          `Newsletter was published, but sending failed:\n${JSON.stringify(
            sendResult,
            null,
            2
          )}`
        );
        setMessage("");
        return;
      }

      setMessage(
        `Sending function completed.\n${JSON.stringify(
          sendResult,
          null,
          2
        )}`
      );

      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);
    } catch (err) {
      setError(
        `Unexpected sending error: ${
          err instanceof Error ? err.message : String(err)
        }`
      );
      setMessage("");
    } finally {
      await fetchNewsletters();
      setSaving(false);
    }
  }

  async function deleteNewsletter(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this newsletter?"
    );

    if (!confirmed) return;

    setDeletingId(id);
    setError("");
    setMessage("");

    const { error } = await supabase
      .from("newsletters")
      .delete()
      .eq("id", id);

    if (error) {
      setError(error.message);
    } else {
      setNewsletters((current) =>
        current.filter((item) => item.id !== id)
      );
      setMessage("Newsletter deleted.");
    }

    setDeletingId(null);
  }

  const filteredNewsletters = newsletters.filter(
    (newsletter) =>
      filter === "all" || newsletter.status === filter
  );

  const drafts = newsletters.filter(
    (newsletter) => newsletter.status === "draft"
  ).length;

  const published = newsletters.filter(
    (newsletter) => newsletter.status === "published"
  ).length;

  return (
    <main className="min-h-screen bg-[#080808] px-5 py-10 text-white md:px-10">
      <div className="mx-auto max-w-7xl">
        <header className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-neutral-500">
              Oracle of Wisdom
            </p>

            <h1 className="text-3xl font-bold tracking-tight">
              Newsletters
            </h1>

            <p className="mt-2 text-sm text-neutral-500">
              Create and send email publications to your subscribers.
            </p>
          </div>

          {!showForm && (
            <button
              onClick={openNewNewsletter}
              className="bg-white px-6 py-3 text-sm font-semibold text-black transition hover:bg-neutral-200"
            >
              + Create newsletter
            </button>
          )}
        </header>

        {error && (
          <div className="mb-5 whitespace-pre-wrap border border-red-900 bg-red-950/30 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        {message && (
          <div className="mb-5 whitespace-pre-wrap border border-green-900 bg-green-950/30 p-4 text-sm text-green-300">
            {message}
          </div>
        )}

        {showForm ? (
          <section className="border border-neutral-800 bg-neutral-950 p-5 md:p-8">
            <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs uppercase tracking-widest text-neutral-500">
                  Newsletter editor
                </p>

                <h2 className="mt-2 text-2xl font-semibold">
                  {editingId ? "Edit newsletter" : "Create newsletter"}
                </h2>
              </div>

              <button
                onClick={() => {
                  setShowForm(false);
                  setPreview(false);
                  setError("");
                }}
                disabled={saving}
                className="border border-neutral-700 px-4 py-2 text-sm hover:bg-neutral-900 disabled:opacity-50"
              >
                Close editor
              </button>
            </div>

            <div className="space-y-6">
              <div>
                <label className="mb-2 block text-sm text-neutral-400">
                  Subject
                </label>

                <input
                  value={form.subject}
                  onChange={(e) =>
                    setForm({ ...form, subject: e.target.value })
                  }
                  placeholder="Enter newsletter subject"
                  className="w-full border border-neutral-700 bg-[#080808] px-4 py-4 text-white outline-none focus:border-white"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-neutral-400">
                  Preview text
                </label>

                <input
                  value={form.preview_text}
                  onChange={(e) =>
                    setForm({ ...form, preview_text: e.target.value })
                  }
                  placeholder="A short introduction to your newsletter"
                  className="w-full border border-neutral-700 bg-[#080808] px-4 py-4 text-white outline-none focus:border-white"
                />
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-sm text-neutral-400">
                    Newsletter content
                  </label>

                  <button
                    onClick={() => setPreview(!preview)}
                    className="text-xs font-semibold text-white underline underline-offset-4"
                  >
                    {preview ? "Back to editor" : "Preview"}
                  </button>
                </div>

                {preview ? (
                  <article className="min-h-[350px] bg-[#f7f7f5] p-6 text-[#20211f] md:p-10">
                    <p className="mb-5 text-xs uppercase tracking-widest text-gray-500">
                      Oracle of Wisdom
                    </p>

                    <h1 className="mb-4 font-serif text-3xl font-bold">
                      {form.subject || "Newsletter subject"}
                    </h1>

                    {form.preview_text && (
                      <p className="mb-8 text-gray-500">
                        {form.preview_text}
                      </p>
                    )}

                    <div className="whitespace-pre-wrap text-base leading-8">
                      {form.content ||
                        "Your newsletter content will appear here."}
                    </div>
                  </article>
                ) : (
                  <textarea
                    value={form.content}
                    onChange={(e) =>
                      setForm({ ...form, content: e.target.value })
                    }
                    placeholder="Write your newsletter here..."
                    rows={16}
                    className="w-full resize-y border border-neutral-700 bg-[#080808] px-4 py-4 text-sm leading-7 text-white outline-none focus:border-white"
                  />
                )}
              </div>

              <div className="flex flex-col gap-3 border-t border-neutral-800 pt-6 sm:flex-row">
                <button
                  onClick={() => saveNewsletter("draft")}
                  disabled={saving}
                  className="border border-neutral-600 px-6 py-3 text-sm font-semibold transition hover:bg-neutral-900 disabled:opacity-50"
                >
                  {saving ? "Please wait..." : "Save as draft"}
                </button>

                <button
                  onClick={() => saveNewsletter("published")}
                  disabled={saving}
                  className="bg-white px-6 py-3 text-sm font-semibold text-black transition hover:bg-neutral-200 disabled:opacity-50"
                >
                  {saving
                    ? "Publishing and sending..."
                    : "Publish & send newsletter"}
                </button>
              </div>

              <p className="text-xs leading-6 text-neutral-500">
                Publishing sends the newsletter to all active subscribers.
                Only publish when your content is ready.
              </p>
            </div>
          </section>
        ) : (
          <>
            <div className="mb-8 grid gap-4 sm:grid-cols-3">
              {[
                { label: "Total newsletters", value: newsletters.length },
                { label: "Drafts", value: drafts },
                { label: "Published", value: published },
              ].map((item) => (
                <div
                  key={item.label}
                  className="border border-neutral-800 bg-neutral-950 p-6"
                >
                  <p className="text-sm text-neutral-500">{item.label}</p>
                  <p className="mt-4 text-4xl font-bold">{item.value}</p>
                </div>
              ))}
            </div>

            <section className="border border-neutral-800 bg-neutral-950">
              <div className="flex flex-col justify-between gap-4 border-b border-neutral-800 p-5 sm:flex-row sm:items-center">
                <h2 className="font-semibold">All newsletters</h2>

                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  className="border border-neutral-700 bg-[#080808] px-4 py-3 text-sm text-white outline-none"
                >
                  <option value="all">All newsletters</option>
                  <option value="draft">Drafts</option>
                  <option value="published">Published</option>
                </select>
              </div>

              {loading ? (
                <p className="p-10 text-center text-sm text-neutral-500">
                  Loading newsletters...
                </p>
              ) : filteredNewsletters.length === 0 ? (
                <div className="p-12 text-center">
                  <p className="text-neutral-400">
                    No newsletters found.
                  </p>

                  <button
                    onClick={openNewNewsletter}
                    className="mt-4 text-sm font-semibold underline underline-offset-4"
                  >
                    Create your first newsletter
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-neutral-800">
                  {filteredNewsletters.map((newsletter) => (
                    <article
                      key={newsletter.id}
                      className="flex flex-col justify-between gap-5 p-5 sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0">
                        <div className="mb-2 flex flex-wrap items-center gap-3">
                          <h3 className="font-semibold">
                            {newsletter.subject}
                          </h3>

                          <span
                            className={`px-2 py-1 text-[10px] font-bold uppercase tracking-wider ${
                              newsletter.status === "published"
                                ? "bg-green-950 text-green-400"
                                : "bg-neutral-800 text-neutral-400"
                            }`}
                          >
                            {newsletter.status}
                          </span>
                        </div>

                        <p className="text-sm text-neutral-500">
                          {newsletter.preview_text || "No preview text"}
                        </p>

                        <p className="mt-3 text-xs text-neutral-600">
                          Created{" "}
                          {new Date(
                            newsletter.created_at
                          ).toLocaleDateString()}
                          {newsletter.published_at &&
                            ` · Published ${new Date(
                              newsletter.published_at
                            ).toLocaleDateString()}`}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-4">
                        <button
                          onClick={() => openEditNewsletter(newsletter)}
                          className="text-sm font-semibold text-white hover:text-neutral-300"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => deleteNewsletter(newsletter.id)}
                          disabled={deletingId === newsletter.id}
                          className="text-sm font-semibold text-red-400 hover:text-red-300 disabled:opacity-50"
                        >
                          {deletingId === newsletter.id
                            ? "Deleting..."
                            : "Delete"}
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}

              <div className="border-t border-neutral-800 px-5 py-4 text-xs text-neutral-500">
                Showing {filteredNewsletters.length} newsletters
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
}
