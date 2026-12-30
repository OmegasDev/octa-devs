
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { supabase } from "../../../lib/supabase";

type Category = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
};

type Idea = {
  id: string;
  title: string;
  description: string;
  problem_solved: string;
  implementation_notes: string;
  reference_url: string | null;
  tags: string[];
  status: "new" | "researching" | "ready" | "implemented";
  created_at: string;
  updated_at: string;
};

type Attachment = {
  id: string;
  idea_id: string;
  file_name: string;
  storage_path: string;
  mime_type: string | null;
  file_size: number | null;
  caption: string | null;
  signedUrl?: string;
};

const EMPTY_FORM = {
  title: "",
  description: "",
  problem_solved: "",
  implementation_notes: "",
  reference_url: "",
  tags: "",
  status: "new" as Idea["status"],
};

const STATUS_LABELS: Record<Idea["status"], string> = {
  new: "New idea",
  researching: "Researching",
  ready: "Ready to build",
  implemented: "Implemented",
};

export default function AdminIdeaVault() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [categories, setCategories] = useState<Category[]>([]);
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [categoryLinks, setCategoryLinks] = useState<
    { idea_id: string; category_id: string }[]
  >([]);
  const [attachments, setAttachments] = useState<Attachment[]>([]);

  const [selectedCategory, setSelectedCategory] = useState("all");
  const [search, setSearch] = useState("");

  const [selectedIdea, setSelectedIdea] = useState<Idea | null>(null);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [form, setForm] = useState(EMPTY_FORM);

  const [newFiles, setNewFiles] = useState<File[]>([]);
  const [removedAttachments, setRemovedAttachments] = useState<string[]>([]);

  const [newCategoryName, setNewCategoryName] = useState("");
  const [showCategoryInput, setShowCategoryInput] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [editorOpen, setEditorOpen] = useState(false);

  const loadData = useCallback(async () => {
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

      const [
        { data: categoryData, error: categoryError },
        { data: ideaData, error: ideaError },
        { data: linkData, error: linkError },
        { data: attachmentData, error: attachmentError },
      ] = await Promise.all([
        supabase.from("idea_categories").select("*").order("name"),
        supabase
          .from("feature_ideas")
          .select("*")
          .order("updated_at", { ascending: false }),
        supabase.from("idea_category_links").select("*"),
        supabase.from("idea_attachments").select("*"),
      ]);

      if (categoryError) throw categoryError;
      if (ideaError) throw ideaError;
      if (linkError) throw linkError;
      if (attachmentError) throw attachmentError;

      const attachmentResults = await Promise.all(
        (attachmentData ?? []).map(async (attachment) => {
          const { data } = await supabase.storage
            .from("idea-vault")
            .createSignedUrl(attachment.storage_path, 3600);

          return {
            ...attachment,
            signedUrl: data?.signedUrl,
          };
        })
      );

      setCategories(categoryData ?? []);
      setIdeas(ideaData ?? []);
      setCategoryLinks(linkData ?? []);
      setAttachments(attachmentResults);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load Idea Vault."
      );
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredIdeas = useMemo(() => {
    const term = search.trim().toLowerCase();

    return ideas.filter((idea) => {
      const matchesCategory =
        selectedCategory === "all" ||
        categoryLinks.some(
          (link) =>
            link.idea_id === idea.id &&
            link.category_id === selectedCategory
        );

      const matchesSearch =
        !term ||
        idea.title.toLowerCase().includes(term) ||
        idea.description.toLowerCase().includes(term) ||
        idea.problem_solved.toLowerCase().includes(term) ||
        idea.tags.some((tag) => tag.toLowerCase().includes(term));

      return matchesCategory && matchesSearch;
    });
  }, [ideas, categoryLinks, selectedCategory, search]);

  function openNewIdea() {
    setSelectedIdea(null);
    setForm(EMPTY_FORM);
    setSelectedCategories(
      selectedCategory !== "all" ? [selectedCategory] : []
    );
    setNewFiles([]);
    setRemovedAttachments([]);
    setEditorOpen(true);
    setError("");
    setSuccess("");
  }

  function openExistingIdea(idea: Idea) {
    const linkedCategories = categoryLinks
      .filter((link) => link.idea_id === idea.id)
      .map((link) => link.category_id);

    setSelectedIdea(idea);
    setSelectedCategories(linkedCategories);

    setForm({
      title: idea.title,
      description: idea.description,
      problem_solved: idea.problem_solved,
      implementation_notes: idea.implementation_notes,
      reference_url: idea.reference_url ?? "",
      tags: idea.tags.join(", "),
      status: idea.status,
    });

    setNewFiles([]);
    setRemovedAttachments([]);
    setEditorOpen(true);
    setError("");
    setSuccess("");
  }

  function toggleCategory(id: string) {
    setSelectedCategories((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  }

  function handleFileSelection(files: FileList | null) {
    if (!files) return;

    const selected = Array.from(files);
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
    ];

    const validFiles = selected.filter(
      (file) => allowedTypes.includes(file.type) && file.size <= 10 * 1024 * 1024
    );

    if (validFiles.length !== selected.length) {
      setError("Only JPG, PNG, WEBP and GIF files up to 10MB are allowed.");
    } else {
      setError("");
    }

    setNewFiles((current) => [...current, ...validFiles]);
  }

  async function saveIdea() {
    if (!form.title.trim()) {
      setError("Please enter an idea title.");
      return;
    }

    if (selectedCategories.length === 0) {
      setError("Select at least one industry category.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const ideaPayload = {
        title: form.title.trim(),
        description: form.description,
        problem_solved: form.problem_solved,
        implementation_notes: form.implementation_notes,
        reference_url: form.reference_url.trim() || null,
        tags: form.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
        status: form.status,
      };

      let ideaId = selectedIdea?.id;

      if (selectedIdea) {
        const { error: updateError } = await supabase
          .from("feature_ideas")
          .update(ideaPayload)
          .eq("id", selectedIdea.id);

        if (updateError) throw updateError;
      } else {
        const { data, error: insertError } = await supabase
          .from("feature_ideas")
          .insert(ideaPayload)
          .select()
          .single();

        if (insertError) throw insertError;

        ideaId = data.id;
      }

      if (!ideaId) throw new Error("Unable to identify saved idea.");

      const { error: deleteLinksError } = await supabase
        .from("idea_category_links")
        .delete()
        .eq("idea_id", ideaId);

      if (deleteLinksError) throw deleteLinksError;

      const { error: linkError } = await supabase
        .from("idea_category_links")
        .insert(
          selectedCategories.map((categoryId) => ({
            idea_id: ideaId,
            category_id: categoryId,
          }))
        );

      if (linkError) throw linkError;

      if (removedAttachments.length > 0) {
        const removedItems = attachments.filter((item) =>
          removedAttachments.includes(item.id)
        );

        const { error: storageError } = await supabase.storage
          .from("idea-vault")
          .remove(removedItems.map((item) => item.storage_path));

        if (storageError) throw storageError;

        const { error: metadataError } = await supabase
          .from("idea_attachments")
          .delete()
          .in("id", removedAttachments);

        if (metadataError) throw metadataError;
      }

      for (const file of newFiles) {
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
        const storagePath = `${ideaId}/${crypto.randomUUID()}-${safeName}`;

        const { error: uploadError } = await supabase.storage
          .from("idea-vault")
          .upload(storagePath, file, {
            contentType: file.type,
            upsert: false,
          });

        if (uploadError) throw uploadError;

        const { error: attachmentError } = await supabase
          .from("idea_attachments")
          .insert({
            idea_id: ideaId,
            file_name: file.name,
            storage_path: storagePath,
            mime_type: file.type,
            file_size: file.size,
          });

        if (attachmentError) throw attachmentError;
      }

      setSuccess("Idea saved successfully.");
      setEditorOpen(false);
      setSelectedIdea(null);
      setNewFiles([]);
      setRemovedAttachments([]);

      await loadData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save this idea."
      );
    } finally {
      setSaving(false);
    }
  }

  async function deleteIdea(idea: Idea) {
    const confirmed = window.confirm(
      `Delete "${idea.title}" and all its screenshots? This cannot be undone.`
    );

    if (!confirmed) return;

    setSaving(true);
    setError("");

    try {
      const ideaAttachments = attachments.filter(
        (item) => item.idea_id === idea.id
      );

      if (ideaAttachments.length > 0) {
        const { error: storageError } = await supabase.storage
          .from("idea-vault")
          .remove(ideaAttachments.map((item) => item.storage_path));

        if (storageError) throw storageError;
      }

      const { error: deleteError } = await supabase
        .from("feature_ideas")
        .delete()
        .eq("id", idea.id);

      if (deleteError) throw deleteError;

      setEditorOpen(false);
      setSelectedIdea(null);
      setSuccess("Idea deleted.");
      await loadData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete this idea."
      );
    } finally {
      setSaving(false);
    }
  }

  async function createCategory() {
    const name = newCategoryName.trim();

    if (!name) return;

    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    setSaving(true);
    setError("");

    try {
      const { data, error: insertError } = await supabase
        .from("idea_categories")
        .insert({ name, slug })
        .select()
        .single();

      if (insertError) throw insertError;

      setCategories((current) =>
        [...current, data].sort((a, b) => a.name.localeCompare(b.name))
      );

      setNewCategoryName("");
      setShowCategoryInput(false);
      setSelectedCategory(data.id);
      setSuccess("Category created.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to create category."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    navigate("/admin/login", { replace: true });
  }

  function formatDate(date: string) {
    return new Date(date).toLocaleDateString(undefined, {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  const visibleAttachments = attachments.filter(
    (item) =>
      item.idea_id === selectedIdea?.id &&
      !removedAttachments.includes(item.id)
  );

  const totalScreenshots = attachments.length;
  const newCount = ideas.filter((idea) => idea.status === "new").length;
  const readyCount = ideas.filter((idea) => idea.status === "ready").length;

  if (loading) {
    return (
      <main className="min-h-screen bg-[#080808] p-8 text-white">
        <p className="text-sm text-neutral-400">Loading Idea Vault...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#080808] text-white">
      <header className="border-b border-neutral-800 px-5 py-5 md:px-10">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <div>
            <button
              onClick={() => navigate("/admin")}
              className="mb-2 text-xs text-neutral-500 hover:text-white"
            >
              ← Back to dashboard
            </button>
            <p className="text-xs uppercase tracking-[0.3em] text-neutral-500">
              OCTADEVS / PRIVATE WORKSPACE
            </p>
            <h1 className="mt-1 text-2xl font-bold">Idea Vault</h1>
          </div>

          <button
            onClick={handleLogout}
            className="rounded-lg border border-neutral-700 px-4 py-2 text-sm hover:bg-neutral-900"
          >
            Sign out
          </button>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-5 py-8 md:px-10">
        <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <p className="text-sm text-neutral-500">Your knowledge library</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight">
              Capture. Organise. Build.
            </h2>
            <p className="mt-2 max-w-xl text-sm text-neutral-400">
              Keep useful website features, business insights and visual
              references in one private place.
            </p>
          </div>

          <button
            onClick={openNewIdea}
            className="rounded-lg bg-white px-5 py-3 text-sm font-semibold text-black transition hover:bg-neutral-200"
          >
            + New idea
          </button>
        </div>

        {error && (
          <div className="mb-5 rounded-lg border border-red-900 bg-red-950/30 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-lg border border-green-900 bg-green-950/30 p-4 text-sm text-green-300">
            {success}
          </div>
        )}

        <div className="mb-8 grid gap-3 sm:grid-cols-3">
          {[
            { label: "Total ideas", value: ideas.length },
            { label: "New discoveries", value: newCount },
            { label: "Ready to build", value: readyCount },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-neutral-800 bg-neutral-950 p-5"
            >
              <p className="text-sm text-neutral-500">{item.label}</p>
              <p className="mt-3 text-3xl font-bold">{item.value}</p>
            </div>
          ))}
        </div>

        <div className="grid gap-7 lg:grid-cols-[230px_1fr]">
          <aside className="rounded-xl border border-neutral-800 bg-neutral-950 p-4">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-widest text-neutral-500">
                Categories
              </h3>
              <button
                onClick={() => setShowCategoryInput((value) => !value)}
                className="text-lg text-neutral-400 hover:text-white"
                title="Add category"
              >
                +
              </button>
            </div>

            {showCategoryInput && (
              <div className="mb-4 space-y-2">
                <input
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="Industry name"
                  className="w-full rounded-lg border border-neutral-700 bg-[#080808] px-3 py-2 text-sm outline-none focus:border-neutral-400"
                />
                <button
                  onClick={createCategory}
                  disabled={saving}
                  className="w-full rounded-lg bg-white py-2 text-xs font-semibold text-black disabled:opacity-50"
                >
                  Create category
                </button>
              </div>
            )}

            <div className="space-y-1">
              <button
                onClick={() => setSelectedCategory("all")}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-3 text-left text-sm transition ${
                  selectedCategory === "all"
                    ? "bg-neutral-800 text-white"
                    : "text-neutral-400 hover:bg-neutral-900 hover:text-white"
                }`}
              >
                <span>All ideas</span>
                <span>{ideas.length}</span>
              </button>

              {categories.map((category) => {
                const count = categoryLinks.filter(
                  (link) => link.category_id === category.id
                ).length;

                return (
                  <button
                    key={category.id}
                    onClick={() => setSelectedCategory(category.id)}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-3 text-left text-sm transition ${
                      selectedCategory === category.id
                        ? "bg-neutral-800 text-white"
                        : "text-neutral-400 hover:bg-neutral-900 hover:text-white"
                    }`}
                  >
                    <span className="truncate">{category.name}</span>
                    <span className="ml-2 text-xs">{count}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-7 border-t border-neutral-800 pt-5">
              <p className="text-xs text-neutral-500">Screenshot library</p>
              <p className="mt-2 text-2xl font-bold">{totalScreenshots}</p>
              <p className="mt-1 text-xs text-neutral-600">
                Saved reference images
              </p>
            </div>
          </aside>

          <div className="min-w-0">
            <div className="mb-5 flex flex-col gap-3 sm:flex-row">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search ideas, descriptions or tags..."
                className="w-full rounded-lg border border-neutral-800 bg-neutral-950 px-4 py-3 text-sm outline-none focus:border-neutral-500"
              />

              <button
                onClick={loadData}
                className="rounded-lg border border-neutral-800 px-4 py-3 text-sm text-neutral-300 hover:bg-neutral-900"
              >
                Refresh
              </button>
            </div>

            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm text-neutral-500">
                {filteredIdeas.length} ideas found
              </p>
              <p className="text-xs text-neutral-600">
                Updated automatically after saving
              </p>
            </div>

            {filteredIdeas.length === 0 ? (
              <div className="rounded-xl border border-dashed border-neutral-800 px-6 py-16 text-center">
                <h3 className="text-lg font-semibold">
                  {search ? "No matching ideas" : "Your vault is empty"}
                </h3>
                <p className="mx-auto mt-2 max-w-sm text-sm text-neutral-500">
                  {search
                    ? "Try another search term or select a different category."
                    : "When you discover a useful feature, save it here so you can find it when building your next project."}
                </p>

                {!search && (
                  <button
                    onClick={openNewIdea}
                    className="mt-6 rounded-lg bg-white px-5 py-3 text-sm font-semibold text-black"
                  >
                    Create your first idea
                  </button>
                )}
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {filteredIdeas.map((idea) => {
                  const linkedCategories = categoryLinks
                    .filter((link) => link.idea_id === idea.id)
                    .map(
                      (link) =>
                        categories.find(
                          (category) => category.id === link.category_id
                        )?.name
                    )
                    .filter(Boolean);

                  const imageCount = attachments.filter(
                    (item) => item.idea_id === idea.id
                  ).length;

                  return (
                    <button
                      key={idea.id}
                      onClick={() => openExistingIdea(idea)}
                      className="rounded-xl border border-neutral-800 bg-neutral-950 p-5 text-left transition hover:border-neutral-500"
                    >
                      <div className="mb-4 flex items-start justify-between gap-3">
                        <span className="rounded-full border border-neutral-700 px-3 py-1 text-xs text-neutral-400">
                          {STATUS_LABELS[idea.status]}
                        </span>
                        <span className="shrink-0 text-xs text-neutral-600">
                          {formatDate(idea.updated_at)}
                        </span>
                      </div>

                      <h3 className="text-lg font-semibold">
                        {idea.title}
                      </h3>

                      <p className="mt-2 line-clamp-3 text-sm leading-6 text-neutral-500">
                        {idea.description || "No description added yet."}
                      </p>

                      <div className="mt-5 flex flex-wrap gap-2">
                        {linkedCategories.slice(0, 3).map((name) => (
                          <span
                            key={name}
                            className="rounded bg-neutral-900 px-2 py-1 text-xs text-neutral-400"
                          >
                            {name}
                          </span>
                        ))}
                      </div>

                      <div className="mt-5 flex items-center justify-between border-t border-neutral-800 pt-4 text-xs text-neutral-500">
                        <span>{idea.tags.length} tags</span>
                        <span>
                          {imageCount} screenshot{imageCount !== 1 ? "s" : ""}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      {editorOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/90 p-3 backdrop-blur-sm sm:p-6">
          <div className="mx-auto my-4 max-w-3xl rounded-xl border border-neutral-800 bg-[#101010]">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-neutral-800 bg-[#101010] px-5 py-4 sm:px-7">
              <div>
                <p className="text-xs uppercase tracking-widest text-neutral-500">
                  Private workspace
                </p>
                <h2 className="mt-1 text-xl font-bold">
                  {selectedIdea ? "Edit idea" : "New idea"}
                </h2>
              </div>

              <button
                onClick={() => setEditorOpen(false)}
                className="rounded-lg border border-neutral-700 px-3 py-2 text-sm text-neutral-400 hover:text-white"
              >
                Close
              </button>
            </div>

            <div className="space-y-6 p-5 sm:p-7">
              {error && (
                <div className="rounded-lg border border-red-900 bg-red-950/30 p-3 text-sm text-red-300">
                  {error}
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Idea title *
                </label>
                <input
                  value={form.title}
                  onChange={(e) =>
                    setForm({ ...form, title: e.target.value })
                  }
                  placeholder="e.g. Solar installation calculator"
                  className="w-full rounded-lg border border-neutral-700 bg-[#080808] px-4 py-3 text-sm outline-none focus:border-neutral-400"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Industry categories *
                </label>
                <div className="flex flex-wrap gap-2">
                  {categories.map((category) => {
                    const active = selectedCategories.includes(category.id);

                    return (
                      <button
                        key={category.id}
                        type="button"
                        onClick={() => toggleCategory(category.id)}
                        className={`rounded-lg border px-3 py-2 text-xs transition ${
                          active
                            ? "border-white bg-white text-black"
                            : "border-neutral-700 text-neutral-400 hover:border-neutral-400"
                        }`}
                      >
                        {category.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  What is the feature?
                </label>
                <textarea
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  rows={4}
                  placeholder="Explain what the feature does and how it should work..."
                  className="w-full resize-y rounded-lg border border-neutral-700 bg-[#080808] px-4 py-3 text-sm outline-none focus:border-neutral-400"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  What problem does it solve?
                </label>
                <textarea
                  value={form.problem_solved}
                  onChange={(e) =>
                    setForm({ ...form, problem_solved: e.target.value })
                  }
                  rows={3}
                  placeholder="What problem does this solve for the business or its customers?"
                  className="w-full resize-y rounded-lg border border-neutral-700 bg-[#080808] px-4 py-3 text-sm outline-none focus:border-neutral-400"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Implementation notes
                </label>
                <textarea
                  value={form.implementation_notes}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      implementation_notes: e.target.value,
                    })
                  }
                  rows={4}
                  placeholder="Your thoughts on how you might implement this..."
                  className="w-full resize-y rounded-lg border border-neutral-700 bg-[#080808] px-4 py-3 text-sm outline-none focus:border-neutral-400"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Reference website
                </label>
                <input
                  type="url"
                  value={form.reference_url}
                  onChange={(e) =>
                    setForm({ ...form, reference_url: e.target.value })
                  }
                  placeholder="https://example.com"
                  className="w-full rounded-lg border border-neutral-700 bg-[#080808] px-4 py-3 text-sm outline-none focus:border-neutral-400"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Tags
                </label>
                <input
                  value={form.tags}
                  onChange={(e) =>
                    setForm({ ...form, tags: e.target.value })
                  }
                  placeholder="calculator, payments, automation"
                  className="w-full rounded-lg border border-neutral-700 bg-[#080808] px-4 py-3 text-sm outline-none focus:border-neutral-400"
                />
                <p className="mt-1 text-xs text-neutral-600">
                  Separate tags with commas.
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Development status
                </label>
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      status: e.target.value as Idea["status"],
                    })
                  }
                  className="w-full rounded-lg border border-neutral-700 bg-[#080808] px-4 py-3 text-sm outline-none focus:border-neutral-400"
                >
                  <option value="new">New idea</option>
                  <option value="researching">Researching</option>
                  <option value="ready">Ready to build</option>
                  <option value="implemented">Implemented</option>
                </select>
              </div>

              <div className="border-t border-neutral-800 pt-6">
                <div className="mb-3">
                  <h3 className="font-semibold">Screenshot references</h3>
                  <p className="mt-1 text-xs text-neutral-500">
                    Upload screenshots from websites or interfaces you want to
                    remember. JPG, PNG, WEBP and GIF. Maximum 10MB each.
                  </p>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  multiple
                  onChange={(e) => {
                    handleFileSelection(e.target.files);
                    e.target.value = "";
                  }}
                  className="hidden"
                />

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full rounded-lg border border-dashed border-neutral-700 px-4 py-8 text-center text-sm text-neutral-400 transition hover:border-neutral-400 hover:text-white"
                >
                  <span className="block text-2xl">+</span>
                  <span className="mt-2 block font-medium">
                    Upload screenshots
                  </span>
                  <span className="mt-1 block text-xs text-neutral-600">
                    Select multiple images from your computer
                  </span>
                </button>

                {visibleAttachments.length > 0 && (
                  <div className="mt-5">
                    <p className="mb-3 text-xs text-neutral-500">
                      Previously saved screenshots
                    </p>

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                      {visibleAttachments.map((item) => (
                        <div
                          key={item.id}
                          className="overflow-hidden rounded-lg border border-neutral-800"
                        >
                          {item.signedUrl ? (
                            <a
                              href={item.signedUrl}
                              target="_blank"
                              rel="noreferrer"
                            >
                              <img
                                src={item.signedUrl}
                                alt={item.file_name}
                                className="h-32 w-full object-cover"
                              />
                            </a>
                          ) : (
                            <div className="flex h-32 items-center justify-center text-xs text-neutral-500">
                              Preview unavailable
                            </div>
                          )}

                          <div className="flex items-center justify-between gap-2 p-2">
                            <p className="truncate text-xs text-neutral-400">
                              {item.file_name}
                            </p>
                            <button
                              type="button"
                              onClick={() =>
                                setRemovedAttachments((current) => [
                                  ...current,
                                  item.id,
                                ])
                              }
                              className="shrink-0 text-xs text-red-400 hover:text-red-300"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {newFiles.length > 0 && (
                  <div className="mt-5">
                    <p className="mb-3 text-xs text-neutral-500">
                      New uploads ({newFiles.length})
                    </p>

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                      {newFiles.map((file, index) => (
                        <div
                          key={`${file.name}-${index}`}
                          className="overflow-hidden rounded-lg border border-neutral-800"
                        >
                          <img
                            src={URL.createObjectURL(file)}
                            alt={file.name}
                            className="h-32 w-full object-cover"
                          />
                          <div className="flex items-center justify-between gap-2 p-2">
                            <p className="truncate text-xs text-neutral-400">
                              {file.name}
                            </p>
                            <button
                              type="button"
                              onClick={() =>
                                setNewFiles((current) =>
                                  current.filter((_, i) => i !== index)
                                )
                              }
                              className="shrink-0 text-xs text-red-400"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-neutral-800 pt-5 sm:flex-row sm:items-center sm:justify-between">
                {selectedIdea ? (
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => deleteIdea(selectedIdea)}
                    className="text-left text-sm text-red-400 hover:text-red-300 disabled:opacity-50"
                  >
                    Delete this idea
                  </button>
                ) : (
                  <span className="text-xs text-neutral-600">
                    Your ideas are private.
                  </span>
                )}

                <div className="flex gap-3">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => setEditorOpen(false)}
                    className="rounded-lg border border-neutral-700 px-4 py-3 text-sm text-neutral-300 hover:bg-neutral-900"
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    disabled={saving}
                    onClick={saveIdea}
                    className="rounded-lg bg-white px-5 py-3 text-sm font-semibold text-black hover:bg-neutral-200 disabled:opacity-50"
                  >
                    {saving ? "Saving..." : "Save idea"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
