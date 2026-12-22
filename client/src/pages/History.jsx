import { useEffect, useState } from "react";
import { ChevronDown, ChevronUp, Trash2 } from "lucide-react";
import api from "../api/client.js";
import ExplanationResult from "../components/ExplanationResult.jsx";
import SearchBar from "../components/SearchBar.jsx";
import useKnowledgeSearch from "../hooks/useKnowledgeSearch.js";

export default function History() {
  const [items, setItems] = useState([]);
  const [openId, setOpenId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Search state. Keep these two lines ABOVE the "if (loading)" return below.
  const search = useKnowledgeSearch("history");
  const displayItems = search.results ?? items;

  useEffect(() => {
    async function loadHistory() {
      try {
        const res = await api.get("/explanations");

        const fetchedItems = res.data.explanations || [];

        setItems(fetchedItems);

        if (fetchedItems.length > 0) {
          setOpenId(fetchedItems[0].id);
        }
      } catch {
        setError("Could not load your explanation history.");
      } finally {
        setLoading(false);
      }
    }

    loadHistory();
  }, []);

  async function handleDelete(id) {
    try {
      await api.delete(`/explanations/${id}`);

      setItems((prev) => prev.filter((item) => item.id !== id));
      search.removeResult(id);

      if (openId === id) {
        setOpenId(null);
      }
    } catch {
      setError("Could not delete this explanation. Please try again.");
    }
  }

  function formatDate(date) {
    return new Date(date).toLocaleDateString("en-US", {
      month: "numeric",
      day: "numeric",
      year: "numeric",
    });
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#F7F3EA] text-[#123326]">
        <div className="mx-auto max-w-[1220px] px-6 pb-24 pt-20 sm:px-8 lg:px-10">
          <p className="text-[13px] font-bold uppercase tracking-[0.16em] text-[#496A5D]">
            Your archive
          </p>

          <div className="mt-6 h-10 w-52 animate-pulse rounded bg-[#E4E7DF]" />

          <div className="mt-4 h-5 w-96 max-w-full animate-pulse rounded bg-[#E4E7DF]" />
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F7F3EA] text-[#123326]">
      <div className="mx-auto max-w-[1220px] px-6 pb-24 pt-16 sm:px-8 lg:px-10 lg:pt-20">
        {/* =====================================================
            PAGE HEADER
        ===================================================== */}

        <section>
          <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-[#496A5D]">
            Your archive
          </p>

          <h1 className="mt-5 text-[48px] font-bold leading-[0.98] tracking-[-0.045em] text-[#0F3B2A] sm:text-[58px] lg:text-[62px]">
            Explanation history
          </h1>

          <p className="mt-6 max-w-[700px] text-[17px] leading-7 text-[#496A5D] sm:text-[18px]">
            Every field guide you have generated, arranged newest first.
          </p>
        </section>

        {/* =====================================================
            SEARCH
        ===================================================== */}

        <div className="mt-10">
          <SearchBar
            value={search.query}
            onChange={search.setQuery}
            onSubmit={search.run}
            onClear={search.clear}
            searching={search.searching}
            hasResults={search.results !== null}
            placeholder="Search by meaning, e.g. “how login tokens work”"
          />

          {search.error && (
            <p role="alert" className="mt-3 text-sm text-[#9B351F]">
              {search.error}
            </p>
          )}

          {search.results !== null && (
            <p className="mt-3 text-sm text-[#496A5D]">
              {search.results.length} result
              {search.results.length === 1 ? "" : "s"} for “{search.searchedQuery}”
              {!search.semantic &&
                " · meaning search is unavailable right now, showing keyword matches only"}
            </p>
          )}
        </div>

        {/* =====================================================
            ERROR
        ===================================================== */}

        {error && (
          <div
            role="alert"
            className="mt-7 rounded-[10px] border border-[#F2B8A5] bg-[#FFF0EA] px-5 py-4 text-sm text-[#9B351F]"
          >
            {error}
          </div>
        )}

        {/* =====================================================
            HISTORY LIST
        ===================================================== */}

        <section className="mt-12 border-y-2 border-[#0F3B2A]">
          {displayItems.length === 0 ? (
            <div className="py-20 text-center">
              <p className="text-lg font-semibold text-[#0F3B2A]">
                {search.results !== null
                  ? "No matching explanations."
                  : "No explanations yet."}
              </p>

              <p className="mt-2 text-sm text-[#60766B]">
                {search.results !== null
                  ? "Try different words, or clear the search to see everything."
                  : "Go to your workspace and unpack something complex."}
              </p>
            </div>
          ) : (
            displayItems.map((item, index) => {
              const isOpen = openId === item.id;

              const formattedIndex = String(index + 1).padStart(2, "0");

              return (
                <article
                  key={item.id}
                  className="border-b border-[#CCD5CA] last:border-b-0"
                >
                  {/* =================================================
                      HISTORY ROW
                  ================================================= */}

                  <div className="grid gap-5 py-7 md:grid-cols-[48px_minmax(0,1fr)_auto] md:items-start md:gap-8">
                    {/* NUMBER */}

                    <span className="text-[28px] font-bold leading-none tracking-[-0.04em] text-[#AFC0B3]">
                      {formattedIndex}
                    </span>

                    {/* CONTENT */}

                    <div className="min-w-0">
                      <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#496A5D]">
                        {item.level}
                        {" · "}
                        {item.purpose}
                        {" · "}
                        {formatDate(item.created_at)}
                        {item.match &&
                          item.match !== "keyword" &&
                          item.similarity != null &&
                          ` · ${Math.round(item.similarity * 100)}% match`}
                      </p>

                      <h2 className="mt-3 max-w-[850px] text-[23px] font-bold leading-[1.45] tracking-[-0.02em] text-[#0F3B2A] sm:text-[24px]">
                        {item.ai_response?.title ||
                          item.source_filename ||
                          `${item.input_text.slice(0, 80)}${item.input_text.length > 80 ? "…" : ""}`}
                      </h2>
                    </div>

                    {/* ACTIONS */}

                    <div className="flex items-center gap-3 md:pt-0.5">
                      <button
                        type="button"
                        onClick={() => setOpenId(isOpen ? null : item.id)}
                        className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium text-[#496A5D] transition-colors hover:bg-[#EAEDE5] hover:text-[#0F3B2A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F]"
                      >
                        {isOpen ? (
                          <ChevronUp size={16} />
                        ) : (
                          <ChevronDown size={16} />
                        )}

                        <span>{isOpen ? "Hide" : "View"}</span>
                      </button>

                      <button
                        type="button"
                        aria-label={`Delete explanation ${item.id}`}
                        onClick={() => handleDelete(item.id)}
                        className="inline-flex items-center justify-center rounded-full p-2 text-[#E23D24] transition-colors hover:bg-[#FFE3D6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F]"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </div>

                  {/* =================================================
                      EXPANDED EXPLANATION
                  ================================================= */}

                  {isOpen && (
                    <div className="pb-12 md:pl-[80px]">
                      <ExplanationResult explanation={item} />
                    </div>
                  )}
                </article>
              );
            })
          )}
        </section>
      </div>
    </main>
  );
}