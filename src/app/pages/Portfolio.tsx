
import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import {
  ArrowDown,
  ArrowUpRight,
  Code2,
  Github,
  Linkedin,
  Mail,
  Menu,
  X,
  Layers3,
  Terminal,
  Globe2,
  Sparkles,
} from "lucide-react";

type PortfolioProject = {
  id: string;
  title: string;
  category: string | null;
  short_description: string;
  technologies: string[] | null;
  cover_image: string | null;
  project_url: string | null;
  sort_order: number;
  number: string;
  name: string;
  description: string;
  stack: string[];
  type: string;
  href: string;
};

const capabilities = [
  {
    number: "01",
    title: "Frontend Development",
    description:
      "Building responsive, accessible and interactive interfaces that make digital products easy to use.",
  },
  {
    number: "02",
    title: "Full-stack Development",
    description:
      "Connecting interfaces, databases, authentication and backend services to create complete applications.",
  },
  {
    number: "03",
    title: "Business Applications",
    description:
      "Developing dashboards, management systems and custom tools that help businesses work more efficiently.",
  },
  {
    number: "04",
    title: "API & Payment Integration",
    description:
      "Connecting digital products to external services, payment providers and third-party systems.",
  },
];

const technologies = [
  "React",
  "TypeScript",
  "Next.js",
  "JavaScript",
  "Tailwind CSS",
  "Supabase",
  "PostgreSQL",
  "Node.js",
  "Git",
  "REST APIs",
];

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-6 flex items-center gap-3">
      <span className="h-px w-8 bg-white/50" />
      <span className="text-[10px] font-medium uppercase tracking-[0.28em] text-white/50">
        {children}
      </span>
    </div>
  );
}

