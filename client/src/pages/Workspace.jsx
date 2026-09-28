import { useState } from 'react';
import { Sparkles, CheckCircle2 } from 'lucide-react';
import api from '../api/client.js';
import ExplanationForm from '../components/ExplanationForm.jsx';
import ExplanationResult from '../components/ExplanationResult.jsx';

export default function Workspace() {
  const [explanation, setExplanation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [savedMsg, setSavedMsg] = useState('');

  async function handleSubmit(payload) {
    setLoading(true);
    setError('');
    setSavedMsg('');
    setExplanation(null);

    try {
      const res = await api.post('/explanations', payload);
      setExplanation(res.data.explanation);
    } catch (err) {
      setError(
        err.response?.data?.error ||
          'Something went wrong generating the explanation.'
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveTerm({ explanation_id, term, meaning }) {
    try {
      await api.post('/saved-terms', {
        explanation_id,
        term,
        meaning,
      });

      setSavedMsg(`Saved "${term}" to your glossary.`);

      setTimeout(() => {
        setSavedMsg('');
      }, 2500);
    } catch {
      setError('Could not save that term. Please try again.');
    }
  }

  return (
    <main className="min-h-screen bg-[#F7F3EA] text-[#123326]">
      <div className="mx-auto w-full max-w-[1220px] px-6 pb-24 pt-16 sm:px-8 lg:px-10 lg:pt-20">

        {/* =====================================================
            PAGE INTRO
        ===================================================== */}

        <section className="mb-11">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">

            <div>
              <p className="mb-5 text-[12px] font-bold uppercase tracking-[0.18em] text-[#496A5D]">
                Your reading desk
              </p>

              <h1 className="max-w-[850px] text-[48px] font-bold leading-[0.98] tracking-[-0.045em] text-[#0F3B2A] sm:text-[58px] lg:text-[62px]">
                Unpack something complex.
              </h1>

              <p className="mt-6 max-w-[760px] text-[17px] leading-7 text-[#496A5D] sm:text-[18px]">
                Paste dense or unfamiliar text and choose exactly how you want
                it explained.
              </p>
            </div>

            <div className="shrink-0">
              <span className="inline-flex items-center rounded-full border border-[#C9D3C8] px-5 py-2.5 text-sm font-medium text-[#496A5D]">
                Prototype mode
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
            className="mb-6 rounded-[10px] border border-[#F2B8A5] bg-[#FFF0EA] px-5 py-4 text-sm leading-6 text-[#9B351F]"
          >
            {error}
          </div>
        )}


        {/* =====================================================
            SUCCESS MESSAGE
        ===================================================== */}

        {savedMsg && (
          <div
            role="status"
            className="mb-6 flex items-center gap-2 rounded-[10px] border border-[#B9CCBA] bg-[#E8F0E7] px-5 py-3.5 text-sm font-medium text-[#174A36]"
          >
            <CheckCircle2 size={17} />
            <span>{savedMsg}</span>
          </div>
        )}


        {/* =====================================================
            MAIN UNPACK WORKSPACE
        ===================================================== */}

        <section>
          <ExplanationForm
            onSubmit={handleSubmit}
            loading={loading}
          />
        </section>


        {/* =====================================================
            EXPLANATION RESULT
        ===================================================== */}

        {explanation && (
          <section className="mt-16">
            <div className="flex items-center gap-3">
              <div className="grid h-8 w-8 place-items-center rounded-full bg-[#FF5A1F] text-white">
                <Sparkles size={15} />
              </div>

              <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-[#496A5D]">
                Your field guide
              </p>
            </div>

            <ExplanationResult
              explanation={explanation}
              onSaveTerm={handleSaveTerm}
            />
          </section>
        )}
      </div>
    </main>
  );
}