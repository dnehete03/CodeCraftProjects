import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Send,
  Maximize2,
  Trash2,
  ThumbsUp,
  ThumbsDown,
  Copy,
  Check,
  MessageSquare,
  Code2,
  ChevronDown,
  Search,
  Download,
  HelpCircle,
  CreditCard,
  BookOpen,
} from 'lucide-react';
import { chatbotApi } from '../../api/chatbot.api';
import type { IChatMessage } from '../../types/chatbot.types';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const SUGGESTED_QUESTIONS = [
  { text: 'Find React projects', icon: Search },
  { text: 'How do I install a project?', icon: Download },
  { text: 'What is the refund policy?', icon: CreditCard },
  { text: 'How do downloads work?', icon: HelpCircle },
];

const WELCOME_TOPICS = [
  'Finding projects',
  'Project installation',
  'Technology & requirements',
  'Purchases & downloads',
  'Refund policy',
  'Account support',
];

export const FloatingChatWidget: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<IChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const navigate = useNavigate();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [messages, isOpen]);

  const handleSend = async (textToSend?: string) => {
    const query = textToSend || input;
    if (!query.trim() || loading) return;

    const userMsg: IChatMessage = {
      role: 'user',
      content: query,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setLoading(true);

    try {
      const res = await chatbotApi.sendMessage(query);
      if (res.success && res.data) {
        const assistantMsg: IChatMessage = {
          role: 'assistant',
          content: res.data.answer,
          contexts: res.data.contexts,
          provider: res.data.provider,
          tokensUsed: res.data.tokensUsed,
          historyId: res.data.historyId,
          createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages((prev) => [...prev, assistantMsg]);
      }
    } catch (err: any) {
      toast.error('Failed to get response. Please try again.');
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'Connection error. Please check your network or try again shortly.',
          createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = async () => {
    setShowClearConfirm(false);
    try {
      await chatbotApi.clearHistory();
      setMessages([]);
      toast.success('Chat history cleared');
    } catch (e) {
      setMessages([]);
    }
  };

  const handleFeedback = async (msg: IChatMessage, rating: 'like' | 'dislike') => {
    if (!msg.historyId) return;
    try {
      await chatbotApi.submitFeedback(msg.historyId, rating);
      setMessages((prev) =>
        prev.map((m) => (m.historyId === msg.historyId ? { ...m, rating } : m))
      );
    } catch (e) {
      // silent
    }
  };

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    toast.success('Copied!');
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Auto-resize textarea
  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    const el = e.target;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 80) + 'px';
  };

  const renderFormattedContent = (content: string) => {
    const codeBlockRegex = /```(\w+)?\n([\s\S]*?)```/g;
    const parts: React.ReactNode[] = [];
    let lastIndex = 0;
    let match;
    let keyIdx = 0;

    while ((match = codeBlockRegex.exec(content)) !== null) {
      if (match.index > lastIndex) {
        parts.push(
          <div key={`text-${keyIdx++}`} className="whitespace-pre-wrap leading-relaxed">
            {formatInlineMarkdown(content.substring(lastIndex, match.index))}
          </div>
        );
      }

      const lang = match[1] || 'code';
      const codeSnippet = match[2].trim();
      const localIdx = keyIdx++;

      parts.push(
        <div key={`code-${localIdx}`} className="my-2 rounded-lg overflow-hidden border border-slate-700/50 bg-slate-950 text-slate-100 text-xs">
          <div className="flex items-center justify-between px-3 py-1.5 bg-slate-900/80 border-b border-slate-800/80 text-slate-500 font-mono text-[11px]">
            <span>{lang}</span>
            <button
              onClick={() => copyToClipboard(codeSnippet, localIdx)}
              className="flex items-center gap-1 hover:text-slate-300 transition-colors"
              aria-label="Copy code"
            >
              {copiedIndex === localIdx ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              <span>{copiedIndex === localIdx ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
          <pre className="p-3 overflow-x-auto font-mono text-[12px] leading-snug">
            <code>{codeSnippet}</code>
          </pre>
        </div>
      );

      lastIndex = codeBlockRegex.lastIndex;
    }

    if (lastIndex < content.length) {
      parts.push(
        <div key={`text-${keyIdx++}`} className="whitespace-pre-wrap leading-relaxed">
          {formatInlineMarkdown(content.substring(lastIndex))}
        </div>
      );
    }

    return parts;
  };

  const formatInlineMarkdown = (text: string) => {
    const lines = text.split('\n');
    return lines.map((line, i) => {
      let formattedLine: React.ReactNode = line;
      if (line.startsWith('- ') || line.startsWith('* ')) {
        formattedLine = (
          <span className="flex items-start gap-1.5 my-0.5">
            <span className="text-blue-400 mt-0.5">•</span>
            <span>{line.substring(2)}</span>
          </span>
        );
      } else if (line.startsWith('### ')) {
        formattedLine = <h4 className="font-semibold text-slate-100 mt-2 mb-0.5 text-[13px]">{line.substring(4)}</h4>;
      } else if (line.startsWith('## ')) {
        formattedLine = <h3 className="font-semibold text-slate-100 mt-2 mb-0.5 text-[13px]">{line.substring(3)}</h3>;
      }
      return <React.Fragment key={i}>{formattedLine}{i < lines.length - 1 ? <br /> : null}</React.Fragment>;
    });
  };

  const isEmptyState = messages.length === 0;

  return (
    <>
      {/* ─── Floating Launcher ─── */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-50 w-12 h-12 sm:w-[52px] sm:h-[52px] rounded-full flex items-center justify-center cursor-pointer transition-all duration-200 hover:scale-105 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
        style={{
          background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
          boxShadow: '0 4px 20px rgba(0,0,0,0.4), 0 0 0 1px rgba(51,65,85,0.5)',
        }}
        aria-label={isOpen ? 'Close chat assistant' : 'Open CodeCraft Assistant'}
      >
        <AnimatePresence mode="wait" initial={false}>
          {isOpen ? (
            <motion.div key="close" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.15 }}>
              <ChevronDown className="w-5 h-5 text-slate-300" />
            </motion.div>
          ) : (
            <motion.div key="open" initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.5, opacity: 0 }} transition={{ duration: 0.15 }}>
              <MessageSquare className="w-5 h-5 sm:w-[22px] sm:h-[22px] text-white" />
            </motion.div>
          )}
        </AnimatePresence>
        {/* Online indicator */}
        {!isOpen && (
          <span className="absolute top-0 right-0 flex h-3 w-3">
            <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-40 animate-ping"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500 border-2 border-slate-900"></span>
          </span>
        )}
      </button>

      {/* ─── Chat Panel ─── */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="fixed inset-x-2 bottom-2 sm:inset-auto sm:bottom-[84px] sm:right-6 z-50 w-auto sm:w-[420px] h-[82vh] max-h-[600px] sm:h-[560px] flex flex-col overflow-hidden shadow-2xl"
            style={{
              background: '#0c1222',
              borderRadius: '14px',
              border: '1px solid rgba(51,65,85,0.6)',
              boxShadow: '0 8px 40px rgba(0,0,0,0.5), 0 0 0 1px rgba(30,41,59,0.3)',
            }}
          >
            {/* ─── Header ─── */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800/80" style={{ background: '#0a0f1e' }}>
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center text-blue-400 border border-slate-700/60" style={{ background: '#111827' }}>
                  <Code2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-semibold text-[13px] text-white leading-tight">CodeCraft Assistant</h3>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                    <span className="text-[11px] text-slate-400">Online</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-0.5">
                <button
                  onClick={() => setShowClearConfirm(true)}
                  title="Clear chat"
                  aria-label="Clear chat history"
                  className="p-1.5 rounded-md text-slate-500 hover:text-slate-300 hover:bg-slate-800/60 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => { setIsOpen(false); navigate('/chatbot'); }}
                  title="Open full screen"
                  aria-label="Open full screen chat"
                  className="p-1.5 rounded-md text-slate-500 hover:text-slate-300 hover:bg-slate-800/60 transition-colors"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  title="Close"
                  aria-label="Close chat"
                  className="p-1.5 rounded-md text-slate-500 hover:text-slate-300 hover:bg-slate-800/60 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* ─── Clear Confirmation Dialog ─── */}
            <AnimatePresence>
              {showClearConfirm && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 z-20 flex items-center justify-center bg-black/50 backdrop-blur-sm"
                  style={{ borderRadius: '14px' }}
                >
                  <motion.div
                    initial={{ scale: 0.9 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0.9 }}
                    className="bg-slate-900 border border-slate-700/60 rounded-xl p-5 mx-6 max-w-[280px] w-full shadow-xl"
                  >
                    <h4 className="text-sm font-semibold text-white mb-1.5">Clear conversation?</h4>
                    <p className="text-xs text-slate-400 mb-4 leading-relaxed">
                      This will remove the current chat history from this conversation view.
                    </p>
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => setShowClearConfirm(false)}
                        className="px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleClear}
                        className="px-3 py-1.5 text-xs font-medium text-white bg-red-600 hover:bg-red-500 rounded-lg transition-colors"
                      >
                        Clear Chat
                      </button>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* ─── Messages Area ─── */}
            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 text-[13px]" style={{ scrollbarWidth: 'thin', scrollbarColor: '#334155 transparent' }}>
              {/* Empty state */}
              {isEmptyState && !loading && (
                <div className="flex flex-col items-center justify-center h-full text-center px-4">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3 border border-slate-700/50" style={{ background: '#111827' }}>
                    <Code2 className="w-5 h-5 text-blue-400" />
                  </div>
                  <h4 className="text-sm font-semibold text-white mb-1">CodeCraft Assistant</h4>
                  <p className="text-xs text-slate-400 mb-4">How can I help you today?</p>
                  <div className="w-full max-w-[240px]">
                    <p className="text-[11px] text-slate-500 font-medium uppercase tracking-wider mb-2">I can help with</p>
                    <ul className="space-y-1 text-left">
                      {WELCOME_TOPICS.map((topic, i) => (
                        <li key={i} className="flex items-center gap-2 text-xs text-slate-400 py-0.5">
                          <span className="w-1 h-1 rounded-full bg-blue-500/60 shrink-0"></span>
                          {topic}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {/* Message list */}
              {messages.map((msg, index) => (
                <div
                  key={index}
                  className={`flex gap-2 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {/* Assistant avatar */}
                  {msg.role === 'assistant' && (
                    <div
                      className="w-6 h-6 rounded-md flex items-center justify-center shrink-0 mt-0.5 border border-slate-700/40"
                      style={{ background: '#111827' }}
                    >
                      <Code2 className="w-3 h-3 text-blue-400" />
                    </div>
                  )}

                  <div className="max-w-[80%] space-y-0.5">
                    <div
                      className={`px-3 py-2.5 ${
                        msg.role === 'user'
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-800/70 border border-slate-700/40 text-slate-200'
                      }`}
                      style={{
                        borderRadius: msg.role === 'user' ? '12px 12px 4px 12px' : '12px 12px 12px 4px',
                      }}
                    >
                      {renderFormattedContent(msg.content)}

                      {/* Context sources */}
                      {msg.contexts && msg.contexts.length > 0 && (
                        <div className="mt-2 pt-1.5 border-t border-slate-700/30 flex flex-wrap gap-1">
                          <span className="text-[10px] text-slate-500 mr-0.5">Sources:</span>
                          {msg.contexts.slice(0, 3).map((c, i) => (
                            <span key={i} className="px-1.5 py-0.5 text-[9px] rounded bg-slate-900/60 text-slate-400 border border-slate-700/30">
                              {c.title || c.source}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Feedback row for assistant messages */}
                    {msg.role === 'assistant' && (
                      <div className="flex items-center gap-2 px-1 text-[10px] text-slate-500">
                        <span>{msg.createdAt}</span>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleFeedback(msg, 'like')}
                            aria-label="Helpful"
                            className={`p-0.5 rounded hover:text-emerald-400 transition-colors ${msg.rating === 'like' ? 'text-emerald-400' : ''}`}
                          >
                            <ThumbsUp className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => handleFeedback(msg, 'dislike')}
                            aria-label="Not helpful"
                            className={`p-0.5 rounded hover:text-rose-400 transition-colors ${msg.rating === 'dislike' ? 'text-rose-400' : ''}`}
                          >
                            <ThumbsDown className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    )}

                    {/* User timestamp */}
                    {msg.role === 'user' && (
                      <div className="text-right text-[10px] text-slate-500 px-1">
                        {msg.createdAt}
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {/* Loading indicator */}
              {loading && (
                <div className="flex gap-2 justify-start">
                  <div className="w-6 h-6 rounded-md flex items-center justify-center shrink-0 mt-0.5 border border-slate-700/40" style={{ background: '#111827' }}>
                    <Code2 className="w-3 h-3 text-blue-400 animate-pulse" />
                  </div>
                  <div className="px-3 py-2.5 bg-slate-800/70 border border-slate-700/40 text-slate-400 flex items-center gap-1.5" style={{ borderRadius: '12px 12px 12px 4px' }}>
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-500 animate-bounce" style={{ animationDelay: '0ms' }}></span>
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '150ms' }}></span>
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '300ms' }}></span>
                    <span className="text-[11px] text-slate-500 ml-1">Thinking...</span>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* ─── Suggested Questions ─── */}
            {messages.length < 3 && !loading && (
              <div className="px-3 py-2 border-t border-slate-800/60 flex items-center gap-1.5 overflow-x-auto" style={{ scrollbarWidth: 'none', background: '#0a0f1e' }}>
                {SUGGESTED_QUESTIONS.map((q, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSend(q.text)}
                    className="whitespace-nowrap px-2.5 py-1.5 text-[11px] font-medium rounded-lg bg-slate-800/50 hover:bg-slate-700/50 text-slate-400 hover:text-slate-200 border border-slate-700/40 hover:border-slate-600/60 transition-all shrink-0"
                  >
                    {q.text}
                  </button>
                ))}
              </div>
            )}

            {/* ─── Input Area ─── */}
            <div className="px-3 py-2.5 border-t border-slate-800/60 flex items-end gap-2" style={{ background: '#0a0f1e' }}>
              <textarea
                ref={inputRef}
                value={input}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                placeholder="Ask about projects, installation, purchases..."
                rows={1}
                className="flex-1 bg-slate-800/50 border border-slate-700/50 rounded-lg px-3 py-2 text-[13px] text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500/60 transition-colors resize-none leading-snug"
                style={{ maxHeight: '80px', scrollbarWidth: 'thin' }}
                aria-label="Type your message"
              />
              <button
                onClick={() => handleSend()}
                disabled={loading || !input.trim()}
                className="p-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white disabled:opacity-30 disabled:hover:bg-blue-600 transition-all flex items-center justify-center shrink-0"
                aria-label="Send message"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
