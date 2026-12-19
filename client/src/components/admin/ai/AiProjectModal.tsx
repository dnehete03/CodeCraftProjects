import React, { useState } from 'react';
import {
  Sparkles,
  X,
  Copy,
  Check,
  RefreshCw,
  Zap,
  FileText,
  Tag,
  Search,
  Layers,
  Code2,
  ListChecks,
  BookOpen,
  ArrowRight,
} from 'lucide-react';
import { AIAPI, type AICompletePackageResult } from '../../../api/ai.api';


interface AiProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTitle?: string;
  initialCategory?: string;
  initialTechnologies?: string[];
  onApplyPackage: (pkg: Partial<AICompletePackageResult>) => void;
}

export const AiProjectModal: React.FC<AiProjectModalProps> = ({
  isOpen,
  onClose,
  initialTitle = '',
  initialCategory = '',
  initialTechnologies = [],
  onApplyPackage,
}) => {
  const [title, setTitle] = useState(initialTitle);
  const [category, setCategory] = useState(initialCategory);
  const [technologies, setTechnologies] = useState(initialTechnologies.join(', '));
  const [details, setDetails] = useState('');

  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'all' | 'description' | 'seo' | 'tags' | 'readme' | 'features'>('all');
  const [generatedData, setGeneratedData] = useState<AICompletePackageResult | null>(null);
  const [providerUsed, setProviderUsed] = useState<string>('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [editableOutput, setEditableOutput] = useState<Record<string, any>>({});

  if (!isOpen) return null;

  const handleGenerateAll = async () => {
    if (!title.trim()) {
      alert('Please enter a project title first');
      return;
    }

    setLoading(true);
    try {
      const techArray = technologies
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      const res = await AIAPI.generateCompletePackage({
        title: title.trim(),
        category,
        technologies: techArray,
        details,
      });

      setGeneratedData(res.data);
      setEditableOutput(res.data);
      setProviderUsed(res.provider);
    } catch (e: any) {
      alert(e.message || 'AI Generation failed');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleAcceptAll = () => {
    if (generatedData) {
      onApplyPackage({
        ...generatedData,
        ...editableOutput,
      });
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-5xl max-h-[90vh] bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl flex flex-col overflow-hidden text-slate-100">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-800/80 bg-slate-900/90">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-lg shadow-indigo-600/30">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <span>AI Project Intelligence Generator</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  PRO
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Generate high-quality project descriptions, README, SEO metadata, and tags automatically
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Form Inputs Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-950/60 border border-slate-800/80 p-4 rounded-2xl">
            <div>
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block mb-1.5">
                Project Title <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. React Admin Dashboard SaaS"
                className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block mb-1.5">
                Category
              </label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g. Web Development"
                className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block mb-1.5">
                Technologies (comma separated)
              </label>
              <input
                type="text"
                value={technologies}
                onChange={(e) => setTechnologies(e.target.value)}
                placeholder="React, TypeScript, Express, MongoDB"
                className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Additional Guidance Input */}
          <div>
            <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block mb-1.5">
              Additional Details / Key Features (Optional Prompting Context)
            </label>
            <textarea
              rows={2}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="e.g. Includes dark mode, Stripe billing, role-based auth, and ApexCharts..."
              className="w-full px-3.5 py-2.5 bg-slate-950/60 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 resize-none"
            />
          </div>

          {/* Action Toolbar */}
          <div className="flex items-center justify-between border-t border-slate-800 pt-4">
            <div className="flex items-center gap-2">
              <button
                onClick={handleGenerateAll}
                disabled={loading}
                className="px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white rounded-xl text-sm font-bold shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-2 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Generating with AI...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Generate Full Project Listing</span>
                  </>
                )}
              </button>

              {providerUsed && (
                <span className="text-xs font-mono text-slate-400 bg-slate-800 px-3 py-1.5 rounded-xl border border-slate-700">
                  Provider: <strong className="text-indigo-400 uppercase">{providerUsed}</strong>
                </span>
              )}
            </div>

            {generatedData && (
              <button
                onClick={handleAcceptAll}
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-sm font-bold shadow-lg shadow-emerald-600/30 transition-all flex items-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                <span>Accept & Apply to Form</span>
              </button>
            )}
          </div>

          {/* Generated Results Tabs & Output Container */}
          {generatedData && (
            <div className="space-y-4 pt-4 border-t border-slate-800/80">
              {/* Tab Navigation */}
              <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3">
                {[
                  { id: 'all', label: 'All Outputs', icon: Layers },
                  { id: 'description', label: 'Description', icon: FileText },
                  { id: 'seo', label: 'SEO Metadata', icon: Search },
                  { id: 'tags', label: 'Smart Tags', icon: Tag },
                  { id: 'readme', label: 'README.md', icon: BookOpen },
                  { id: 'features', label: 'Features & FAQs', icon: ListChecks },
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setActiveTab(t.id as any)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                      activeTab === t.id
                        ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/40'
                        : 'bg-slate-800/40 text-slate-400 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <t.icon className="w-3.5 h-3.5" />
                    <span>{t.label}</span>
                  </button>
                ))}
              </div>

              {/* Tab Content Display */}
              <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
                {/* 1. Descriptions */}
                {(activeTab === 'all' || activeTab === 'description') && (
                  <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5" /> Short Description & Overview
                      </span>
                      <button
                        onClick={() => handleCopy(generatedData.description, 'desc')}
                        className="text-xs text-slate-400 hover:text-white flex items-center gap-1"
                      >
                        {copiedKey === 'desc' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedKey === 'desc' ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>

                    <div>
                      <label className="text-[11px] font-bold text-slate-400 uppercase">Short Description</label>
                      <p className="text-xs text-slate-200 mt-1 bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                        {generatedData.shortDescription}
                      </p>
                    </div>

                    <div>
                      <label className="text-[11px] font-bold text-slate-400 uppercase">Full Description (Markdown)</label>
                      <pre className="text-xs text-slate-300 whitespace-pre-wrap font-sans mt-1 bg-slate-900 p-3 rounded-xl border border-slate-800">
                        {generatedData.description}
                      </pre>
                    </div>
                  </div>
                )}

                {/* 2. SEO */}
                {(activeTab === 'all' || activeTab === 'seo') && (
                  <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-purple-400 flex items-center gap-1.5">
                        <Search className="w-3.5 h-3.5" /> SEO Metadata
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                      <div>
                        <span className="text-slate-400 font-semibold">SEO Title:</span>
                        <p className="text-slate-200 mt-1 bg-slate-900 p-2 rounded-lg border border-slate-800">{generatedData.seoTitle}</p>
                      </div>
                      <div>
                        <span className="text-slate-400 font-semibold">SEO Keywords:</span>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {generatedData.seoKeywords?.map((k, i) => (
                            <span key={i} className="px-2 py-0.5 bg-slate-900 text-slate-300 rounded text-[10px] border border-slate-800">
                              {k}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="md:col-span-2">
                        <span className="text-slate-400 font-semibold">SEO Description:</span>
                        <p className="text-slate-200 mt-1 bg-slate-900 p-2 rounded-lg border border-slate-800">{generatedData.seoDescription}</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* 3. Tags */}
                {(activeTab === 'all' || activeTab === 'tags') && (
                  <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-pink-400 flex items-center gap-1.5">
                        <Tag className="w-3.5 h-3.5" /> Smart Tags ({generatedData.tags?.length || 0})
                      </span>
                      <button
                        onClick={() => handleCopy(generatedData.tags?.join(', ') || '', 'tags')}
                        className="text-xs text-slate-400 hover:text-white flex items-center gap-1"
                      >
                        {copiedKey === 'tags' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedKey === 'tags' ? 'Copied' : 'Copy All'}</span>
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {generatedData.tags?.map((t, i) => (
                        <span key={i} className="px-2.5 py-1 bg-pink-500/10 border border-pink-500/30 text-pink-300 text-xs rounded-xl font-medium">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* 4. README */}
                {(activeTab === 'all' || activeTab === 'readme') && (
                  <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5" /> Generated README.md
                      </span>
                      <button
                        onClick={() => handleCopy(generatedData.readme || '', 'readme')}
                        className="text-xs text-slate-400 hover:text-white flex items-center gap-1"
                      >
                        {copiedKey === 'readme' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedKey === 'readme' ? 'Copied' : 'Copy README'}</span>
                      </button>
                    </div>
                    <pre className="text-xs font-mono text-slate-300 whitespace-pre-wrap bg-slate-900 p-4 rounded-xl border border-slate-800 overflow-x-auto">
                      {generatedData.readme}
                    </pre>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
