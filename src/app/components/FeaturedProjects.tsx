
import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { supabase } from "../../lib/supabase";

type Project = {
  id: string;
  title: string;
  category: string | null;
  short_description: string;
  technologies: string[] | null;
  cover_image: string | null;
  project_url: string | null;
  sort_order: number;
};

export default function FeaturedProjects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function fetchProjects() {
      const { data, error } = await supabase
        .from("projects")
        .select(
          "id, title, category, short_description, technologies, cover_image, project_url, sort_order"
        )
        .eq("published", true)
        .order("sort_order", { ascending: true })
        .limit(6);

      if (cancelled) return;

      if (error) {
        console.error("Featured projects error:", error);
        setError("Projects are temporarily unavailable.");
        setLoading(false);
        return;
      }

      setProjects(data ?? []);
      setLoading(false);
    }

    fetchProjects();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section
      id="featured-projects"
      className="bg-[#071E16] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">

        {/* SECTION INTRO */}
        <div className="mb-12 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-[#9BE53A]">
              Our Work
            </p>

            <h2 className="text-4xl font-black uppercase leading-tight tracking-tight text-white sm:text-6xl">
              Ideas into
              <br />
              <span className="text-[#9BE53A]">Digital Products.</span>
            </h2>
          </div>

          <p className="max-w-sm text-sm leading-7 text-[#A7B2AD]">
            A selection of websites, applications and digital solutions
            we've built to solve real business problems.
          </p>
        </div>

        {/* LOADING */}
        {loading && (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="animate-pulse border border-white/10"
              >
                <div className="aspect-[4/3] bg-white/5" />
                <div className="space-y-3 p-5">
                  <div className="h-3 w-1/3 bg-white/10" />
                  <div className="h-5 w-2/3 bg-white/10" />
                  <div className="h-3 w-full bg-white/10" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <p className="border-t border-white/10 py-10 text-sm text-[#A7B2AD]">
            {error}
          </p>
        )}

        {/* EMPTY STATE */}
        {!loading && !error && projects.length === 0 && (
          <p className="border-t border-white/10 py-10 text-sm text-[#A7B2AD]">
            Our projects are being prepared. Check back soon.
          </p>
        )}

        {/* PROJECTS */}
        {!loading && !error && projects.length > 0 && (
          <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => (
              <article
                key={project.id}
                className="group overflow-hidden border border-white/10 bg-[#0A291E] transition-colors hover:border-[#9BE53A]/40"
              >
                {/* PROJECT IMAGE */}
                <div className="relative aspect-[4/3] overflow-hidden bg-[#102F23]">
                  {project.cover_image ? (
                    <img
                      src={project.cover_image}
                      alt={project.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center p-6">
                      <span className="text-center text-3xl font-black uppercase tracking-tight text-white/20">
                        {project.title}
                      </span>
                    </div>
                  )}

                  {project.category && (
                    <span className="absolute left-4 top-4 bg-[#071E16] px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-[#9BE53A]">
                      {project.category}
                    </span>
                  )}
                </div>

                {/* PROJECT DETAILS */}
                <div className="p-5 sm:p-6">
                  <div className="mb-3 flex items-start justify-between gap-3">
                    <h3 className="text-xl font-bold text-white">
                      {project.title}
                    </h3>

                    {project.project_url && (
                      <a
                        href={project.project_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Visit ${project.title}`}
                        className="shrink-0 text-[#9BE53A] transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"
                      >
                        <ArrowUpRight size={21} />
                      </a>
                    )}
                  </div>

                  <p className="min-h-[72px] text-sm leading-6 text-[#A7B2AD]">
                    {project.short_description}
                  </p>

                  {/* TECHNOLOGIES */}
                  {project.technologies &&
                    project.technologies.length > 0 && (
                      <div className="mt-5 flex flex-wrap gap-2">
                        {project.technologies.slice(0, 4).map((tech) => (
                          <span
                            key={tech}
                            className="border border-white/10 px-2.5 py-1.5 text-[10px] text-white/60"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    )}

                  {project.project_url && (
                    <a
                      href={project.project_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-6 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#9BE53A] transition-colors hover:text-white"
                    >
                      View Project <ArrowUpRight size={15} />
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}

        {/* VIEW ALL */}
        {!loading && !error && projects.length > 0 && (
          <div className="mt-12 flex justify-center">
            <a
              href="/portfolio"
              className="inline-flex items-center gap-3 border border-[#9BE53A]/50 px-7 py-4 text-xs font-semibold uppercase tracking-widest text-white transition-colors hover:bg-[#9BE53A] hover:text-[#071E16]"
            >
              Explore All Projects
              <ArrowUpRight size={16} />
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
