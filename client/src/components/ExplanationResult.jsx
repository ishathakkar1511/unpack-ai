import { useState } from "react";
import {
  Check,
  Copy,
  Download,
  FileText,
  Lightbulb,
  BookmarkPlus,
  Quote,
  MessageCircle,
} from "lucide-react";

import {
  copyExplanationAsMarkdown,
  downloadExplanationAsPdf,
} from "../utils/exportExplanation.js";

import { Link } from "react-router-dom";

export default function ExplanationResult({ explanation, onSaveTerm }) {
  const [copied, setCopied] = useState(false);
  const [savedTerms, setSavedTerms] = useState({});

  if (!explanation) return null;

  const { ai_response: r, id } = explanation;

  async function handleCopy() {
    try {
      await copyExplanationAsMarkdown(explanation);

      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      // Clipboard permission denied or unavailable.
    }
  }

  async function handleSaveTerm(term) {
    if (!onSaveTerm) return;

    try {
      await onSaveTerm({
        explanation_id: id,
        term: term.term,
        meaning: term.meaning,
      });

      setSavedTerms((prev) => ({
        ...prev,
        [term.term]: true,
      }));
    } catch {
      // Parent handles the error.
    }
  }

  return (
    <section className="mt-5 border-t-2 border-[#0F3B2A] pt-9">
      {/* =====================================================
          HEADER
      ====================================================== */}
      <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
        {/* Export actions */}
        <div className="flex items-center gap-2 md:pt-1">
          <Link
            to={`/explanations/${id}/chat`}
            className="inline-flex items-center gap-2 rounded-full bg-[#FF5A1F] px-5 py-2.5 text-sm font-bold text-white shadow-orange transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#e94d16]"
          >
            <MessageCircle size={17} />
            Talk with AI
          </Link>
          <button
            type="button"
            onClick={handleCopy}
            className="
              inline-flex items-center gap-2
              rounded-full
              border border-[#C9D2C7]
              bg-transparent
              px-5 py-2.5
              text-sm font-semibold
              text-[#123326]
              transition-all duration-200
              hover:border-[#0F3B2A]
              hover:bg-[#EDE9DE]
            "
          >
            {copied ? (
              <>
                <Check size={17} />
                Copied
              </>
            ) : (
              <>
                <Copy size={17} />
                Copy
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => downloadExplanationAsPdf(explanation)}
            className="
              inline-flex items-center gap-2
              rounded-full
              border border-[#C9D2C7]
              bg-transparent
              px-5 py-2.5
              text-sm font-semibold
              text-[#123326]
              transition-all duration-200
              hover:border-[#0F3B2A]
              hover:bg-[#EDE9DE]
            "
          >
            <Download size={17} />
            PDF
          </button>
        </div>

        {explanation.source_type === "pdf" && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EDE9DE] px-3 py-1 text-xs font-semibold text-[#123326]">
            <FileText size={13} />
            {explanation.source_filename}
            {explanation.page_count ? ` · ${explanation.page_count} pp` : ""}
          </span>
        )}

      </div>

      {/* =====================================================
          SIMPLE MEANING
      ====================================================== */}
      <div className="mt-12 grid gap-10 md:grid-cols-[1.6fr_1fr] md:items-center">
        <div>
          <p className="eyebrow text-[#527467]">Simple meaning</p>

          <p
            className="
            mt-6
            max-w-3xl
            text-2xl
            font-semibold
            leading-[1.45]
            tracking-[-0.02em]
            text-[#123326]
            md:text-3xl
          "
          >
            {r.simple_meaning}
          </p>
        </div>

        {/* Analogy / visual quote */}
        {r.examples?.length > 0 && (
          <div className="relative border-l-[4px] border-[#FF5A1F] pl-6">
            <Quote size={28} strokeWidth={2} className="mb-3 text-[#FF5A1F]" />

            <p className="text-base leading-7 text-[#496A5D]">
              {r.examples[0]}
            </p>
          </div>
        )}
      </div>

      {/* =====================================================
          CONTEXT + JARGON
          Extra spacing intentionally kept here
      ====================================================== */}
      <div className="mt-16 grid gap-12 md:grid-cols-[0.9fr_1.35fr]">
        {/* Context */}
        <div>
          <p className="eyebrow text-[#527467]">Context</p>

          <p
            className="
            mt-6
            max-w-xl
            text-base
            leading-7
            text-[#496A5D]
          "
          >
            {r.context}
          </p>
        </div>

        {/* Jargon */}
        {r.jargon_terms?.length > 0 && (
          <div>
            <p className="eyebrow text-[#527467]">Jargon decoded</p>

            <div className="mt-4 border-t border-[#C9D2C7]">
              {r.jargon_terms.map((term, index) => {
                const isSaved = savedTerms[term.term];

                return (
                  <div
                    key={`${term.term}-${index}`}
                    className="
                      grid
                      gap-4
                      border-b
                      border-[#C9D2C7]
                      py-5
                      md:grid-cols-[150px_1fr_auto]
                      md:items-start
                    "
                  >
                    {/* Term */}
                    <div>
                      <strong
                        className="
                        text-base
                        font-bold
                        text-[#123326]
                      "
                      >
                        {term.term}
                      </strong>
                    </div>

                    {/* Meaning */}
                    <p
                      className="
                      m-0
                      text-[0.95rem]
                      leading-6
                      text-[#496A5D]
                    "
                    >
                      {term.meaning}
                    </p>

                    {/* Save */}
                    {onSaveTerm && (
                      <button
                        type="button"
                        onClick={() => handleSaveTerm(term)}
                        disabled={isSaved}
                        className={`
                          inline-flex
                          items-center
                          gap-1.5
                          justify-self-start
                          text-sm
                          font-semibold
                          transition-colors
                          md:justify-self-end
                          ${
                            isSaved
                              ? "text-[#527467]"
                              : "text-[#496A5D] hover:text-[#FF5A1F]"
                          }
                        `}
                      >
                        {isSaved ? (
                          <>
                            <Check size={15} />
                            Saved
                          </>
                        ) : (
                          <>
                            <BookmarkPlus size={15} />
                            Save
                          </>
                        )}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* =====================================================
          EXAMPLES & ANALOGIES
      ====================================================== */}
      {r.examples?.length > 1 && (
        <div className="mt-14 border-t border-[#C9D2C7] pt-10">
          <div className="flex items-center gap-2">
            <Lightbulb size={18} className="text-[#FF5A1F]" />

            <p className="eyebrow text-[#527467]">Examples & analogies</p>
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {r.examples.slice(1).map((example, index) => (
              <div
                key={index}
                className="
                  rounded-2xl
                  border
                  border-[#D8DED4]
                  bg-[#F1EEE4]
                  p-6
                "
              >
                <p
                  className="
                  m-0
                  text-base
                  leading-7
                  text-[#365B4C]
                "
                >
                  {example}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =====================================================
          PRACTICAL RELEVANCE
      ====================================================== */}
      <div className="mt-14 rounded-xl bg-[#A9C4A5] px-7 py-7 md:px-8 md:py-8">
        <div className="flex items-center gap-2">
          <Lightbulb size={18} className="text-[#123326]" />

          <p className="eyebrow text-[#123326]">Practical relevance</p>
        </div>

        <p
          className="
          mt-5
          max-w-5xl
          text-lg
          leading-7
          text-[#123326]
        "
        >
          {r.relevance}
        </p>
      </div>
    </section>
  );
}
