
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { supabase } from "../../../lib/supabase";

type DashboardStats = {
  projects: number;
  published: number;
  drafts: number;
  articles: number;
  publishedArticles: number;
  draftArticles: number;
  subscribers: number;
  activeSubscribers: number;
  pendingSubscribers: number;
  newsletters: number;
  publishedNewsletters: number;
  draftNewsletters: number;
};

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [stats, setStats] = useState<DashboardStats>({
    projects: 0,
    published: 0,
    drafts: 0,
    articles: 0,
    publishedArticles: 0,
    draftArticles: 0,
    subscribers: 0,
    activeSubscribers: 0,
    pendingSubscribers: 0,
    newsletters: 0,
    publishedNewsletters: 0,
    draftNewsletters: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDashboard() {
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
          { data: projectsData, error: projectsError },
          { data: articlesData, error: articlesError },
          { data: subscribersData, error: subscribersError },
          { data: newslettersData, error: newslettersError },
        ] = await Promise.all([
          supabase.from("projects").select("published"),
          supabase.from("articles").select("published"),
          supabase.from("newsletter_subscribers").select("status"),
          supabase.from("newsletters").select("status"),
        ]);

        if (projectsError) throw projectsError;
        if (articlesError) throw articlesError;
        if (subscribersError) throw subscribersError;
        if (newslettersError) throw newslettersError;

        const projects = projectsData ?? [];
        const articles = articlesData ?? [];
        const subscribers = subscribersData ?? [];
        const newsletters = newslettersData ?? [];

        setStats({
          projects: projects.length,
          published: projects.filter((item) => item.published).length,
          drafts: projects.filter((item) => !item.published).length,

          articles: articles.length,
          publishedArticles: articles.filter((item) => item.published).length,
          draftArticles: articles.filter((item) => !item.published).length,

          subscribers: subscribers.length,
          activeSubscribers: subscribers.filter(
            (item) => item.status === "active"
          ).length,
          pendingSubscribers: subscribers.filter(
            (item) => item.status === "pending"
          ).length,

          newsletters: newsletters.length,
          publishedNewsletters: newsletters.filter(
            (item) => item.status === "published"
          ).length,
          draftNewsletters: newsletters.filter(
            (item) => item.status === "draft"
          ).length,
        });
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load dashboard."
        );
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, [navigate]);

  async function handleLogout() {
    await supabase.auth.signOut();
    navigate("/admin/login", { replace: true });
  }

  return (
    <main className="min-h-screen bg-[#080808] text-white">
      <header className="border-b border-neutral-800 px-6 py-5 md:px-10">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-neutral-500">
              Emmanuel Izuchukwu
            </p>
            <h1 className="mt-1 text-xl font-bold">Admin Dashboard</h1>
          </div>

          <button
            onClick={handleLogout}
            className="rounded-lg border border-neutral-700 px-4 py-2 text-sm transition hover:bg-neutral-900"
          >
            Sign out
          </button>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-12 md:px-10">
        <div className="mb-12">
          <p className="text-sm text-neutral-500">Overview</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight">
            Your workspace.
          </h2>
          <p className="mt-2 text-neutral-500">
            Manage your portfolio and publishing platform from one place.
          </p>
        </div>

        {loading ? (
          <p className="text-neutral-500">Loading dashboard...</p>
        ) : error ? (
          <p className="text-red-400">{error}</p>
        ) : (
          <>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-neutral-500">
              Portfolio projects
            </h3>

            <div className="grid gap-4 sm:grid-cols-3">
              {[
                { label: "Total projects", value: stats.projects },
                { label: "Published", value: stats.published },
                { label: "Drafts", value: stats.drafts },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-neutral-800 bg-neutral-950 p-6"
                >
                  <p className="text-sm text-neutral-500">{item.label}</p>
                  <p className="mt-4 text-4xl font-bold">{item.value}</p>
                </div>
              ))}
            </div>

            <h3 className="mb-4 mt-10 text-sm font-semibold uppercase tracking-wider text-neutral-500">
              Oracle of Wisdom — Articles
            </h3>

            <div className="grid gap-4 sm:grid-cols-3">
              {[
                { label: "Total articles", value: stats.articles },
                { label: "Published", value: stats.publishedArticles },
                { label: "Drafts", value: stats.draftArticles },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-neutral-800 bg-neutral-950 p-6"
                >
                  <p className="text-sm text-neutral-500">{item.label}</p>
                  <p className="mt-4 text-4xl font-bold">{item.value}</p>
                </div>
              ))}
            </div>

            <h3 className="mb-4 mt-10 text-sm font-semibold uppercase tracking-wider text-neutral-500">
              Newsletter subscribers
            </h3>

            <div className="grid gap-4 sm:grid-cols-3">
              {[
                { label: "Total subscribers", value: stats.subscribers },
                { label: "Active subscribers", value: stats.activeSubscribers },
                { label: "Pending approval", value: stats.pendingSubscribers },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-neutral-800 bg-neutral-950 p-6"
                >
                  <p className="text-sm text-neutral-500">{item.label}</p>
                  <p className="mt-4 text-4xl font-bold">{item.value}</p>
                </div>
              ))}
            </div>

            <h3 className="mb-4 mt-10 text-sm font-semibold uppercase tracking-wider text-neutral-500">
              Newsletter publications
            </h3>

            <div className="grid gap-4 sm:grid-cols-3">
              {[
                { label: "Total newsletters", value: stats.newsletters },
                { label: "Published", value: stats.publishedNewsletters },
                { label: "Drafts", value: stats.draftNewsletters },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-neutral-800 bg-neutral-950 p-6"
                >
                  <p className="text-sm text-neutral-500">{item.label}</p>
                  <p className="mt-4 text-4xl font-bold">{item.value}</p>
                </div>
              ))}
            </div>

            <h3 className="mb-4 mt-12 text-sm font-semibold uppercase tracking-wider text-neutral-500">
              Workspace
            </h3>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <button
                onClick={() => navigate("/admin/projects")}
                className="rounded-xl border border-neutral-800 bg-neutral-950 p-7 text-left transition hover:border-neutral-500"
              >
                <h3 className="text-xl font-semibold">Manage projects</h3>
                <p className="mt-2 text-sm text-neutral-500">
                  Add, edit, publish and organize your portfolio work.
                </p>
                <p className="mt-6 text-sm font-semibold">
                  Open projects →
                </p>
              </button>

              <button
                onClick={() => navigate("/admin/articles")}
                className="rounded-xl border border-neutral-800 bg-neutral-950 p-7 text-left transition hover:border-neutral-500"
              >
                <h3 className="text-xl font-semibold">Manage articles</h3>
                <p className="mt-2 text-sm text-neutral-500">
                  Write, edit, publish and organize Oracle of Wisdom articles.
                </p>
                <p className="mt-6 text-sm font-semibold">
                  Open articles →
                </p>
              </button>

              <button
                onClick={() => navigate("/admin/subscribers")}
                className="rounded-xl border border-neutral-800 bg-neutral-950 p-7 text-left transition hover:border-neutral-500"
              >
                <h3 className="text-xl font-semibold">Manage subscribers</h3>
                <p className="mt-2 text-sm text-neutral-500">
                  View readers and manage subscription status.
                </p>
                <p className="mt-6 text-sm font-semibold">
                  Open subscribers →
                </p>
              </button>

              <button
                onClick={() => navigate("/admin/newsletters")}
                className="rounded-xl border border-neutral-800 bg-neutral-950 p-7 text-left transition hover:border-neutral-500"
              >
                <h3 className="text-xl font-semibold">Manage newsletters</h3>
                <p className="mt-2 text-sm text-neutral-500">
                  Create, edit, preview and publish email newsletters.
                </p>
                <p className="mt-6 text-sm font-semibold">
                  Open newsletters →
                </p>
              </button>

              {/* Idea Vault */}
              <button
                onClick={() => navigate("/admin/idea-vault")}
                className="rounded-xl border border-neutral-800 bg-neutral-950 p-7 text-left transition hover:border-neutral-500"
              >
                <h3 className="text-xl font-semibold">Idea Vault</h3>
                <p className="mt-2 text-sm text-neutral-500">
                  Capture industry insights, document website features and save screenshot references.
                </p>
                <p className="mt-6 text-sm font-semibold">
                  Open Idea Vault →
                </p>
              </button>
            </div>
          </>
        )}
      </section>
    </main>
  );
}
