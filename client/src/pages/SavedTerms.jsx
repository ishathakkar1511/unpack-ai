import { useEffect, useState } from 'react';
import { BookMarked, Trash2 } from 'lucide-react';
import api from '../api/client.js';

export default function SavedTerms() {
  const [terms, setTerms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadTerms() {
      try {
        const res = await api.get('/saved-terms');
        setTerms(res.data.saved_terms || []);
      } catch {
        setError('Could not load your saved terms.');
      } finally {
        setLoading(false);
      }
    }

    loadTerms();
  }, []);

  async function handleDelete(id) {
    try {
      await api.delete(`/saved-terms/${id}`);

      setTerms((prev) =>
        prev.filter((term) => term.id !== id)
      );
    } catch {
      setError('Could not delete this term. Please try again.');
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#F7F3EA] text-[#123326]">
        <div className="mx-auto max-w-[1220px] px-6 pb-24 pt-16 sm:px-8 lg:px-10 lg:pt-20">

          <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-[#496A5D]">
            Personal glossary
          </p>

          <div className="mt-5 h-14 w-64 animate-pulse rounded bg-[#E4E7DF]" />

          <div className="mt-5 h-5 w-[520px] max-w-full animate-pulse rounded bg-[#E4E7DF]" />

          <div className="mt-12 border-y-2 border-[#0F3B2A]">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="flex gap-8 border-b border-[#CCD5CA] py-8 last:border-b-0"
              >
                <div className="h-8 w-8 animate-pulse rounded bg-[#DDE4DA]" />
                <div className="flex-1 space-y-3">
                  <div className="h-6 w-32 animate-pulse rounded bg-[#DDE4DA]" />
                  <div className="h-4 w-2/3 animate-pulse rounded bg-[#E4E7DF]" />
                </div>
              </div>
            ))}
          </div>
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

          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">

            <div>
              <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-[#496A5D]">
                Personal glossary
              </p>

              <h1 className="mt-5 text-[48px] font-bold leading-[0.98] tracking-[-0.045em] text-[#0F3B2A] sm:text-[58px] lg:text-[62px]">
                Saved terms
              </h1>

              <p className="mt-6 max-w-[720px] text-[17px] leading-7 text-[#496A5D] sm:text-[18px]">
                The language worth keeping, collected from explanations
                along the way.
              </p>
            </div>


            {/* TERM COUNT */}

            <div className="flex items-center gap-3 pb-1 text-sm font-medium text-[#496A5D]">
              <BookMarked size={19} />

              <span>
                {terms.length}{' '}
                {terms.length === 1 ? 'term' : 'terms'}
              </span>
            </div>

          </div>

        </section>


        {/* =====================================================
            ERROR MESSAGE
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
            TERMS
        ===================================================== */}

        <section className="mt-12 border-y-2 border-[#0F3B2A]">

          {/* EMPTY STATE */}

          {terms.length === 0 ? (
            <div className="py-20 text-center">

              <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-[#E5EDE3] text-[#496A5D]">
                <BookMarked size={21} />
              </div>

              <h2 className="mt-5 text-xl font-bold text-[#0F3B2A]">
                No saved terms yet
              </h2>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#60766B]">
                Save useful terms from any explanation and they'll appear
                here in your personal glossary.
              </p>

            </div>
          ) : (

            terms.map((term, index) => {

              const formattedIndex = String(index + 1).padStart(
                2,
                '0'
              );

              return (
                <article
                  key={term.id}
                  className="border-b border-[#CCD5CA] last:border-b-0"
                >

                  <div className="grid gap-5 py-7 sm:grid-cols-[48px_minmax(170px,220px)_1fr_auto] sm:items-start sm:gap-8">

                    {/* NUMBER */}

                    <span className="text-[28px] font-bold leading-none tracking-[-0.04em] text-[#AFC0B3]">
                      {formattedIndex}
                    </span>


                    {/* TERM */}

                    <div>
                      <h2 className="text-[23px] font-bold leading-tight tracking-[-0.02em] text-[#0F3B2A]">
                        {term.term}
                      </h2>

                      <p className="mt-2 text-[12px] font-semibold uppercase tracking-[0.12em] text-[#60766B]">
                        {term.category || 'Saved knowledge'}
                      </p>
                    </div>


                    {/* MEANING */}

                    <p className="max-w-[650px] text-[17px] leading-7 text-[#496A5D]">
                      {term.meaning}
                    </p>


                    {/* DELETE */}

                    <button
                      type="button"
                      onClick={() => handleDelete(term.id)}
                      className="group inline-flex items-center gap-2 self-start rounded-full px-3 py-2 text-sm font-medium text-[#E23D24] transition-colors hover:bg-[#FFE3D6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] sm:justify-self-end"
                    >
                      <Trash2
                        size={17}
                        className="transition-transform duration-200 group-hover:scale-105"
                      />

                      <span>Delete</span>
                    </button>

                  </div>

                </article>
              );
            })

          )}

        </section>

      </div>
    </main>
  );
}