
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { supabase } from "../../lib/supabase";
import NewsletterSignup from "../components/NewsletterSignup";
type Article = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  category: string | null;
  cover_image: string | null;
  featured: boolean;
  published_at: string | null;
};

export default function OracleOfWisdom() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadArticles() {
      const { data, error } = await supabase
        .from("articles")
        .select(
          "id, title, slug, excerpt, category, cover_image, featured, published_at"
        )
        .eq("published", true)
        .order("published_at", { ascending: false });

      if (error) {
        setError("We couldn't load the journal. Please try again.");
      } else {
        setArticles(data ?? []);
      }

      setLoading(false);
    }

    loadArticles();
  }, []);

  const featuredArticle = articles.find((article) => article.featured);
  const otherArticles = articles.filter(
    (article) => article.id !== featuredArticle?.id
  );

  function formatDate(date: string | null) {
    if (!date) return "Recently published";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  return (
    <main className="min-h-screen bg-[#f5f5f2] text-[#20211f]">
      {/* HEADER */}
      <header className="border-b border-[#20211f]/15">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-6 py-6 md:px-12">
          <Link to="/oracle-of-wisdom" className="flex items-center gap-2">
            <span className="text-2xl font-black tracking-[-0.08em]">
              ORACLE
            </span>
            <span className="mt-2 text-[9px] font-semibold tracking-[0.25em] text-[#777872]">
              OF WISDOM
            </span>
          </Link>

          <nav className="flex items-center gap-7 text-xs font-semibold uppercase tracking-[0.12em]">
            <a href="#journal" className="hover:text-[#777872]">
              Journal
            </a>
            <a href="#about" className="hover:text-[#777872]">
              About
            </a>
          </nav>
        </div>
      </header>

      {/* HERO */}
      <section className="mx-auto max-w-[1440px] px-6 pb-20 pt-24 md:px-12 md:pb-32 md:pt-36">
        <div className="mb-8 flex items-center gap-3">
         
          <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#777872]">
            An independent journal of ideas
          </p>
        </div>

        <h1 className="max-w-6xl text-[clamp(3.5rem,9vw,8.5rem)] font-black leading-[0.91] tracking-[-0.075em]">
          THINK
          <br />
          BEYOND
          <br />
          <span className="font-serif font-normal italic tracking-[-0.065em]">
            THE OBVIOUS.
          </span>
        </h1>

        <div className="mt-12 grid gap-8 border-t border-[#20211f]/20 pt-7 md:grid-cols-2 md:items-end">
          <p className="max-w-lg text-lg leading-8 text-[#62635e] md:text-xl">
            A place for ideas that challenge assumptions, examine life and
            make us better at understanding the world around us.
          </p>

          <div className="flex md:justify-end">
            <a
              href="#journal"
              className="border-b border-[#20211f] pb-2 text-xs font-bold uppercase tracking-[0.18em] hover:text-[#777872]"
            >
              Explore the journal ↓
            </a>
          </div>
        </div>
      </section>

      {/* JOURNAL */}
      <section
        id="journal"
        className="border-y border-[#20211f]/15 bg-[#eeefeb] px-6 py-20 md:px-12 md:py-28"
      >
        <div className="mx-auto max-w-[1440px]">
          <div className="mb-12 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="mb-4 text-[10px] font-bold uppercase tracking-[0.25em] text-[#777872]">
                The journal
              </p>
              <h2 className="font-serif text-5xl tracking-tight md:text-7xl">
                Ideas worth exploring.
              </h2>
            </div>

            <p className="text-xs uppercase tracking-[0.12em] text-[#777872]">
              {articles.length} published {articles.length === 1 ? "essay" : "essays"}
            </p>
          </div>

          {loading && (
            <p className="py-20 text-sm text-[#777872]">
              Loading the journal...
            </p>
          )}

          {error && (
            <p className="py-20 text-sm text-red-700">{error}</p>
          )}

          {!loading && !error && articles.length === 0 && (
            <div className="border-y border-[#20211f]/15 py-24">
              <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-[#777872]">
                A new publication
              </p>
              <h3 className="max-w-2xl font-serif text-4xl leading-tight md:text-6xl">
                Every meaningful conversation begins with an idea.
              </h3>
              <p className="mt-6 max-w-md text-sm leading-7 text-[#777872]">
                Our first essays are on their way. Come back to explore the
                ideas and principles we will be examining.
              </p>
            </div>
          )}

          {!loading && !error && featuredArticle && (
            <Link
              to={`/oracle-of-wisdom/${featuredArticle.slug}`}
              className="group mb-16 grid overflow-hidden border border-[#20211f]/15 bg-[#f8f8f5] md:grid-cols-2"
            >
              <div className="aspect-[5/4] overflow-hidden bg-[#dfe0db]">
                {featuredArticle.cover_image ? (
                  <img
                    src={featuredArticle.cover_image}
                    alt={featuredArticle.title}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <span className="font-serif text-4xl italic text-[#777872]">
                      The featured essay
                    </span>
                  </div>
                )}
              </div>

              <div className="flex flex-col justify-center p-8 md:p-14 lg:p-20">
                <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#777872]">
                  Editor's selection
                </p>

                <h3 className="mt-7 font-serif text-4xl leading-[1.1] tracking-tight md:text-5xl lg:text-6xl">
                  {featuredArticle.title}
                </h3>

                {featuredArticle.excerpt && (
                  <p className="mt-6 text-base leading-8 text-[#696a65]">
                    {featuredArticle.excerpt}
                  </p>
                )}

                <div className="mt-9 flex flex-wrap items-center gap-3 border-t border-[#20211f]/15 pt-5 text-[10px] font-semibold uppercase tracking-[0.13em] text-[#777872]">
                  <span>{featuredArticle.category || "Essay"}</span>
                  <span>·</span>
                  <span>{formatDate(featuredArticle.published_at)}</span>
                </div>

                <span className="mt-9 text-xs font-bold uppercase tracking-[0.16em]">
                  Read the essay ↗
                </span>
              </div>
            </Link>
          )}

          {!loading && !error && otherArticles.length > 0 && (
            <>
              <div className="mb-9 flex items-center justify-between border-b border-[#20211f]/15 pb-5">
                <h3 className="text-xs font-bold uppercase tracking-[0.2em]">
                  More from the journal
                </h3>
                <span className="text-xs text-[#777872]">
                  Latest publications
                </span>
              </div>

              <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
                {otherArticles.map((article, index) => (
                  <Link
                    key={article.id}
                    to={`/oracle-of-wisdom/${article.slug}`}
                    className="group"
                  >
                    <div className="mb-6 aspect-[4/3] overflow-hidden bg-[#dfe0db]">
                      {article.cover_image ? (
                        <img
                          src={article.cover_image}
                          alt={article.title}
                          className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center font-serif text-3xl italic text-[#777872]">
                          Oracle.
                        </div>
                      )}
                    </div>

                    <div className="mb-4 flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.17em] text-[#777872]">
                      <span>{article.category || "Essay"}</span>
                      <span>0{index + 1}</span>
                    </div>

                    <h3 className="font-serif text-3xl leading-tight tracking-tight group-hover:text-[#666760]">
                      {article.title}
                    </h3>

                    {article.excerpt && (
                      <p className="mt-4 line-clamp-3 text-sm leading-7 text-[#696a65]">
                        {article.excerpt}
                      </p>
                    )}

                    <p className="mt-6 text-[10px] uppercase tracking-[0.15em] text-[#777872]">
                      {formatDate(article.published_at)}
                    </p>
                  </Link>
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      {/* ABOUT */}
      <section
        id="about"
        className="mx-auto grid max-w-[1440px] gap-12 px-6 py-24 md:grid-cols-2 md:items-center md:px-12 md:py-36"
      >
        <div>
          <p className="mb-6 text-[10px] font-bold uppercase tracking-[0.25em] text-[#777872]">
            Why Oracle exists
          </p>
          <h2 className="font-serif text-5xl leading-[1.1] tracking-tight md:text-7xl">
            The quality of our thinking matters.
          </h2>
        </div>

        <div className="max-w-xl md:ml-auto">
          <p className="text-lg leading-9 text-[#62635e]">
            We believe a thoughtful life is built through curiosity,
            understanding and deliberate action. Not every popular idea is
            worth accepting. Not every familiar belief is worth keeping.
          </p>

          <p className="mt-6 text-lg leading-9 text-[#62635e]">
            Oracle of Wisdom explores the principles behind personal growth,
            human behaviour, work, relationships, discipline and the decisions
            that shape a lifetime.
          </p>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#20211f] px-6 py-12 text-[#f5f5f2] md:px-12">
        <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-8 md:flex-row md:items-end">
          <div>
            <p className="text-3xl font-black tracking-[-0.08em]">
              ORACLE.
            </p>
            <p className="mt-3 text-xs tracking-[0.12em] text-white/50">
              A journal of ideas, principles and life.
            </p>
          </div>

          <div className="text-xs leading-7 text-white/50 md:text-right">
            <p>Think carefully. Question deeply. Live intentionally.</p>
            <p>© {new Date().getFullYear()} Oracle of Wisdom.</p>
          </div>
        </div>
      </footer>
      <NewsletterSignup />
    </main>
  );
}
