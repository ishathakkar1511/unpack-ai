import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Send, Loader2 } from 'lucide-react';
import api from '../api/client.js';

export default function ExplanationChat() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [explanation, setExplanation] = useState(null);
  const [thread, setThread] = useState([]);
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(true);
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState('');
  const bottomRef = useRef(null);

  useEffect(() => {
    api.get(`/explanations/${id}/follow-ups`)
      .then((res) => {
        setExplanation(res.data.explanation);
        setThread(res.data.follow_ups);
      })
      .catch(() => setError('Could not load this conversation.'))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [thread, asking]);

  async function handleAsk(e) {
    e.preventDefault();
    if (!question.trim() || asking) return;

    const asked = question.trim();
    setQuestion('');
    setAsking(true);
    setError('');

    try {
      const res = await api.post(`/explanations/${id}/follow-ups`, { question: asked });
      setThread((prev) => [...prev, res.data.follow_up]);
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong. Please try again.');
      setQuestion(asked);
    } finally {
      setAsking(false);
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#F7F3EA] text-[#123326]">
        <div className="mx-auto max-w-4xl px-6 pb-24 pt-20 sm:px-8">
          <div className="h-6 w-40 animate-pulse rounded bg-[#E4E7DF]" />
          <div className="mt-6 h-10 w-80 max-w-full animate-pulse rounded bg-[#E4E7DF]" />
        </div>
      </main>
    );
  }

  if (error && !explanation) {
    return (
      <main className="min-h-screen bg-[#F7F3EA] text-[#123326]">
        <div className="mx-auto max-w-4xl px-6 pb-24 pt-20 sm:px-8">
          <div role="alert" className="rounded-[10px] border border-[#F2B8A5] bg-[#FFF0EA] px-5 py-4 text-sm text-[#9B351F]">
            {error}
          </div>
          <button
            type="button"
            onClick={() => navigate('/history')}
            className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#496A5D] hover:text-[#0F3B2A]"
          >
            <ArrowLeft size={16} />
            Back to history
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F7F3EA] text-[#123326]">
      <div className="mx-auto flex min-h-screen max-w-4xl flex-col px-6 pb-12 pt-16 sm:px-8 lg:pt-20">

        {/* =====================================================
            HEADER
        ===================================================== */}
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-[#496A5D] transition-colors hover:text-[#0F3B2A]"
        >
          <ArrowLeft size={16} />
          Back
        </button>

        <p className="eyebrow mt-8 text-[#527467]">Continue the conversation</p>

        <h1 className="mt-4 text-[32px] font-bold leading-[1.05] tracking-[-0.03em] text-[#0F3B2A] sm:text-[42px]">
          Talk about this explanation
        </h1>

        <p className="mt-4 text-[16px] leading-6 text-[#496A5D]">
          {explanation.level} &middot; {explanation.purpose} &middot;{' '}
          {explanation.input_text.slice(0, 140)}{explanation.input_text.length > 140 ? '…' : ''}
        </p>

        {/* =====================================================
            CHAT PANEL
        ===================================================== */}
        <div className="mt-8 flex flex-1 flex-col overflow-hidden rounded-2xl border border-[#D8DED4] bg-[#FDFBF5] shadow-card">

          <div className="flex-1 space-y-6 overflow-y-auto px-6 py-8 sm:px-10" style={{ maxHeight: '62vh', minHeight: '420px' }}>

            <ChatBubble role="assistant">
              {explanation.ai_response.simple_meaning}
            </ChatBubble>

            {thread.map((turn) => (
              <div key={turn.id} className="space-y-6">
                <ChatBubble role="user">{turn.question}</ChatBubble>
                <ChatBubble role="assistant">{turn.answer}</ChatBubble>
              </div>
            ))}

            {asking && (
              <ChatBubble role="assistant" muted>
                <span className="inline-flex items-center gap-2">
                  <Loader2 size={14} className="animate-spin" />
                  Thinking...
                </span>
              </ChatBubble>
            )}

            <div ref={bottomRef} />
          </div>

          {error && (
            <div role="alert" className="mx-6 mb-4 rounded-[10px] border border-[#F2B8A5] bg-[#FFF0EA] px-4 py-3 text-sm text-[#9B351F] sm:mx-10">
              {error}
            </div>
          )}

          <form onSubmit={handleAsk} className="flex items-center gap-3 border-t border-[#D8DED4] px-6 py-5 sm:px-10">
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask a follow-up question about this..."
              disabled={asking}
              className="h-12 flex-1 rounded-full border border-[#C9D2C7] bg-white px-6 text-sm text-[#123326] outline-none transition-all placeholder:text-[#809087] focus:border-[#FF5A1F] focus:ring-4 focus:ring-[#FF5A1F]/10"
            />
            <button
              type="submit"
              disabled={asking || !question.trim()}
              className="inline-flex h-12 shrink-0 items-center gap-2 rounded-full bg-[#FF5A1F] px-6 text-sm font-bold text-white shadow-orange transition-all hover:-translate-y-0.5 hover:bg-[#e94d16] disabled:cursor-not-allowed disabled:translate-y-0 disabled:opacity-45 disabled:shadow-none"
            >
              {asking ? 'Asking...' : 'Ask'}
              {!asking && <Send size={15} />}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}

function ChatBubble({ role, muted, children }) {
  const isUser = role === 'user';

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[80%] rounded-2xl px-5 py-4 text-[15px] leading-relaxed ${
          isUser
            ? 'bg-[#FFE4D8] text-[#123326]'
            : muted
              ? 'bg-[#EDE9DE] text-[#60766B]'
              : 'bg-[#E7EEE8] text-[#123326]'
        }`}
      >
        <p className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#527467]">
          {isUser ? 'You' : 'Unpack AI'}
        </p>
        <div>{children}</div>
      </div>
    </div>
  );
}