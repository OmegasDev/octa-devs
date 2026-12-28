
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { supabase } from "../../../lib/supabase";

type ArticleForm = {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  tags: string;
  cover_image: string;
  featured: boolean;
  published: boolean;
};

const initialForm: ArticleForm = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  category: "",
  tags: "",
  cover_image: "",
  featured: false,
  published: false,
};

function createSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export default function AdminArticleForm() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [form, setForm] = useState<ArticleForm>(initialForm);
  const [loading, setLoading] = useState(Boolean(id));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);

  useEffect(() => {
    async function initialize() {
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

        if (id) {
          const { data, error: articleError } = await supabase
            .from("articles")
            .select("*")
            .eq("id", id)
            .single();

          if (articleError) throw articleError;

          setForm({
            title: data.title ?? "",
            slug: data.slug ?? "",
            excerpt: data.excerpt ?? "",
            content: data.content ?? "",
            category: data.category ?? "",
            tags: (data.tags ?? []).join(", "),
            cover_image: data.cover_image ?? "",
            featured: data.featured ?? false,
            published: data.published ?? false,
          });
        }
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load article."
        );
      } finally {
        setLoading(false);
      }
    }

    initialize();
  }, [id, navigate]);

  function updateField<K extends keyof ArticleForm>(
    field: K,
    value: ArticleForm[K]
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function handleSave(publish: boolean) {
    setError("");
    setSuccess("");

    if (!form.title.trim()) {
      setError("Please enter an article title.");
      return;
    }

    if (!form.content.trim()) {
      setError("Please write your article content.");
      return;
    }

    setSaving(true);

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        navigate("/admin/login", { replace: true });
        return;
      }

      let coverImageUrl = form.cover_image;

      if (imageFile) {
        const safeName = imageFile.name.replace(/[^a-zA-Z0-9.-]/g, "-");
        const filePath = `${session.user.id}/articles/${Date.now()}-${safeName}`;

        const { error: uploadError } = await supabase.storage
          .from("oracle-images")
          .upload(filePath, imageFile, {
            upsert: false,
          });

        if (uploadError) throw uploadError;

        const { data: publicUrlData } = supabase.storage
          .from("oracle-images")
          .getPublicUrl(filePath);

        coverImageUrl = publicUrlData.publicUrl;
      }

      const articleSlug = createSlug(form.slug || form.title);

      if (!articleSlug) {
        setError("Please enter a valid article title or slug.");
        return;
      }

      const articleData = {
        title: form.title.trim(),
        slug: articleSlug,
        excerpt: form.excerpt.trim(),
        content: form.content,
        category: form.category.trim(),
        tags: form.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
        cover_image: coverImageUrl,
        featured: form.featured,
        published: publish,
        published_at: publish
          ? form.published
            ? undefined
            : new Date().toISOString()
          : null,
      };

      if (id) {
        const { error: updateError } = await supabase
          .from("articles")
          .update(articleData)
          .eq("id", id);

        if (updateError) throw updateError;
      } else {
        const { error: insertError } = await supabase
          .from("articles")
          .insert(articleData);

        if (insertError) throw insertError;
      }

      setSuccess(publish ? "Article published successfully." : "Draft saved successfully.");

      setTimeout(() => {
        navigate("/admin/articles");
      }, 800);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unable to save article.";

      if (message.toLowerCase().includes("duplicate key")) {
        setError("This slug is already being used. Please choose another.");
      } else {
        setError(message);
      }
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#080808] p-10 text-neutral-400">
        Loading article...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#080808] text-white">
      <header className="border-b border-neutral-800 px-6 py-5 md:px-10">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-neutral-500">
              Oracle of Wisdom
            </p>
            <h1 className="mt-1 text-xl font-bold">
              {id ? "Edit article" : "New article"}
            </h1>
          </div>

          <button
            onClick={() => navigate("/admin/articles")}
            className="rounded-lg border border-neutral-700 px-4 py-2 text-sm hover:bg-neutral-900"
          >
            Back to articles
          </button>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-6 py-10 md:px-10">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">
              {id ? "Refine your thinking." : "Create something meaningful."}
            </h2>
            <p className="mt-2 text-sm text-neutral-500">
              Write, organize and publish your ideas.
            </p>
          </div>

          <div className="flex gap-3">
            <button
              disabled={saving}
              onClick={() => handleSave(false)}
              className="rounded-lg border border-neutral-700 px-5 py-3 text-sm font-semibold hover:bg-neutral-900 disabled:opacity-50"
            >
              Save draft
            </button>

            <button
              disabled={saving}
              onClick={() => handleSave(true)}
              className="rounded-lg bg-white px-5 py-3 text-sm font-semibold text-black hover:bg-neutral-200 disabled:opacity-50"
            >
              {saving ? "Saving..." : "Publish article"}
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-lg border border-red-900 bg-red-950/30 p-4 text-sm text-red-400">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 rounded-lg border border-green-900 bg-green-950/30 p-4 text-sm text-green-400">
            {success}
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
          <div className="space-y-6">
            <div className="rounded-xl border border-neutral-800 bg-neutral-950 p-6">
              <label className="mb-2 block text-sm text-neutral-400">
                Article title
              </label>
              <input
                className="admin-input text-xl font-semibold"
                placeholder="Give your article a title..."
                value={form.title}
                onChange={(e) => {
                  const title = e.target.value;
                  setForm((previous) => ({
                    ...previous,
                    title,
                    slug: previous.slug === createSlug(previous.title)
                      ? createSlug(title)
                      : previous.slug,
                  }));
                }}
              />

              <label className="mb-2 mt-6 block text-sm text-neutral-400">
                URL slug
              </label>
              <input
                className="admin-input"
                placeholder="article-url-slug"
                value={form.slug}
                onChange={(e) => updateField("slug", createSlug(e.target.value))}
              />

              <label className="mb-2 mt-6 block text-sm text-neutral-400">
                Short excerpt
              </label>
              <textarea
                className="admin-input min-h-24 resize-y"
                placeholder="A short introduction to your article..."
                value={form.excerpt}
                onChange={(e) => updateField("excerpt", e.target.value)}
              />

              <label className="mb-2 mt-6 block text-sm text-neutral-400">
                Article content
              </label>
              <textarea
                className="admin-input min-h-[500px] resize-y leading-8"
                placeholder="Start writing your thoughts here..."
                value={form.content}
                onChange={(e) => updateField("content", e.target.value)}
              />
            </div>
          </div>

          <aside className="space-y-6">
            <div className="rounded-xl border border-neutral-800 bg-neutral-950 p-6">
              <h3 className="mb-5 font-semibold">Organization</h3>

              <label className="mb-2 block text-sm text-neutral-400">
                Category
              </label>
              <input
                className="admin-input"
                placeholder="e.g. Personal Growth"
                value={form.category}
                onChange={(e) => updateField("category", e.target.value)}
              />

              <label className="mb-2 mt-5 block text-sm text-neutral-400">
                Tags
              </label>
              <input
                className="admin-input"
                placeholder="discipline, habits, success"
                value={form.tags}
                onChange={(e) => updateField("tags", e.target.value)}
              />

              <label className="mt-6 flex items-center gap-3 text-sm text-neutral-300">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => updateField("featured", e.target.checked)}
                  className="h-4 w-4 accent-white"
                />
                Featured article
              </label>
            </div>

            <div className="rounded-xl border border-neutral-800 bg-neutral-950 p-6">
              <h3 className="mb-5 font-semibold">Cover image</h3>

              {form.cover_image && (
                <img
                  src={form.cover_image}
                  alt="Article cover"
                  className="mb-4 aspect-video w-full rounded-lg object-cover"
                />
              )}

              <input
                type="file"
                accept="image/*"
                className="block w-full text-sm text-neutral-400 file:mr-3 file:rounded-lg file:border-0 file:bg-neutral-800 file:px-3 file:py-2 file:text-white"
                onChange={(e) =>
                  setImageFile(e.target.files?.[0] ?? null)
                }
              />

              <p className="mt-3 text-xs text-neutral-600">
                Upload a cover image for your article.
              </p>
            </div>

            <div className="rounded-xl border border-neutral-800 bg-neutral-950 p-6">
              <h3 className="mb-3 font-semibold">Publishing</h3>
              <p className="text-sm text-neutral-500">
                {form.published
                  ? "This article is currently published."
                  : "This article is currently a draft."}
              </p>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}
