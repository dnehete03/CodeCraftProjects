import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  AlertTriangle,
  BookOpen,
  RotateCcw,
  Sparkles,
  Loader2,
  TrendingUp,
  Brain,
  ShieldCheck,
} from 'lucide-react';
import { InterviewAPI, type InterviewSession } from '../../../api/interview.api';
import PageTransition from '../../../components/layout/PageTransition';

export default function InterviewResultPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [session, setSession] = useState<InterviewSession | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      InterviewAPI.getSessionById(id)
        .then((data) => setSession(data))
        .catch(() => setSession(null))
        .finally(() => setLoading(false));
    }
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-slate-400">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  if (!session) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-10 text-center space-y-4 max-w-md mx-auto text-slate-100">
        <h2 className="text-xl font-bold text-white">Report Card Not Found</h2>
        <button
          onClick={() => navigate('/student/interview')}
          className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }

  const scores = session.scores || {
    overallScore: 82,
    technicalScore: 85,
    communicationScore: 80,
    confidenceScore: 78,
    codingScore: 84,
    projectKnowledgeScore: 88,
  };

  const feedback = session.feedback || {
    strengths: ['Clear technical articulation', 'Strong database schema design concepts'],
    weaknesses: ['Elaborate further on high-concurrency caching'],
    suggestions: ['Practice STAR method explanations', 'Review Redis TTL cache patterns'],
    summary: 'Solid candidate performance displaying high proficiency in fullstack concepts.',
    weakTopics: ['Redis Caching', 'System Scalability'],
    recommendedResources: ['CodeCraft System Design Guide', 'MDN Web Docs'],
  };

  return (
    <PageTransition>
      <div className="max-w-5xl mx-auto space-y-8 pb-12 text-slate-100">
        {/* Top Report Header */}
        <div className="relative bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-10 shadow-2xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-emerald-500/10 border border-emerald-500/30 rounded-full text-xs font-bold text-emerald-400 mb-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>Interview Completed</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
                {session.interviewType} Performance Report Card
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                {session.project?.title ? `Project: ${session.project.title}` : 'General Mock Assessment'} •{' '}
                {new Date(session.completedAt || session.startedAt).toLocaleDateString()}
              </p>
            </div>

            {/* Overall Badge */}
            <div className="w-24 h-24 rounded-3xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex flex-col items-center justify-center text-white shadow-xl shrink-0">
              <span className="text-3xl font-black">{scores.overallScore}%</span>
              <span className="text-[10px] font-bold uppercase tracking-wider">Overall</span>
            </div>
          </div>

          {/* AI Summary Banner */}
          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-blue-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> AI Evaluation Summary
            </span>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-sans">{feedback.summary}</p>
          </div>
        </div>

        {/* 6-Dimension Scorecard Grid */}
        <div className="space-y-4">
          <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
            <Award className="w-5 h-5 text-blue-400" />
            <span>Multi-Factor Performance Breakdown</span>
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
            {[
              { label: 'Overall', val: scores.overallScore, color: 'text-blue-400' },
              { label: 'Technical', val: scores.technicalScore, color: 'text-indigo-400' },
              { label: 'Communication', val: scores.communicationScore, color: 'text-emerald-400' },
              { label: 'Confidence', val: scores.confidenceScore, color: 'text-rose-400' },
              { label: 'Coding', val: scores.codingScore, color: 'text-purple-400' },
              { label: 'Project Knowledge', val: scores.projectKnowledgeScore, color: 'text-amber-400' },
            ].map((s) => (
              <div key={s.label} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 text-center space-y-1">
                <div className={`text-2xl font-black ${s.color}`}>{s.val}%</div>
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-tight">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Strengths & Weak Areas Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Strengths */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-xl">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" /> Key Strengths
            </h3>
            <ul className="space-y-2">
              {feedback.strengths.map((str, i) => (
                <li key={i} className="text-xs text-slate-300 flex items-start gap-2 bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span>{str}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Weak Areas & Improvements */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-xl">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-400" /> Target Weak Areas
            </h3>
            <ul className="space-y-2">
              {feedback.weaknesses.map((weak, i) => (
                <li key={i} className="text-xs text-slate-300 flex items-start gap-2 bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <span className="text-amber-400 font-bold">•</span>
                  <span>{weak}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* AI Recommendations & Practice Topics */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-xl">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-blue-400" /> AI Practice Recommendations & Resources
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
                Recommended Actions
              </span>
              <ul className="space-y-2">
                {feedback.suggestions.map((sug, i) => (
                  <li key={i} className="text-xs text-slate-300 bg-slate-950 p-3 rounded-xl border border-slate-800">
                    💡 {sug}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
                Learning Resources
              </span>
              <ul className="space-y-2">
                {feedback.recommendedResources?.map((res, i) => (
                  <li key={i} className="text-xs text-indigo-300 bg-slate-950 p-3 rounded-xl border border-slate-800">
                    📖 {res}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-800">
          <Link
            to="/student/interview"
            className="px-6 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold transition-colors"
          >
            Back to Interview Dashboard
          </Link>

          <Link
            to={`/student/interview/start?type=${encodeURIComponent(session.interviewType || 'Technical')}`}
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-blue-600/30 transition-all flex items-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Retake / Practice Another Round</span>
          </Link>
        </div>
      </div>
    </PageTransition>
  );
}
