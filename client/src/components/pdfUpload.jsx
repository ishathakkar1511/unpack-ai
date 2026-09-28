import { useRef, useState } from 'react';
import { Upload, Loader2 } from 'lucide-react';
import { extractDocument } from '../api/document';

const MAX_BYTES = 8 * 1024 * 1024;

export default function PdfUpload({ onExtracted, disabled = false }) {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState('');

  async function handleFile(file) {
    if (!file || busy || disabled) return;
    setError('');

    if (!file.name.toLowerCase().endsWith('.pdf')) {
      return setError('Only PDF files are supported.');
    }
    if (file.size > MAX_BYTES) {
      return setError('File is too large. Maximum size is 8 MB.');
    }

    setBusy(true);
    try {
      const data = await extractDocument(file);
      onExtracted(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  return (
    <div className="relative">
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />

      <button
        type="button"
        disabled={busy || disabled}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFile(e.dataTransfer.files?.[0]);
        }}
        className={`flex w-full items-center justify-center gap-2 rounded-xl border border-dashed px-4 py-3.5 text-sm font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
          dragging
            ? 'border-orange bg-orange/10 text-white'
            : 'border-white/25 text-white/70 hover:border-white/45 hover:text-white'
        }`}
      >
        {busy ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            Reading PDF...
          </>
        ) : (
          <>
            <Upload size={16} />
            Upload a PDF or drop it here
            <span className="text-xs font-normal text-white/40">(max 8 MB)</span>
          </>
        )}
      </button>

      {error && (
        <p role="alert" className="mt-2 text-sm text-[#ffb4a0]">
          {error}
        </p>
      )}
    </div>
  );
}