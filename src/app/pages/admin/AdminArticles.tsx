
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { supabase } from "../../../lib/supabase";

type Article = {
  id: string;
  title: string;
  slug: string;
  category: string | null;
  published: boolean;
  featured: boolean;
  published_at: string | null;
  created_at: string;
};

export default function AdminArticles() {
  const navigate = useNavigate();

  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadArticles = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        navigate("/admin/login", { replace: true });
        return;
      }

      const { data: isAdmin, error: adminError } =
        await supabase.rpc("is_portfolio_admin");

      if (adminError || !isAdmin) {
        await supabase.auth.signOut();
        navigate("/admin/login", { replace: true });
        return;
      }

      const { data, error: queryError } = await supabase
        .from("articles")
        .select(
          "id, title, slug, category, published, featured, published_at, created_at"
        )
        .order("created_at", { ascending: false });

      if (queryError) throw queryError;

      setArticles(data ?? []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load articles."
      );
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    loadArticles();
  }, [loadArticles]);

  async function togglePublished(article: Article) {
    setBusyId(article.id);
    setError("");

    try {
      const nextPublished = !article.published;

      const { error: updateError } = await supabase
        .from("articles")
        .update({
          published: nextPublished,
          published_at: nextPublished
            ? article.published_at ?? new Date().toISOString()
            : null,
        })
        .eq("id", article.id);

      if (updateError) throw updateError;

      await loadArticles();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update article."
      );
    } finally {
      setBusyId(null);
    }
  }

  async function deleteArticle(article: Article) {
    const confirmed = window.confirm(
      `Delete "${article.title}"? This cannot be undone.`
    );

    if (!confirmed) return;

    setBusyId(article.id);
    setError("");

    try {
      const { error: deleteError } = await supabase
        .from("articles")
        .delete()
        .eq("id", article.id);

      if (deleteError) throw deleteError;

      setArticles((current) =>
        current.filter((item) => item.id !== article.id)
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete article."
      );
    } finally {
      setBusyId(null);
    }
  }

  return (
    <main className="min-h-screen bg-[#080808] text-white">
      <header className="border-b border-neutral-800 px-5 py-5 md:px-10">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-neutral-500">
              Emmanuel Izuchukwu
            </p>
            <h1 className="mt-1 text-xl font-bold">Article Manager</h1>
          </div>

          <button
            onClick={() => navigate("/admin")}
            className="text-sm text-neutral-400 transition hover:text-white"
          >
            ← Dashboard
          </button>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-5 py-10 md:px-10">
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm text-neutral-500">Oracle of Wisdom</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight">
              Your articles.
            </h2>
            <p className="mt-2 text-sm text-neutral-500">
              Write, organize and publish your thoughts.
            </p>
          </div>

          <button
            onClick={() => navigate("/admin/articles/new")}
            className="rounded-lg bg-white px-5 py-3 text-sm font-semibold text-black transition hover:bg-neutral-200"
          >
            + Write an article
          </button>
        </div>

        <div className="mb-6 flex flex-wrap gap-3 text-sm">
          <span className="rounded-full border border-neutral-800 px-4 py-2 text-neutral-400">
            Total: {articles.length}
          </span>
          <span className="rounded-full border border-neutral-800 px-4 py-2 text-neutral-400">
            Published: {articles.filter((a) => a.published).length}
          </span>
          <span className="rounded-full border border-neutral-800 px-4 py-2 text-neutral-400">
            Drafts: {articles.filter((a) => !a.published).length}
          </span>
        </div>

        {error && (
          <div className="mb-5 rounded-lg border border-red-900 bg-red-950/30 p-4 text-sm text-red-400">
            {error}
          </div>
        )}

        {loading ? (
          <p className="py-16 text-center text-neutral-500">
            Loading articles...
          </p>
        ) : articles.length === 0 ? (
          <div className="rounded-xl border border-neutral-800 bg-neutral-950 px-6 py-16 text-center">
            <h3 className="text-xl font-semibold">No articles yet.</h3>
            <p className="mt-2 text-sm text-neutral-500">
              Your first idea is waiting to be published.
            </p>
            <button
              onClick={() => navigate("/admin/articles/new")}
              className="mt-6 rounded-lg bg-white px-5 py-3 text-sm font-semibold text-black"
            >
              Write your first article
            </button>
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-neutral-800">
            <div className="hidden grid-cols-[1fr_130px_100px_190px] gap-4 border-b border-neutral-800 bg-neutral-950 px-6 py-4 text-xs uppercase tracking-wider text-neutral-500 md:grid">
              <span>Article</span>
              <span>Status</span>
              <span>Featured</span>
              <span>Actions</span>
            </div>

            <div className="divide-y divide-neutral-800">
              {articles.map((article) => (
                <article
                  key={article.id}
                  className="grid gap-4 bg-neutral-950/40 px-5 py-5 md:grid-cols-[1fr_130px_100px_190px] md:items-center md:gap-4 md:px-6"
                >
                  <div className="min-w-0">
                    <h3 className="truncate font-semibold">
                      {article.title}
                    </h3>
                    <p className="mt-1 truncate text-xs text-neutral-500">
                      {article.category || "Uncategorized"} · /{article.slug}
                    </p>
                  </div>

                  <div>
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs ${
                        article.published
                          ? "bg-green-950 text-green-400"
                          : "bg-neutral-800 text-neutral-400"
                      }`}
                    >
                      {article.published ? "Published" : "Draft"}
                    </span>
                  </div>

                  <div className="text-sm text-neutral-400">
                    {article.featured ? "Yes" : "No"}
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      disabled={busyId === article.id}
                      onClick={() => togglePublished(article)}
                      className="text-xs text-neutral-300 transition hover:text-white disabled:opacity-40"
                    >
                      {busyId === article.id
                        ? "Please wait..."
                        : article.published
                          ? "Unpublish"
                          : "Publish"}
                    </button>

                    <button
                      onClick={() =>
                        navigate(`/admin/articles/${article.id}`)
                      }
                      className="text-xs text-neutral-300 transition hover:text-white"
                    >
                      Edit
                    </button>

                    <button
                      disabled={busyId === article.id}
                      onClick={() => deleteArticle(article)}
                      className="text-xs text-red-400 transition hover:text-red-300 disabled:opacity-40"
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        <button
          onClick={loadArticles}
          disabled={loading}
          className="mt-6 text-sm text-neutral-500 transition hover:text-white disabled:opacity-40"
        >
          ↻ Refresh articles
        </button>
      </section>
    </main>
  );
}
