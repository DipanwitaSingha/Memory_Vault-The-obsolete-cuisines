import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MessageSquare, X, Send, Loader2 } from 'lucide-react';
import { api } from '../services/api';
import type { ChatMessage, RecipeRecord } from '../types';

interface AndazAIChatProps {
  recipes: RecipeRecord[];
  onSelectRecipe: (recipe: RecipeRecord) => void;
}

const SUGGESTED_QUESTIONS = [
  'What traditional Bengali dishes can I make with coconut?',
  'What is Hokh Syun?',
  'Find forgotten recipes from Odisha.',
  'Suggest a modern fusion dish using black sesame.',
];

export function AndazAIChat({ recipes, onSelectRecipe }: AndazAIChatProps) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        'Welcome to ANDAAZ SE. I am Andaz AI, your culinary heritage companion. Ask about regional dishes, indigenous ingredients, family preservation techniques, or modern fusion plates. I ground every reply in our archive and will clearly note when a dish awaits family verification.',
      timestamp: 'Now',
    },
  ]);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  const sendMessage = async (text?: string) => {
    const query = (text ?? input).trim();
    if (!query || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const history = messages
        .filter((m) => m.id !== 'welcome')
        .slice(-6)
        .map((m) => ({ role: m.role, content: m.content }));

      const res = await api.chat({ message: query, history });
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: res.reply,
          sources: res.sources,
          engineLabel: res.engineLabel,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          content: err instanceof Error ? err.message : 'Unable to reach Andaz AI right now.',
          timestamp: 'Error',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Toggle trigger */}
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        aria-label={open ? 'Close Andaz AI companion' : 'Open Andaz AI companion'}
        className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 rounded-sm bg-[#261811] px-4 py-3 text-sm font-medium text-[#FAF6F0] shadow-[0_10px_28px_-8px_rgba(38,24,17,0.45)] transition-colors hover:bg-[#9A3B26] cursor-pointer"
      >
        {open ? <X className="h-4 w-4" /> : <MessageSquare className="h-4 w-4" />}
        <span>Andaz AI</span>
      </button>

      {/* Drawer */}
      <AnimatePresence>
        {open && (
          <motion.aside
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-20 right-5 z-50 flex h-[520px] max-h-[75vh] w-[calc(100vw-2.5rem)] max-w-md flex-col border border-[#261811]/18 bg-[#FAF6F0] shadow-2xl rounded-sm overflow-hidden"
            aria-label="Andaz AI Culinary Heritage Companion"
          >
            <header className="border-b border-[#261811]/12 bg-[#F2EBE0] px-5 py-3.5">
              <p className="font-serif text-lg font-medium text-[#261811]">Andaz AI</p>
              <p className="text-xs text-[#7B6655]">Your Culinary Heritage Companion</p>
            </header>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[90%] rounded-sm px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                      msg.role === 'user'
                        ? 'bg-[#261811] text-[#FAF6F0]'
                        : 'border border-[#261811]/10 bg-[#FFFDF9] text-[#261811]'
                    }`}
                  >
                    {msg.content}
                  </div>

                  {msg.sources && msg.sources.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {msg.sources.slice(0, 4).map((src) => (
                        <button
                          key={src.recipeId}
                          type="button"
                          onClick={() => {
                            const match = recipes.find((r) => r.recipeId === src.recipeId);
                            if (match) {
                              onSelectRecipe(match);
                              setOpen(false);
                            }
                          }}
                          className="text-[11px] text-[#9A3B26] underline-offset-2 hover:underline cursor-pointer"
                        >
                          {src.dishName} ({src.authenticityStatus})
                        </button>
                      ))}
                    </div>
                  )}

                  {msg.engineLabel && (
                    <span className="mt-1 text-[10px] text-[#7B6655]">{msg.engineLabel}</span>
                  )}
                </div>
              ))}

              {loading && (
                <div className="flex items-center gap-2 text-xs text-[#7B6655]">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Searching the archive…
                </div>
              )}

              {messages.length === 1 && (
                <div className="pt-2 space-y-1.5">
                  <p className="text-[11px] text-[#7B6655]">Try asking:</p>
                  {SUGGESTED_QUESTIONS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => sendMessage(q)}
                      className="block w-full text-left rounded-sm border border-[#261811]/12 bg-[#FFFDF9] px-3 py-2 text-xs text-[#5C4738] hover:border-[#9A3B26] hover:text-[#261811] transition-colors cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              )}
              <div ref={endRef} />
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="flex items-center gap-2 border-t border-[#261811]/12 bg-[#FFFDF9] p-3"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about a dish, region, or ingredient…"
                className="flex-1 rounded-sm border border-[#261811]/15 bg-[#FAF6F0] px-3 py-2 text-sm text-[#261811] focus:border-[#9A3B26] focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Send message"
                className="rounded-sm bg-[#9A3B26] p-2.5 text-[#FAF6F0] hover:bg-[#7D2D1C] disabled:opacity-40 cursor-pointer"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
