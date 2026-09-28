import { useState } from "react";
import { ArrowRight, FileText, Sparkles, ChevronDown, X } from "lucide-react";
import PdfUpload from "./pdfUpload.jsx";

const MAX_CHARS = 20000;

/*
 * IMPORTANT:
 * These values must match the backend/database exactly.
 *
 * Database level constraint:
 * Beginner
 * Intermediate
 * Developer
 * Expert
 *
 * Database purpose constraint:
 * General Understanding
 * Study
 * Interview Preparation
 * Project Learning
 */

const LEVELS = ["Beginner", "Intermediate", "Developer", "Expert"];

const PURPOSES = [
  "General Understanding",
  "Study",
  "Interview Preparation",
  "Project Learning",
];

export default function ExplanationForm({
  onSubmit,
  loading,
  compact = false,
}) {
  /*
   * Defaults must also be valid backend values.
   */
  const [inputText, setInputText] = useState("");
  const [level, setLevel] = useState("Intermediate");
  const [purpose, setPurpose] = useState("Study");

  const [source, setSource] = useState(null);

  function handleExtracted(data) {
    if (
      inputText.trim() &&
      !window.confirm("Replace the current text with the PDF contents?")
    ) {
      return;
    }
    setInputText(data.text);
    setSource({
      filename: data.filename,
      pageCount: data.page_count,
      truncated: data.truncated,
      originalChars: data.original_char_count,
    });
  }

  function handleTextChange(value) {
    setInputText(value);
    if (!value.trim()) setSource(null);
  }

  const tooLong = inputText.length > MAX_CHARS;

  function handleSubmit(e) {
    e.preventDefault();

    if (!inputText.trim() || loading || tooLong) return;

    onSubmit({
      input_text: inputText,
      level,
      purpose,
      ...(source && {
        source_type: "pdf",
        source_filename: source.filename,
        page_count: source.pageCount,
      }),
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={`relative overflow-hidden rounded-2xl border border-white/10 bg-forest p-5 text-white shadow-soft sm:p-6 ${
        compact ? "space-y-5" : "space-y-6"
      }`}
    >
      {/* =====================================================
          DECORATIVE BACKGROUND
      ===================================================== */}

      <div className="pointer-events-none absolute -right-16 -top-16 h-36 w-36 rounded-full bg-orange/10 blur-2xl" />

      {/* =====================================================
          TEXT LABEL
      ===================================================== */}

      <div className="relative flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-orange">
          <FileText size={16} />
        </span>

        <span className="eyebrow text-white/70">Paste dense text</span>
      </div>

      {/* =====================================================
          TEXTAREA
      ===================================================== */}

      <div className="relative">
        <textarea
          id="text"
          rows={compact ? 5 : 8}
          value={inputText}
          onChange={(e) => handleTextChange(e.target.value)}
          placeholder="Paste an abstract, API reference, contract clause, or job description..."
          className="w-full resize-none rounded-xl border border-white/15 bg-forest-2 px-4 py-4 text-[15px] leading-6 text-white outline-none transition-all placeholder:text-white/35 focus:border-orange/70 focus:ring-4 focus:ring-orange/10"
        />

        <span
          className={`pointer-events-none absolute bottom-3 right-3 text-[10px] uppercase tracking-wider ${tooLong ? "text-[#ffb4a0]" : "text-white/25"}`}
        >
          {inputText.length.toLocaleString()} / {MAX_CHARS.toLocaleString()}
        </span>
      </div>

      <PdfUpload onExtracted={handleExtracted} disabled={loading} />

      {source && (
        <div className="relative space-y-2">
          <div className="flex items-center justify-between gap-3 rounded-xl bg-white/10 px-4 py-2.5 text-sm">
            <span className="flex min-w-0 items-center gap-2">
              <FileText size={15} className="shrink-0 text-orange" />
              <span className="truncate font-semibold">{source.filename}</span>
              <span className="shrink-0 text-white/50">
                · {source.pageCount} pages
              </span>
            </span>
            <button
              type="button"
              onClick={() => setSource(null)}
              aria-label="Remove PDF source"
              className="text-white/50 transition-colors hover:text-white"
            >
              <X size={16} />
            </button>
          </div>

          {source.truncated && (
            <p className="text-xs leading-5 text-[#ffd9a8]">
              This PDF has about {source.originalChars.toLocaleString()}{" "}
              characters, so only the first {MAX_CHARS.toLocaleString()} were
              loaded. Review the text before unpacking.
            </p>
          )}
        </div>
      )}

      {tooLong && (
        <p role="alert" className="text-xs text-[#ffb4a0]">
          Text is over the {MAX_CHARS.toLocaleString()} character limit. Shorten
          it to continue.
        </p>
      )}

      {/* =====================================================
          LEVEL + PURPOSE
          DROPDOWNS
      ===================================================== */}

      <div className="relative grid grid-cols-1 gap-5 sm:grid-cols-2">
        <SelectField
          label="Explanation level"
          value={level}
          options={LEVELS}
          onChange={setLevel}
        />

        <SelectField
          label="Purpose"
          value={purpose}
          options={PURPOSES}
          onChange={setPurpose}
        />
      </div>

      {/* =====================================================
          UNPACK BUTTON
      ===================================================== */}

      <button
        type="submit"
        disabled={loading || !inputText.trim() || tooLong}
        className="group flex w-full items-center justify-center gap-2 rounded-full bg-orange px-5 py-3.5 text-sm font-bold text-white shadow-orange transition-all hover:-translate-y-0.5 hover:bg-[#e94d16] disabled:cursor-not-allowed disabled:translate-y-0 disabled:opacity-45 disabled:shadow-none"
      >
        <Sparkles size={16} />

        <span>{loading ? "Unpacking..." : "Unpack it"}</span>

        {!loading && (
          <ArrowRight
            size={16}
            className="transition-transform group-hover:translate-x-1"
          />
        )}
      </button>
    </form>
  );
}

/* =========================================================
   DROPDOWN COMPONENT
   ========================================================= */

function SelectField({ label, value, options, onChange }) {
  return (
    <div>
      <label className="mb-2 block text-[10px] font-bold uppercase tracking-[0.14em] text-white/55">
        {label}
      </label>

      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-11 w-full appearance-none rounded-full border border-white/15 bg-forest-2 px-4 pr-11 text-sm font-semibold text-white outline-none transition-all hover:border-white/25 focus:border-orange/70 focus:ring-4 focus:ring-orange/10"
        >
          {options.map((option) => (
            <option
              key={option}
              value={option}
              className="bg-[#174A36] text-white"
            >
              {option}
            </option>
          ))}
        </select>

        <ChevronDown
          size={17}
          className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-white/60"
        />
      </div>
    </div>
  );
}
