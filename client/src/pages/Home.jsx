import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Braces, BriefcaseBusiness, Check, Sparkles } from 'lucide-react';
import Navbar from '../components/Navbar.jsx';
import ExplanationForm from '../components/ExplanationForm.jsx';
import Footer from '../components/layout/Footer.jsx';

export default function Home() {
  const [showResult, setShowResult] = useState(false);
  const [loading, setLoading] = useState(false);

  function handleUnpack(_payload) {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setShowResult(true);
    }, 700);
  }

  return (
    <div className="min-h-screen overflow-x-hidden bg-cream text-ink">

      <main className="mx-auto w-full max-w-site px-5 sm:px-7 lg:px-9 xl:px-10">
        <section
          id="product"
          className="grid grid-cols-12 gap-8 border-b border-ink/15 py-10 sm:py-14 lg:min-h-[calc(100vh-76px)] lg:items-center lg:gap-10 lg:py-14"
        >
          <div className="col-span-12 lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-ink/15 bg-paper px-3.5 py-2 text-ink">
              <span className="h-2 w-2 rounded-full bg-orange" />
              <span className="eyebrow">Document understanding</span>
            </span>

            <h1 className="mt-7 max-w-4xl text-[clamp(3.6rem,7.2vw,7.4rem)] font-bold leading-[0.88] tracking-[-0.065em]">
              Dense text,<br />
              <span className="text-forest/70">unfolded</span><br />
              <span className="text-orange">into field notes.</span>
            </h1>

            <p className="mt-8 max-w-2xl text-base leading-7 text-muted sm:text-lg">
              Paste a wall of prose, pick how deep you need it, and Unpack AI returns a structured,
              readable version — like a paper finally translated into a field guide.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-5">
              <Link
                to="/workspace"
                className="group inline-flex min-h-12 items-center gap-2 rounded-full bg-forest px-6 text-sm font-bold text-white transition-all hover:-translate-y-0.5 hover:bg-orange"
              >
                Open the workspace
                <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
              </Link>
              <a href="#how" className="nav-underline text-sm font-bold text-ink">See how it works</a>
            </div>

            <div className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium text-muted">
              <span>Technical docs</span>
              <span>Academic papers</span>
              <span>Job descriptions</span>
            </div>
          </div>

          <div className="col-span-12 lg:col-span-5">
            <ExplanationForm onSubmit={handleUnpack} loading={loading} compact />

            <div className="mt-4 rounded-2xl border border-ink/12 bg-paper p-5 shadow-card sm:p-6">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold">Structured result</span>
                <span className="rounded-full bg-sage/45 px-3 py-1 text-[11px] font-bold text-forest">
                  {showResult ? 'Ready' : 'Sample'}
                </span>
              </div>

              <ol className="mt-5 space-y-4">
                {[
                  'Core idea — attention compares every position against every other.',
                  'Analogy — scan a library shelf and weigh each book by relevance.',
                  'Why it works — scaling keeps the scores numerically stable.',
                ].map((line, index) => (
                  <li key={line} className="flex gap-4 text-sm leading-6">
                    <span className="font-mono font-bold text-orange">0{index + 1}</span>
                    <span className="text-muted">{line}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section id="how" className="grid grid-cols-12 gap-8 border-b border-ink/15 py-20 scroll-mt-20 lg:py-24">
          <div className="col-span-12 lg:col-span-4">
            <p className="eyebrow text-muted">A clearer reading rhythm</p>
            <h2 className="mt-4 text-4xl font-bold leading-[0.95] tracking-[-0.04em] sm:text-5xl">How it works</h2>
            <p className="mt-5 max-w-sm text-base leading-7 text-muted">
              Three quiet steps. You stay in control of the depth, audience, and intent.
            </p>
          </div>

          <ol className="col-span-12 divide-y divide-ink/10 lg:col-span-8">
            {[
              ['01', 'Drop in the source', 'Paste a paragraph, paper excerpt, API reference, or job listing.'],
              ['02', 'Set depth & intent', 'Choose a reader level and a purpose so the explanation fits the moment.'],
              ['03', 'Keep the field guide', 'Copy the result, save useful terms, or return to it from your history.'],
            ].map(([number, title, copy]) => (
              <li key={number} className="grid grid-cols-[56px_1fr] gap-4 py-7 sm:grid-cols-[72px_1fr]">
                <span className="font-mono text-3xl font-medium text-sage">{number}</span>
                <div>
                  <h3 className="text-xl font-bold tracking-[-0.02em]">{title}</h3>
                  <p className="mt-2 max-w-2xl text-base leading-7 text-muted">{copy}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section id="use-cases" className="border-b border-ink/15 py-20 scroll-mt-20 lg:py-24">
          <h2 className="max-w-3xl text-4xl font-bold leading-[0.95] tracking-[-0.045em] sm:text-6xl">
            Built for the pages you actually read.
          </h2>

          <div className="mt-10 grid grid-cols-12 gap-5">
            <article className="col-span-12 min-h-[360px] rounded-2xl bg-forest p-7 text-white shadow-soft sm:p-9 md:col-span-7">
              <BookOpen className="text-orange" size={27} />
              <p className="eyebrow mt-8 text-white/55">Academic papers</p>
              <h3 className="mt-3 max-w-xl text-3xl font-bold leading-tight tracking-[-0.03em] sm:text-4xl">
                Turn a 30-page method section into a one-page brief.
              </h3>
              <p className="mt-5 max-w-xl leading-7 text-white/65">
                Keep the claim, decode the terminology, and get an analogy you can explain to a colleague.
              </p>
            </article>

            <article className="col-span-12 min-h-[360px] rounded-2xl border border-ink/12 bg-paper p-7 shadow-card sm:p-9 md:col-span-5 md:mt-10">
              <Braces className="text-forest/60" size={27} />
              <p className="eyebrow mt-8 text-muted">API docs</p>
              <h3 className="mt-3 text-3xl font-bold leading-tight tracking-[-0.03em]">
                Read the reference without the noise.
              </h3>
              <p className="mt-5 leading-7 text-muted">
                Surface endpoints, parameters, and gotchas in the order you need them.
              </p>
            </article>

            <article className="col-span-12 flex min-h-[190px] flex-col gap-8 rounded-2xl bg-orange p-7 text-white sm:p-9 md:flex-row md:items-center md:justify-between">
              <div>
                <BriefcaseBusiness size={27} />
                <p className="eyebrow mt-6 text-white/65">Job descriptions</p>
                <h3 className="mt-2 text-3xl font-bold tracking-[-0.03em]">Know what they really need.</h3>
              </div>

              <Link
                to="/workspace"
                className="group inline-flex min-h-12 shrink-0 items-center justify-center gap-2 self-start rounded-full bg-forest px-6 text-sm font-bold text-white transition-all hover:-translate-y-0.5 hover:bg-white hover:text-forest md:self-center"
              >
                Unpack a listing
                <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
              </Link>
            </article>
          </div>
        </section>

        <section className="py-20 lg:py-24">
          <div className="relative overflow-hidden rounded-2xl bg-forest px-6 py-16 text-center text-white shadow-soft sm:px-10 lg:py-24">
            <div className="pointer-events-none absolute -left-20 -top-20 h-56 w-56 rounded-full bg-orange/10 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -right-20 h-64 w-64 rounded-full bg-sage/10 blur-3xl" />

            <Sparkles className="relative mx-auto text-orange" size={28} />
            <h2 className="relative mx-auto mt-6 max-w-4xl text-4xl font-bold leading-[0.95] tracking-[-0.045em] sm:text-6xl">
              Stop re-reading. <span className="text-orange">Start unpacking.</span>
            </h2>
            <p className="relative mx-auto mt-6 max-w-xl leading-7 text-white/65">
              Try the full workspace with sample explanations, saved terms, and history — no setup needed.
            </p>
            <Link
              to="/register"
              className="relative mt-9 inline-flex min-h-12 items-center gap-2 rounded-full bg-orange px-7 text-sm font-bold text-white shadow-orange transition-all hover:-translate-y-0.5 hover:bg-[#e94d16]"
            >
              Create a free account
              <Check size={16} />
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
