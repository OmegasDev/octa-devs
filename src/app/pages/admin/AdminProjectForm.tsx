
import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router";
import { supabase } from "../../../lib/supabase";

type ProjectFormData = {
  title: string;
  slug: string;
  category: string;
  short_description: string;
  description: string;
  role: string;
  technologies: string;
  cover_image: string;
  gallery: string[];
  project_url: string;
  source_url: string;
  featured: boolean;
  published: boolean;
  sort_order: number;
};

const initialForm: ProjectFormData = {
  title: "",
  slug: "",
  category: "",
  short_description: "",
  description: "",
  role: "",
  technologies: "",
  cover_image: "",
  gallery: [],
  project_url: "",
  source_url: "",
  featured: false,
  published: false,
  sort_order: 0,
};

function createSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function safeFileName(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9.-]+/g, "-")
    .replace(/^-|-$/g, "");
}

export default function AdminProjectForm() {
  const navigate = useNavigate();
  const { id } = useParams();

  const isEditing = Boolean(id);

  const [form, setForm] = useState<ProjectFormData>(initialForm);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [galleryFiles, setGalleryFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadProject() {
      if (!id) return;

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
          .from("projects")
          .select("*")
          .eq("id", id)
          .single();

        if (queryError) throw queryError;

        setForm({
          title: data.title ?? "",
          slug: data.slug ?? "",
          category: data.category ?? "",
          short_description: data.short_description ?? "",
          description: data.description ?? "",
          role: data.role ?? "",
          technologies: (data.technologies ?? []).join(", "),
          cover_image: data.cover_image ?? "",
          gallery: data.gallery ?? [],
          project_url: data.project_url ?? "",
          source_url: data.source_url ?? "",
          featured: data.featured ?? false,
          published: data.published ?? false,
          sort_order: data.sort_order ?? 0,
        });
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to load project."
        );
      } finally {
        setLoading(false);
      }
    }

    loadProject();
  }, [id, navigate]);

  function updateField<K extends keyof ProjectFormData>(
    field: K,
    value: ProjectFormData[K]
  ) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function uploadImage(file: File, folder: string) {
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      throw new Error("Your session has expired. Please sign in again.");
    }

    const filePath = `${user.id}/${folder}/${Date.now()}-${safeFileName(file.name)}`;

    const { error: uploadError } = await supabase.storage
      .from("portfolio-projects")
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) throw uploadError;

    const { data } = supabase.storage
      .from("portfolio-projects")
      .getPublicUrl(filePath);

    return data.publicUrl;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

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

      let coverImage = form.cover_image;
      let gallery = [...form.gallery];

      if (coverFile) {
        coverImage = await uploadImage(coverFile, "covers");
      }

      for (const file of galleryFiles) {
        const imageUrl = await uploadImage(file, "gallery");
        gallery.push(imageUrl);
      }

      const projectData = {
        title: form.title.trim(),
        slug: createSlug(form.slug || form.title),
        category: form.category.trim() || null,
        short_description: form.short_description.trim(),
        description: form.description.trim() || null,
        role: form.role.trim() || null,
        technologies: form.technologies
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
        cover_image: coverImage || null,
        gallery,
        project_url: form.project_url.trim() || null,
        source_url: form.source_url.trim() || null,
        featured: form.featured,
        published: form.published,
        sort_order: Number(form.sort_order) || 0,
      };

      if (isEditing && id) {
        const { error: updateError } = await supabase
          .from("projects")
          .update(projectData)
          .eq("id", id);

        if (updateError) throw updateError;
      } else {
        const { error: insertError } = await supabase
          .from("projects")
          .insert(projectData);

        if (insertError) throw insertError;
      }

      setMessage("Project saved successfully.");
      navigate("/admin/projects");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save project."
      );
    } finally {
      setSaving(false);
    }
  }

  async function removeGalleryImage(imageUrl: string) {
    updateField(
      "gallery",
      form.gallery.filter((image) => image !== imageUrl)
    );
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#080808] p-10 text-white">
        Loading project...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#080808] text-white">
      <header className="border-b border-neutral-800 px-5 py-5 md:px-10">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-neutral-500">
              Emmanuel Izuchukwu
            </p>
            <h1 className="mt-1 text-xl font-bold">
              {isEditing ? "Edit project" : "New project"}
            </h1>
          </div>

          <button
            type="button"
            onClick={() => navigate("/admin/projects")}
            className="text-sm text-neutral-400 hover:text-white"
          >
            ← Back to projects
          </button>
        </div>
      </header>

      <section className="mx-auto max-w-5xl px-5 py-10 md:px-10">
        <div className="mb-10">
          <h2 className="text-3xl font-bold tracking-tight">
            {isEditing ? "Update your work." : "Showcase your work."}
          </h2>
          <p className="mt-2 text-sm text-neutral-500">
            Project information is stored in Supabase.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <section className="space-y-5 rounded-xl border border-neutral-800 bg-neutral-950 p-5 md:p-7">
            <h3 className="text-lg font-semibold">Basic information</h3>

            <div>
              <label className="mb-2 block text-sm text-neutral-400">
                Project title *
              </label>
              <input
                required
                value={form.title}
                onChange={(event) => updateField("title", event.target.value)}
                placeholder="e.g. Gong Managements"
                className="admin-input"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-neutral-400">
                URL slug
              </label>
              <input
                value={form.slug}
                onChange={(event) => updateField("slug", event.target.value)}
                placeholder="gong-managements"
                className="admin-input"
              />
              <p className="mt-2 text-xs text-neutral-600">
                Leave blank to generate automatically from the title.
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm text-neutral-400">
                Category
              </label>
              <input
                value={form.category}
                onChange={(event) => updateField("category", event.target.value)}
                placeholder="Web Application, Website, SaaS..."
                className="admin-input"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-neutral-400">
                Short description *
              </label>
              <textarea
                required
                rows={3}
                value={form.short_description}
                onChange={(event) =>
                  updateField("short_description", event.target.value)
                }
                placeholder="A short introduction to this project."
                className="admin-input resize-y"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-neutral-400">
                Full description
              </label>
              <textarea
                rows={6}
                value={form.description}
                onChange={(event) =>
                  updateField("description", event.target.value)
                }
                placeholder="Explain the project, the problem and the solution."
                className="admin-input resize-y"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-neutral-400">
                Your role
              </label>
              <input
                value={form.role}
                onChange={(event) => updateField("role", event.target.value)}
                placeholder="Full-stack developer"
                className="admin-input"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-neutral-400">
                Technologies
              </label>
              <input
                value={form.technologies}
                onChange={(event) =>
                  updateField("technologies", event.target.value)
                }
                placeholder="React, TypeScript, Supabase, Tailwind"
                className="admin-input"
              />
              <p className="mt-2 text-xs text-neutral-600">
                Separate technologies with commas.
              </p>
            </div>
          </section>

          <section className="space-y-5 rounded-xl border border-neutral-800 bg-neutral-950 p-5 md:p-7">
            <h3 className="text-lg font-semibold">Project images</h3>

            <div>
              <label className="mb-2 block text-sm text-neutral-400">
                Cover image
              </label>

              {form.cover_image && (
                <img
                  src={form.cover_image}
                  alt="Current project cover"
                  className="mb-4 h-48 w-full rounded-lg border border-neutral-800 object-cover"
                />
              )}

              <input
                type="file"
                accept="image/*"
                onChange={(event) =>
                  setCoverFile(event.target.files?.[0] ?? null)
                }
                className="block w-full text-sm text-neutral-400 file:mr-4 file:rounded-lg file:border-0 file:bg-white file:px-4 file:py-3 file:font-semibold file:text-black"
              />
              <p className="mt-2 text-xs text-neutral-600">
                Select a new image to replace the current cover.
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm text-neutral-400">
                Gallery images
              </label>

              {form.gallery.length > 0 && (
                <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {form.gallery.map((image, index) => (
                    <div key={image} className="relative">
                      <img
                        src={image}
                        alt={`Gallery image ${index + 1}`}
                        className="h-32 w-full rounded-lg border border-neutral-800 object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => removeGalleryImage(image)}
                        className="absolute right-2 top-2 rounded bg-black/80 px-2 py-1 text-xs text-white"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(event) =>
                  setGalleryFiles(Array.from(event.target.files ?? []))
                }
                className="block w-full text-sm text-neutral-400 file:mr-4 file:rounded-lg file:border-0 file:bg-white file:px-4 file:py-3 file:font-semibold file:text-black"
              />

              {galleryFiles.length > 0 && (
                <p className="mt-2 text-xs text-neutral-500">
                  {galleryFiles.length} new image(s) selected.
                </p>
              )}
            </div>
          </section>

          <section className="space-y-5 rounded-xl border border-neutral-800 bg-neutral-950 p-5 md:p-7">
            <h3 className="text-lg font-semibold">Project links</h3>

            <div>
              <label className="mb-2 block text-sm text-neutral-400">
                Live project URL
              </label>
              <input
                type="url"
                value={form.project_url}
                onChange={(event) =>
                  updateField("project_url", event.target.value)
                }
                placeholder="https://example.com"
                className="admin-input"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-neutral-400">
                Source code URL
              </label>
              <input
                type="url"
                value={form.source_url}
                onChange={(event) =>
                  updateField("source_url", event.target.value)
                }
                placeholder="https://github.com/..."
                className="admin-input"
              />
            </div>
          </section>

          <section className="space-y-5 rounded-xl border border-neutral-800 bg-neutral-950 p-5 md:p-7">
            <h3 className="text-lg font-semibold">Publishing settings</h3>

            <label className="flex items-center gap-3 text-sm text-neutral-300">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(event) =>
                  updateField("featured", event.target.checked)
                }
                className="h-4 w-4 accent-white"
              />
              Feature this project
            </label>

            <label className="flex items-center gap-3 text-sm text-neutral-300">
              <input
                type="checkbox"
                checked={form.published}
                onChange={(event) =>
                  updateField("published", event.target.checked)
                }
                className="h-4 w-4 accent-white"
              />
              Publish project immediately
            </label>

            <div>
              <label className="mb-2 block text-sm text-neutral-400">
                Display order
              </label>
              <input
                type="number"
                value={form.sort_order}
                onChange={(event) =>
                  updateField("sort_order", Number(event.target.value))
                }
                className="admin-input"
              />
            </div>
          </section>

          {error && (
            <div className="rounded-lg border border-red-900 bg-red-950/30 p-4 text-sm text-red-400">
              {error}
            </div>
          )}

          {message && (
            <p className="text-sm text-green-400">{message}</p>
          )}

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-white px-7 py-4 font-semibold text-black transition hover:bg-neutral-200 disabled:opacity-50"
            >
              {saving
                ? "Saving project..."
                : isEditing
                  ? "Save changes"
                  : "Create project"}
            </button>

            <button
              type="button"
              onClick={() => navigate("/admin/projects")}
              className="rounded-lg border border-neutral-700 px-7 py-4 text-sm text-neutral-300 transition hover:bg-neutral-900"
            >
              Cancel
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