function ProjectVisual({
  type,
  name,
}: {
  type: string;
  name: string;
}) {
  if (type === "dashboard") {
    return (
      <div className="relative h-full min-h-[230px] overflow-hidden bg-[#171717] p-5 sm:p-8">
        <div className="absolute inset-0 opacity-[0.06] [background-image:linear-gradient(rgba(255,255,255,.6)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.6)_1px,transparent_1px)] [background-size:24px_24px]" />
        <div className="relative mx-auto max-w-[420px] border border-white/15 bg-[#202020] p-4 shadow-2xl sm:p-5">
          <div className="mb-5 flex items-center justify-between border-b border-white/10 pb-3">
            <span className="text-[9px] font-semibold tracking-[0.2em] text-white/80">
              GONG MANAGEMENTS
            </span>
            <span className="h-2 w-2 rounded-full bg-white/60" />
          </div>
          <div className="mb-4 grid grid-cols-3 gap-2">
            {["Overview", "Revenue", "Orders"].map((item) => (
              <div key={item} className="bg-white/[0.06] p-3">
                <div className="mb-2 h-1 w-8 bg-white/20" />
                <div className="h-3 w-12 bg-white/70" />
                <p className="mt-2 text-[7px] text-white/35">{item}</p>
              </div>
            ))}
          </div>
          <div className="flex h-20 items-end gap-2 border-b border-white/10 pb-2">
            {[35, 55, 42, 75, 48, 90, 65, 100, 70, 85].map((height, i) => (
              <div
                key={i}
                className="flex-1 bg-white/60"
                style={{ height: `${height}%` }}
              />
            ))}
          </div>
          <div className="mt-4 flex gap-3">
            <div className="h-8 flex-1 bg-white/[0.07]" />
            <div className="h-8 w-1/3 bg-white/[0.07]" />
          </div>
        </div>
        <span className="absolute bottom-4 right-5 text-[9px] uppercase tracking-[0.2em] text-white/30">
          Application interface
        </span>
      </div>
    );
  }

  if (type === "solar") {
    return (
      <div className="relative flex min-h-[230px] items-center justify-center overflow-hidden bg-[#242820] p-8">
        <div className="absolute inset-0 opacity-20 [background-image:linear-gradient(135deg,transparent_45%,rgba(255,255,255,.2)_46%,transparent_47%)] [background-size:35px_35px]" />
        <div className="relative max-w-sm text-center">
          <div className="mb-5 text-[9px] uppercase tracking-[0.35em] text-white/55">
            Energy for a better tomorrow
          </div>
          <h3 className="text-4xl font-black uppercase leading-[0.9] tracking-[-0.06em] text-white sm:text-5xl">
            POWER
            <br />
            YOUR
            <br />
            WORLD.
          </h3>
          <div className="mx-auto mt-6 h-px w-16 bg-white/40" />
          <p className="mt-3 text-[9px] uppercase tracking-[0.2em] text-white/55">
            Solar energy solutions
          </p>
        </div>
        <span className="absolute bottom-4 right-5 text-[9px] uppercase tracking-[0.2em] text-white/35">
          Business website
        </span>
      </div>
    );
  }

  if (type === "craft") {
    return (
      <div className="relative flex min-h-[230px] items-center justify-center overflow-hidden bg-[#d7d3cc] p-8">
        <div className="absolute left-5 top-5 text-[9px] uppercase tracking-[0.2em] text-black/45">
          C R A F T W E L L
        </div>
        <div className="max-w-sm text-center text-[#191919]">
          <div className="mb-4 text-[9px] uppercase tracking-[0.3em]">
            Thoughtful design. Purposeful work.
          </div>
          <h3 className="text-5xl font-black uppercase leading-[0.88] tracking-[-0.07em] sm:text-6xl">
            MADE
            <br />
            WITH
            <br />
            PURPOSE.
          </h3>
          <div className="mx-auto mt-6 h-px w-12 bg-black/50" />
        </div>
        <span className="absolute bottom-4 right-5 text-[9px] uppercase tracking-[0.2em] text-black/40">
          Digital experience
        </span>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-[230px] items-center justify-center overflow-hidden bg-[#111] p-8">
      <div className="absolute inset-0 opacity-10 [background-image:radial-gradient(#fff_1px,transparent_1px)] [background-size:18px_18px]" />
      <div className="relative text-center">
        <div className="mb-3 text-[9px] uppercase tracking-[0.5em] text-white/40">
          Digital development
        </div>
        <h3 className="text-6xl font-black tracking-[-0.09em] text-white sm:text-7xl">
          OCTAAS<span className="text-white/30">.</span>
        </h3>
        <p className="mt-4 text-[9px] uppercase tracking-[0.25em] text-white/45">
          Ideas into digital experiences
        </p>
      </div>
      <span className="absolute bottom-4 right-5 text-[9px] uppercase tracking-[0.2em] text-white/30">
        Personal venture
      </span>
    </div>
  );
}

export default function Portfolio() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [projects, setProjects] = useState<PortfolioProject[]>([]);
  const [projectsLoading, setProjectsLoading] = useState(true);
  const [projectsError, setProjectsError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadProjects() {
      setProjectsLoading(true);
      setProjectsError("");

      const { data, error } = await supabase
        .from("projects")
        .select(
          "id, title, category, short_description, technologies, cover_image, project_url, sort_order"
        )
        .eq("published", true)
        .order("sort_order", { ascending: true });

      if (cancelled) return;

      if (error) {
        console.error("Could not load portfolio projects:", error);
        setProjectsError("Projects are temporarily unavailable. Please check back soon.");
        setProjects([]);
        setProjectsLoading(false);
        return;
      }

      const formattedProjects: PortfolioProject[] = (data ?? []).map(
        (project, index) => {
          const title = project.title ?? "Untitled project";
          const slug = title.toLowerCase();

          let visualType = "octaas";
          if (slug.includes("gong") || slug.includes("management")) {
            visualType = "dashboard";
          } else if (slug.includes("solar")) {
            visualType = "solar";
          } else if (slug.includes("craft")) {
            visualType = "craft";
          }

          return {
            ...project,
            number: String(index + 1).padStart(2, "0"),
            name: title,
            description: project.short_description,
            stack: project.technologies ?? [],
            type: visualType,
            href: project.project_url ?? "",
          };
        }
      );

      setProjects(formattedProjects);
      setProjectsLoading(false);
    }

    loadProjects();

    return () => {
      cancelled = true;
    };
  }, []);

  const closeMenu = () => setMenuOpen(false);

  return (
    <main className="min-h-screen overflow-hidden bg-[#080808] font-sans text-white selection:bg-white selection:text-black">
      {/* NAVIGATION */}
      <header className="relative z-50 border-b border-white/10">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-5 sm:px-10 lg:px-16">
          <a
            href="#home"
            className="text-lg font-black tracking-[-0.06em]"
            onClick={closeMenu}
          >
            E<span className="text-white/40">.</span>
          </a>

          <nav className="hidden items-center gap-9 md:flex">
            {[
              ["Work", "#work"],
              ["About", "#about"],
              ["Capabilities", "#capabilities"],
              ["Contact", "#contact"],
            ].map(([label, href]) => (
              <a
                key={label}
                href={href}
                className="text-[10px] uppercase tracking-[0.2em] text-white/55 transition hover:text-white"
              >
                {label}
              </a>
            ))}
          </nav>

          <a
            href="#contact"
            className="hidden items-center gap-2 border border-white/25 px-5 py-3 text-[9px] uppercase tracking-[0.2em] transition hover:bg-white hover:text-black md:flex"
          >
            Start a conversation <ArrowUpRight size={13} />
          </a>

          <button
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen(!menuOpen)}
            className="flex h-10 w-10 items-center justify-center border border-white/20 md:hidden"
          >
            {menuOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>

        {menuOpen && (
          <nav className="absolute left-0 right-0 top-full flex flex-col border-b border-white/10 bg-[#080808] px-6 py-6 md:hidden">
            {[
              ["Work", "#work"],
              ["About", "#about"],
              ["Capabilities", "#capabilities"],
              ["Contact", "#contact"],
            ].map(([label, href]) => (
              <a
                key={label}
                href={href}
                onClick={closeMenu}
                className="border-b border-white/10 py-4 text-xs uppercase tracking-[0.2em] text-white/70"
              >
                {label}
              </a>
            ))}
            <a
              href="/oracle-of-wisdom"
              onClick={closeMenu}
              className="py-4 text-xs uppercase tracking-[0.2em] text-white"
            >
              Oracle of Wisdom ↗
            </a>
          </nav>
        )}
      </header>

      {/* HERO */}
      <section
        id="home"
        className="relative isolate mx-auto flex min-h-[760px] max-w-[1440px] items-center justify-center overflow-hidden px-4 pt-20 sm:min-h-[850px] sm:px-8 lg:min-h-[900px] lg:px-16"
      >
        {/* Oversized typography sits BEHIND the transparent portrait. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 flex flex-col justify-center overflow-hidden pb-8"
        >
          <span className="block -translate-x-[5%] whitespace-nowrap text-left text-[clamp(7rem,25vw,23rem)] font-black uppercase leading-[0.7] tracking-[-0.105em] text-white/[0.13]">
            THINK
          </span>
          <span className="block translate-x-[2%] whitespace-nowrap text-right text-[clamp(7rem,25vw,23rem)] font-black uppercase leading-[0.7] tracking-[-0.105em] text-white/[0.9]">
            BUILD
          </span>
          <span className="block -translate-x-[7%] whitespace-nowrap text-left text-[clamp(7rem,25vw,23rem)] font-black uppercase leading-[0.7] tracking-[-0.105em] text-white/[0.13]">
            CREATE
          </span>
        </div>

        {/* Transparent cut-out portrait sits above the typography. */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex h-[78%] items-end justify-center sm:h-[86%] lg:h-[91%]">
          <img
            src="/images/emmanuel-portrait1.png"
            alt="Emmanuel Izuchukwu"
            className="h-full max-h-full w-auto max-w-[112%] object-contain object-bottom"
          />
        </div>

        {/* Edge labels remain above the portrait and background typography. */}
        <div className="absolute left-5 top-9 z-20 sm:left-10 sm:top-12 lg:left-16">
          <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-white">
            Emmanuel Izuchukwu
          </p>
          <p className="mt-2 text-[9px] uppercase tracking-[0.2em] text-white/40">
            Developer · Builder
          </p>
        </div>

        <div className="absolute right-5 top-9 z-20 text-right sm:right-10 sm:top-12 lg:right-16">
          <p className="text-[9px] uppercase tracking-[0.22em] text-white/45">
            Independent thinking
          </p>
          <p className="mt-2 text-[9px] uppercase tracking-[0.22em] text-white/45">
            Practical technology
          </p>
        </div>

        <div className="absolute bottom-8 left-5 z-30 max-w-[230px] sm:bottom-10 sm:left-10 sm:max-w-[300px] lg:bottom-14 lg:left-16">
          <p className="text-xs leading-6 text-white/65 sm:text-sm sm:leading-7">
            I turn ideas into useful digital products, business platforms and
            meaningful web experiences.
          </p>
          <a
            href="#work"
            className="mt-5 inline-flex items-center gap-3 border-b border-white/50 pb-2 text-[10px] font-semibold uppercase tracking-[0.2em] transition hover:border-white"
          >
            Explore my work <ArrowDown size={14} />
          </a>
        </div>

        <div className="absolute bottom-8 right-5 z-30 hidden text-[9px] uppercase tracking-[0.25em] text-white/35 sm:bottom-10 sm:right-10 sm:block lg:bottom-14 lg:right-16">
          Scroll to discover
        </div>
      </section>

      {/* INTRODUCTION STRIP */}
      <section className="border-y border-white/10 bg-[#101010]">
        <div className="mx-auto grid max-w-[1440px] gap-8 px-5 py-12 sm:px-10 md:grid-cols-[1fr_2fr] md:items-center lg:px-16">
          <p className="text-[10px] uppercase tracking-[0.3em] text-white/40">
            My perspective
          </p>
          <p className="max-w-[850px] text-xl font-medium leading-relaxed tracking-tight text-white/80 sm:text-2xl">
            Technology is most powerful when it solves real problems. I build
            with that principle in mind — understanding the need before
            writing the code.
          </p>
        </div>
      </section>

      {/* SELECTED WORK */}
      <section
        id="work"
        className="mx-auto max-w-[1440px] px-5 py-24 sm:px-10 sm:py-32 lg:px-16"
      >
        <div className="mb-14 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <SectionLabel>Selected work</SectionLabel>
            <h2 className="text-5xl font-black uppercase leading-[0.9] tracking-[-0.07em] sm:text-7xl">
              THINGS I'VE
              <br />
              <span className="text-white/35">BUILT.</span>
            </h2>
          </div>
          <p className="max-w-[300px] text-sm leading-6 text-white/45">
            A selection of digital products, platforms and experiences I've
            worked on.
          </p>
        </div>

        {projectsLoading ? (
          <p className="border-t border-white/15 py-10 text-sm text-white/45">
            Loading selected work...
          </p>
        ) : projectsError ? (
          <p className="border-t border-white/15 py-10 text-sm text-white/45">
            {projectsError}
          </p>
        ) : projects.length === 0 ? (
          <p className="border-t border-white/15 py-10 text-sm text-white/45">
            New projects are being prepared. Check back soon.
          </p>
        ) : (
          <div className="grid gap-12 md:grid-cols-2 md:gap-x-7 md:gap-y-16">
            {projects.map((project) => (
              <article key={project.id} className="group">
                <div className="relative overflow-hidden border border-white/10">
                  {project.cover_image ? (
                    <img
                      src={project.cover_image}
                      alt={`${project.name} project preview`}
                      loading="lazy"
                      className="block aspect-[4/3] min-h-[230px] w-full object-cover"
                    />
                  ) : (
                    <ProjectVisual type={project.type} name={project.name} />
                  )}

                  {project.href && (
                    <a
                      href={project.href}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Visit ${project.name}`}
                      className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition duration-300 hover:bg-black/50 hover:opacity-100"
                    >
                      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-black">
                        <ArrowUpRight size={22} />
                      </span>
                    </a>
                  )}
                </div>

                <div className="mt-5 flex items-start justify-between gap-4">
                  <div>
                    <p className="mb-2 text-[9px] uppercase tracking-[0.25em] text-white/40">
                      {project.number} / {project.category || "Selected project"}
                    </p>
                    <h3 className="text-2xl font-bold tracking-tight sm:text-3xl">
                      {project.href ? (
                        <a
                          href={project.href}
                          target="_blank"
                          rel="noreferrer"
                          className="transition hover:text-white/60"
                        >
                          {project.name}
                        </a>
                      ) : (
                        project.name
                      )}
                    </h3>
                  </div>

                  {project.href && (
                    <a
                      href={project.href}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Open ${project.name}`}
                      className="mt-2 text-white/50 transition hover:text-white"
                    >
                      <ArrowUpRight size={21} />
                    </a>
                  )}
                </div>

                <p className="mt-3 max-w-[470px] text-sm leading-6 text-white/50">
                  {project.description}
                </p>

                {project.stack.length > 0 && (
                  <div className="mt-5 flex flex-wrap gap-2">
                    {project.stack.map((tech) => (
                      <span
                        key={tech}
                        className="border border-white/15 px-3 py-2 text-[9px] uppercase tracking-[0.12em] text-white/50"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      {/* ABOUT */}
      <section id="about" className="border-y border-white/10 bg-[#111]">
        <div className="mx-auto grid max-w-[1440px] gap-12 px-5 py-24 sm:px-10 sm:py-32 lg:grid-cols-[0.8fr_1.2fr] lg:gap-24 lg:px-16">
          <div>
            <SectionLabel>A little about me</SectionLabel>
            <h2 className="text-5xl font-black uppercase leading-[0.9] tracking-[-0.07em] sm:text-7xl">
              MORE THAN
              <br />
              <span className="text-white/35">JUST CODE.</span>
            </h2>
          </div>

          <div className="max-w-[650px]">
            <p className="text-xl leading-relaxed text-white/85 sm:text-2xl">
              I see software development as a way to turn ideas into things
              people can actually use.
            </p>

            <p className="mt-7 text-sm leading-8 text-white/50">
              My interest in technology goes beyond writing code. I'm
              interested in understanding how businesses work, identifying
              problems worth solving and building digital solutions around
              those needs.
            </p>

            <p className="mt-5 text-sm leading-8 text-white/50">
              I'm constantly learning, experimenting and improving my
              approach to building software. Every project is an opportunity
              to think more deeply, work more intelligently and create
              something useful.
            </p>

            <div className="mt-10 grid grid-cols-2 gap-6 border-t border-white/10 pt-7">
              <div>
                <Code2 size={20} className="mb-4 text-white/65" />
                <h3 className="text-sm font-semibold">Problem solving</h3>
                <p className="mt-2 text-xs leading-6 text-white/40">
                  Understanding the problem before choosing the technology.
                </p>
              </div>
              <div>
                <Sparkles size={20} className="mb-4 text-white/65" />
                <h3 className="text-sm font-semibold">Continuous learning</h3>
                <p className="mt-2 text-xs leading-6 text-white/40">
                  Exploring better ways to design and build digital products.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CAPABILITIES */}
      <section
        id="capabilities"
        className="mx-auto max-w-[1440px] px-5 py-24 sm:px-10 sm:py-32 lg:px-16"
      >
        <div className="mb-14">
          <SectionLabel>What I do</SectionLabel>
          <h2 className="text-5xl font-black uppercase leading-[0.9] tracking-[-0.07em] sm:text-7xl">
            MY
            <br />
            <span className="text-white/35">CAPABILITIES.</span>
          </h2>
        </div>

        <div className="border-t border-white/15">
          {capabilities.map((item) => (
            <div
              key={item.number}
              className="grid gap-4 border-b border-white/15 py-8 transition hover:bg-white/[0.025] sm:grid-cols-[70px_1fr_1fr] sm:items-center sm:gap-8 sm:py-10"
            >
              <span className="text-xs text-white/35">{item.number}</span>
              <h3 className="text-xl font-semibold tracking-tight sm:text-2xl">
                {item.title}
              </h3>
              <p className="max-w-[430px] text-sm leading-7 text-white/45">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* TECHNOLOGY */}
      <section className="border-y border-white/10 bg-[#111]">
        <div className="mx-auto grid max-w-[1440px] gap-12 px-5 py-20 sm:px-10 sm:py-28 lg:grid-cols-[0.8fr_1.2fr] lg:gap-24 lg:px-16">
          <div>
            <SectionLabel>Tools of my trade</SectionLabel>
            <h2 className="text-5xl font-black uppercase leading-[0.9] tracking-[-0.07em] sm:text-7xl">
              THE
              <br />
              <span className="text-white/35">TECH STACK.</span>
            </h2>
            <p className="mt-7 max-w-[340px] text-sm leading-7 text-white/45">
              The technologies I use to design, develop and deliver digital
              products.
            </p>
          </div>

          <div className="flex flex-wrap content-start gap-3">
            {technologies.map((tech) => (
              <span
                key={tech}
                className="border border-white/20 px-5 py-4 text-xs tracking-wide text-white/75 transition hover:bg-white hover:text-black"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* APPROACH */}
      <section className="mx-auto max-w-[1440px] px-5 py-24 sm:px-10 sm:py-32 lg:px-16">
        <div className="mb-14">
          <SectionLabel>How I approach projects</SectionLabel>
          <h2 className="text-5xl font-black uppercase leading-[0.9] tracking-[-0.07em] sm:text-7xl">
            THINK.
            <span className="text-white/35"> BUILD.</span>
            <br />
            DELIVER.
          </h2>
        </div>

        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: <Globe2 size={21} />,
              number: "01",
              title: "Understand",
              text: "Understand the idea, the users and the actual problem that needs solving.",
            },
            {
              icon: <Layers3 size={21} />,
              number: "02",
              title: "Plan",
              text: "Choose the right approach, define the features and structure the solution.",
            },
            {
              icon: <Terminal size={21} />,
              number: "03",
              title: "Build",
              text: "Turn the plan into a functional, responsive and reliable digital product.",
            },
            {
              icon: <Code2 size={21} />,
              number: "04",
              title: "Deliver",
              text: "Test, refine and deploy the product so it is ready for real users.",
            },
          ].map((step) => (
            <div key={step.number} className="border-t border-white/25 pt-6">
              <div className="mb-8 flex items-center justify-between">
                <span className="text-white/65">{step.icon}</span>
                <span className="text-[10px] text-white/35">{step.number}</span>
              </div>
              <h3 className="text-xl font-semibold">{step.title}</h3>
              <p className="mt-4 text-sm leading-7 text-white/45">
                {step.text}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ORACLE OF WISDOM */}
      <section className="border-y border-white/10 bg-[#111]">
        <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-10 px-5 py-20 sm:px-10 sm:py-28 lg:flex-row lg:items-center lg:px-16">
          <div className="max-w-[700px]">
            <SectionLabel>Beyond technology</SectionLabel>
            <h2 className="text-5xl font-black uppercase leading-[0.9] tracking-[-0.07em] sm:text-7xl">
              ORACLE
              <br />
              <span className="text-white/35">OF WISDOM.</span>
            </h2>
            <p className="mt-7 max-w-[520px] text-sm leading-7 text-white/50">
              A personal space for ideas, lessons, reflections and practical
              knowledge about growth, discipline, skills and the things that
              shape how we live and think.
            </p>
          </div>

          <a
            href="/oracle-of-wisdom"
            className="inline-flex w-fit items-center gap-4 border border-white/30 px-7 py-5 text-[10px] uppercase tracking-[0.2em] transition hover:bg-white hover:text-black"
          >
            Explore the journal <ArrowUpRight size={16} />
          </a>
        </div>
      </section>

      {/* CONTACT */}
      <section
        id="contact"
        className="mx-auto max-w-[1440px] px-5 py-28 sm:px-10 sm:py-36 lg:px-16"
      >
        <SectionLabel>Have something in mind?</SectionLabel>

        <h2 className="max-w-[1100px] text-[clamp(3.5rem,10vw,9rem)] font-black uppercase leading-[0.8] tracking-[-0.085em]">
          LET'S MAKE
          <br />
          <span className="text-white/35">IT HAPPEN.</span>
        </h2>

        <div className="mt-12 flex flex-col justify-between gap-10 border-t border-white/15 pt-8 sm:flex-row sm:items-end">
          <div>
            <p className="max-w-[400px] text-sm leading-7 text-white/50">
              Have a project, an idea or a problem that needs a digital
              solution? Let's start a conversation.
            </p>

            <a
              href="mailto:hello@octadevs.com.ng"
              className="mt-7 inline-flex items-center gap-3 border-b border-white/50 pb-3 text-lg transition hover:border-white"
            >
              Get in touch <ArrowUpRight size={19} />
            </a>
          </div>

          <div className="flex flex-wrap gap-5">
            <a
              href="https://github.com/OmegasDev"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-white/55 transition hover:text-white"
            >
              <Github size={15} /> GitHub
            </a>
            <a
              href="#contact"
              className="flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-white/55 transition hover:text-white"
            >
              <Linkedin size={15} /> LinkedIn
            </a>
            <a
              href="mailto:hello@octadevs.com.ng"
              className="flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-white/55 transition hover:text-white"
            >
              <Mail size={15} /> Email
            </a>
          </div>
        </div>
      </section>

      
{/* FOOTER */}
<footer className="border-t border-white/10">
  <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-5 px-5 py-7 sm:flex-row sm:items-center sm:px-10 lg:px-16">
    <a
      href="#home"
      className="text-sm font-black tracking-[-0.05em]"
    >
      E<span className="text-white/40">.</span>
    </a>

    <p className="text-[9px] uppercase tracking-[0.2em] text-white/35">
      © {new Date().getFullYear()} Emmanuel Izuchukwu. All rights reserved.
    </p>

    <div className="flex items-center gap-6">
      <a
        href="/admin/login"
        className="text-[9px] uppercase tracking-[0.2em] text-white/35 transition hover:text-white"
      >
        Admin
      </a>

      <a
        href="#home"
        className="inline-flex items-center gap-2 text-[9px] uppercase tracking-[0.2em] text-white/45 transition hover:text-white"
      >
        Back to top <ArrowUpRight size={12} />
      </a>
    </div>
  </div>
</footer>

    </main>
  );
}
