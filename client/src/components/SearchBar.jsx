import { Search, X, Loader2 } from 'lucide-react';

export default function SearchBar({
  value,
  onChange,
  onSubmit,
  onClear,
  searching = false,
  hasResults = false,
  placeholder = 'Search by meaning…',
}) {
  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className="flex items-center gap-3"
    >
      <div className="relative flex-1">
        <Search
          size={18}
          className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-[#809087]"
        />

        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          aria-label={placeholder}
          maxLength={500}
          className="h-12 w-full rounded-full border border-[#C9D2C7] bg-white pl-12 pr-12 text-[15px] text-[#123326] outline-none transition-all placeholder:text-[#809087] focus:border-[#FF5A1F] focus:ring-4 focus:ring-[#FF5A1F]/10"
        />

        {(value || hasResults) && (
          <button
            type="button"
            onClick={onClear}
            aria-label="Clear search"
            className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#496A5D] transition-colors hover:bg-[#EDE9DE] hover:text-[#0F3B2A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F]"
          >
            <X size={16} />
          </button>
        )}
      </div>

      <button
        type="submit"
        disabled={searching || !value.trim()}
        className="inline-flex h-12 shrink-0 items-center gap-2 rounded-full bg-[#0F3B2A] px-6 text-sm font-bold text-[#FDFBF5] transition-all hover:-translate-y-0.5 hover:bg-[#0B2E20] disabled:cursor-not-allowed disabled:translate-y-0 disabled:opacity-50"
      >
        {searching ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            Searching…
          </>
        ) : (
          'Search'
        )}
      </button>
    </form>
  );
}