import { useState } from 'react';
import {
  ArrowRight,
  FileText,
  Sparkles,
  ChevronDown,
} from 'lucide-react';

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

const LEVELS = [
  'Beginner',
  'Intermediate',
  'Developer',
  'Expert',
];

const PURPOSES = [
  'General Understanding',
  'Study',
  'Interview Preparation',
  'Project Learning',
];

export default function ExplanationForm({
  onSubmit,
  loading,
  compact = false,
}) {
  /*
   * Defaults must also be valid backend values.
   */
  const [inputText, setInputText] = useState('');
  const [level, setLevel] = useState('Intermediate');
  const [purpose, setPurpose] = useState('Study');

  function handleSubmit(e) {
    e.preventDefault();

    if (!inputText.trim() || loading) {
      return;
    }

    /*
     * These values are sent directly to the backend.
     *
     * Example:
     * {
     *   input_text: "...",
     *   level: "Developer",
     *   purpose: "Project Learning"
     * }
     *
     * The backend/AI service can then use these values
     * to determine how the explanation should be generated.
     */
    onSubmit({
      input_text: inputText,
      level,
      purpose,
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={`relative overflow-hidden rounded-2xl border border-white/10 bg-forest p-5 text-white shadow-soft sm:p-6 ${
        compact ? 'space-y-5' : 'space-y-6'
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

        <span className="eyebrow text-white/70">
          Paste dense text
        </span>
      </div>


      {/* =====================================================
          TEXTAREA
      ===================================================== */}

      <div className="relative">
        <textarea
          id="text"
          rows={compact ? 5 : 8}
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Paste an abstract, API reference, contract clause, or job description..."
          className="w-full resize-none rounded-xl border border-white/15 bg-forest-2 px-4 py-4 text-[15px] leading-6 text-white outline-none transition-all placeholder:text-white/35 focus:border-orange/70 focus:ring-4 focus:ring-orange/10"
        />

        <span className="pointer-events-none absolute bottom-3 right-3 text-[10px] uppercase tracking-wider text-white/25">
          {inputText.length} chars
        </span>
      </div>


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
        disabled={loading || !inputText.trim()}
        className="group flex w-full items-center justify-center gap-2 rounded-full bg-orange px-5 py-3.5 text-sm font-bold text-white shadow-orange transition-all hover:-translate-y-0.5 hover:bg-[#e94d16] disabled:cursor-not-allowed disabled:translate-y-0 disabled:opacity-45 disabled:shadow-none"
      >
        <Sparkles size={16} />

        <span>
          {loading ? 'Unpacking...' : 'Unpack it'}
        </span>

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

function SelectField({
  label,
  value,
  options,
  onChange,
}) {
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