import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  MessageSquareCode,
  Send,
  Sparkles,
  Trash2,
  ThumbsUp,
  ThumbsDown,
  Copy,
  Check,
  RefreshCw,
  Upload,
  Database,
  ShieldCheck,
  BarChart3,
  BookOpen,
  Code2,
  ChevronRight,
  HelpCircle,
} from 'lucide-react';
import { chatbotApi } from '../api/chatbot.api';
import type { IChatMessage, IChatbotStatus } from '../types/chatbot.types';
import toast from 'react-hot-toast';

const STUDENT_PROMPTS = [
  'What are the trending React projects on CodeCraft?',
  'How does the 14-day refund policy work?',
  'Explain installation steps for Node.js & MongoDB projects',
  'Suggest MERN stack projects with source code',
];

const ADMIN_PROMPTS = [
  "What is today's revenue and total completed orders?",
  'Show total registered students and user growth',
  'What are the top selling projects this month?',
  'Show pending refund requests requiring review',
];

export const ChatbotPage: React.FC = () => {
  const [messages, setMessages] = useState<IChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<IChatbotStatus | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadContent, setUploadContent] = useState('');
  const [uploadCategory, setUploadCategory] = useState('Documentation');
  const [isReindexing, setIsReindexing] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchHistory();
    fetchStatus();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchHistory = async () => {
    try {
      const res = await chatbotApi.getHistory();
      if (res.success && res.data && res.data.length > 0) {
        const result: IChatMessage[] = [];
        res.data.forEach((item: any) => {
          result.push({
            role: 'user',
            content: item.question,
            createdAt: new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          });
          result.push({
            role: 'assistant',
            content: item.answer,
            contexts: item.contexts,
            provider: item.provider,
            tokensUsed: item.tokensUsed,
            historyId: item._id,
            rating: item.rating,
            createdAt: new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          });
        });
        setMessages(result);
      } else {
        setMessages([
          {
            role: 'assistant',
            content:
              '👋 Welcome to the **CodeCraft Production AI Workspace**.\n\nI am connected to the live platform database and vector knowledge base. Ask me about project features, analytics, setup instructions, or policies!',
            createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ]);
      }
    } catch (e) {
      // fallback
    }
  };

  const fetchStatus = async () => {
    try {
      const res = await chatbotApi.getStatus();
      if (res.success) setStatus(res.data);
    } catch (e) {
      // silent
    }
  };

  const handleSend = async (queryText?: string) => {
    const query = queryText || input;
    if (!query.trim() || loading) return;

    const userMsg: IChatMessage = {
      role: 'user',
      content: query,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!queryText) setInput('');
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
    } catch (err) {
      toast.error('Failed to receive response from AI backend');
    } finally {
      setLoading(false);
    }
  };

  const handleClearHistory = async () => {
    try {
      await chatbotApi.clearHistory();
      setMessages([
        {
          role: 'assistant',
          content: 'Conversation history cleared.',
          createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
      toast.success('Chat history cleared');
    } catch (e) {
      toast.error('Could not clear history');
    }
  };

  const handleReindex = async () => {
    setIsReindexing(true);
    try {
      const res = await chatbotApi.reindex();
      if (res.success) {
        toast.success(`Knowledge Base reindexed (${res.data?.indexed || 0} documents indexed)`);
        fetchStatus();
      }
    } catch (e) {
      toast.error('Reindexing failed');
    } finally {
      setIsReindexing(false);
    }
  };

  const handleUploadDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadTitle.trim() || !uploadContent.trim()) return;

    try {
      const res = await chatbotApi.uploadDocument(uploadTitle, uploadContent, uploadCategory);
      if (res.success) {
        toast.success('Document uploaded and indexed into Vector DB!');
        setShowUploadModal(false);
        setUploadTitle('');
        setUploadContent('');
        fetchStatus();
      }
    } catch (e) {
      toast.error('Failed to upload document');
    }
  };

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    toast.success('Code copied!');
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const renderFormattedContent = (content: string) => {
    const codeBlockRegex = /```(\w+)?\n([\s\S]*?)```/g;
    const parts = [];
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
        <div key={`code-${localIdx}`} className="my-3 rounded-lg overflow-hidden border border-slate-700/60 bg-slate-950 text-slate-100 text-xs shadow-md">
          <div className="flex items-center justify-between px-3 py-1.5 bg-slate-900 border-b border-slate-800 text-slate-400 font-mono text-[11px]">
            <span>{lang}</span>
            <button
              onClick={() => copyToClipboard(codeSnippet, localIdx)}
              className="flex items-center gap-1 hover:text-white transition-colors"
            >
              {copiedIndex === localIdx ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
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
            <span className="text-indigo-400 font-bold">•</span>
            <span>{line.substring(2)}</span>
          </span>
        );
      } else if (line.startsWith('### ')) {
        formattedLine = <h3 className="font-semibold text-slate-100 mt-3 mb-1 text-sm">{line.substring(4)}</h3>;
      }
      return <React.Fragment key={i}>{formattedLine}{i < lines.length - 1 ? <br /> : null}</React.Fragment>;
    });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col pt-16">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border-b border-slate-800 px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800 text-white">
              <MessageSquareCode className="w-6 h-6 text-indigo-400" />
            </div>
            <div>
              <h1 className="text-xl font-bold flex items-center gap-2">
                CodeCraft AI RAG Assistant
                <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  Online
                </span>
              </h1>
              <p className="text-xs text-slate-400">Retrieval Augmented Generation with Live MongoDB & ChromaDB</p>
            </div>
          </div>

          {/* Status Metrics & Actions */}
          <div className="flex items-center gap-3 text-xs">
            {status && (
              <div className="hidden md:flex items-center gap-4 px-3.5 py-1.5 rounded-xl bg-slate-900/80 border border-slate-800 text-slate-300">
                <span className="flex items-center gap-1.5">
                  <Database className="w-3.5 h-3.5 text-indigo-400" />
                  Docs: <strong className="text-white">{status.knowledgeBaseDocuments}</strong>
                </span>
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  Engine: <strong className="text-white">{status.vectorDatabase}</strong>
                </span>
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                  Model: <strong className="text-white capitalize">{status.aiProvider}</strong>
                </span>
              </div>
            )}

            <button
              onClick={handleReindex}
              disabled={isReindexing}
              className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 flex items-center gap-1.5 transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isReindexing ? 'animate-spin' : ''}`} />
              <span>{isReindexing ? 'Indexing...' : 'Reindex RAG'}</span>
            </button>

            <button
              onClick={() => setShowUploadModal(true)}
              className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white flex items-center gap-1.5 shadow-md transition-colors"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Doc</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Workspace */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Sidebar: Quick Prompts & Specs */}
        <div className="lg:col-span-1 space-y-6">
          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-indigo-400" />
              Student Prompt Guide
            </h3>
            <div className="space-y-1.5">
              {STUDENT_PROMPTS.map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(p)}
                  className="w-full text-left p-2.5 rounded-xl bg-slate-950 hover:bg-indigo-950/40 hover:border-indigo-500/40 border border-slate-800 text-xs text-slate-300 transition-all flex items-center justify-between group"
                >
                  <span className="line-clamp-2">{p}</span>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-indigo-400 shrink-0" />
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <BarChart3 className="w-4 h-4 text-emerald-400" />
              Admin Analytics Prompts
            </h3>
            <div className="space-y-1.5">
              {ADMIN_PROMPTS.map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(p)}
                  className="w-full text-left p-2.5 rounded-xl bg-slate-950 hover:bg-emerald-950/40 hover:border-emerald-500/40 border border-slate-800 text-xs text-slate-300 transition-all flex items-center justify-between group"
                >
                  <span className="line-clamp-2">{p}</span>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-emerald-400 shrink-0" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Main Chat Window */}
        <div className="lg:col-span-3 rounded-2xl bg-slate-900/90 border border-slate-800 flex flex-col h-[700px] shadow-2xl overflow-hidden">
          {/* Chat Top Bar */}
          <div className="px-5 py-3 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Code2 className="w-4 h-4 text-indigo-400" />
              <span>Full Context Window • Smart Code Generation</span>
            </div>
            <button
              onClick={handleClearHistory}
              className="text-xs text-slate-400 hover:text-rose-400 flex items-center gap-1 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear History
            </button>
          </div>

          {/* Messages Stream */}
          <div className="flex-1 overflow-y-auto p-5 space-y-5 text-xs scrollbar-thin scrollbar-thumb-slate-800">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'assistant' && (
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 via-purple-600 to-indigo-700 flex items-center justify-center text-white shrink-0 font-bold shadow-md">
                    AI
                  </div>
                )}

                <div className="max-w-[85%] space-y-1.5">
                  <div
                    className={`p-4 rounded-2xl ${
                      msg.role === 'user'
                        ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-br-none'
                        : 'bg-slate-950 border border-slate-800 text-slate-200 rounded-bl-none shadow-sm'
                    }`}
                  >
                    {renderFormattedContent(msg.content)}

                    {msg.contexts && msg.contexts.length > 0 && (
                      <div className="mt-3 pt-2.5 border-t border-slate-800 flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] text-slate-400 font-semibold">Sources Used:</span>
                        {msg.contexts.map((c, i) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 text-[10px] rounded-md bg-slate-900 text-indigo-300 border border-indigo-500/20"
                          >
                            {c.title || c.source}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {msg.role === 'assistant' && (
                    <div className="flex items-center justify-between text-[11px] text-slate-500 px-1">
                      <span>{msg.createdAt}</span>
                      <div className="flex items-center gap-2">
                        {msg.provider && (
                          <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-slate-900 text-slate-400">
                            {msg.provider}
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {msg.role === 'user' && (
                  <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-slate-300 shrink-0 font-medium">
                    You
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex gap-3 justify-start">
                <div className="w-8 h-8 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-indigo-400 shrink-0">
                  <MessageSquareCode className="w-4 h-4 animate-pulse" />
                </div>
                <div className="p-4 rounded-2xl rounded-bl-none bg-slate-950 border border-slate-800 text-slate-400 flex items-center gap-3">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-indigo-400 animate-ping"></span>
                    <span className="w-2 h-2 rounded-full bg-purple-400 animate-ping" style={{ animationDelay: '200ms' }}></span>
                    <span className="w-2 h-2 rounded-full bg-pink-400 animate-ping" style={{ animationDelay: '400ms' }}></span>
                  </div>
                  <span className="text-xs">Analyzing MongoDB database & ChromaDB vectors...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Bottom Input */}
          <div className="p-4 bg-slate-950 border-t border-slate-800 flex items-center gap-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask CodeCraft AI (e.g. installation guide, revenue analytics, project tech stacks...)"
              className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
            />
            <button
              onClick={() => handleSend()}
              disabled={loading || !input.trim()}
              className="px-5 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-medium disabled:opacity-40 hover:opacity-90 transition-opacity flex items-center gap-2 text-xs shrink-0"
            >
              <Send className="w-4 h-4" />
              <span>Send</span>
            </button>
          </div>
        </div>
      </div>

      {/* Upload Document Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-800 p-6 space-y-4 shadow-2xl">
            <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <Upload className="w-5 h-5 text-indigo-400" />
              Upload Document to RAG
            </h3>
            <form onSubmit={handleUploadDocument} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Document Title</label>
                <input
                  type="text"
                  value={uploadTitle}
                  onChange={(e) => setUploadTitle(e.target.value)}
                  placeholder="e.g. Custom Deployment Guide"
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Category</label>
                <select
                  value={uploadCategory}
                  onChange={(e) => setUploadCategory(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-indigo-500"
                >
                  <option value="Documentation">Documentation</option>
                  <option value="Policies">Policies</option>
                  <option value="Support">Support</option>
                  <option value="FAQ">FAQ</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Markdown / Plaintext Content</label>
                <textarea
                  rows={6}
                  value={uploadContent}
                  onChange={(e) => setUploadContent(e.target.value)}
                  placeholder="Paste document text or markdown..."
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-slate-100 focus:outline-none focus:border-indigo-500 font-mono"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 text-white font-medium hover:bg-indigo-500"
                >
                  Upload & Index
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatbotPage;
