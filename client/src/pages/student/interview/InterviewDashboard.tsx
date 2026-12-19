import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Brain,
  Code2,
  Users,
  Layers,
  Award,
  Clock,
  Play,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  BookOpen,
} from 'lucide-react';
import { InterviewAPI, type InterviewSession } from '../../../api/interview.api';
import PageTransition from '../../../components/layout/PageTransition';

export default function InterviewDashboard() {
  const navigate = useNavigate();
  const [history, setHistory] = useState<InterviewSession[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    InterviewAPI.getHistory()
      .then((data) => setHistory(data))
      .catch(() => setHistory([]))
      .finally(() => setLoading(false));
  }, []);

  const totalSessions = history.length;
  const completedSessions = history.filter((s) => s.status === 'completed');
  const avgScore = completedSessions.length
    ? Math.round(
        completedSessions.reduce((acc, curr) => acc + (curr.scores?.overallScore || 0), 0) /
          completedSessions.length
      )
    : 0;

  const launchCards = [
    {
      type: 'Project Viva',
      desc: 'Practice viva voce questions specific to your purchased marketplace projects.',
      icon: BookOpen,
      color: 'from-blue-600 to-indigo-600',
      badge: 'RECOMMENDED FOR PROJECTS',
    },
    {
      type: 'Technical',
      desc: 'Master core fullstack, API design, database indexing, and backend questions.',
      icon: Brain,
      color: 'from-purple-600 to-violet-600',
      badge: 'FULLSTACK & TECH',
    },
    {
      type: 'Coding',
      desc: 'Solve live algorithmic coding challenges with automatic test case validation.',
      icon: Code2,
      color: 'from-emerald-600 to-teal-600',
      badge: 'SANDBOX READY',
    },
    {
      type: 'HR',
      desc: 'Prepare for behavioral questions, career goals, situational scenarios, & culture fit.',
      icon: Users,
      color: 'from-rose-600 to-pink-600',
      badge: 'BEHAVIORAL & STAR',
    },
    {
      type: 'System Design',
      desc: 'Design scalable distributed systems, microservices, caching, & database sharding.',
      icon: Layers,
      color: 'from-amber-600 to-orange-600',
      badge: 'ARCHITECTURE & SCALE',
    },
  ];

  return (
    <PageTransition>
      <div className="space-y-8 pb-12 text-slate-100">
        {/* Header Hero Banner */}
        <div className="relative bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-10 shadow-2xl overflow-hidden">
          <div className="relative z-10 max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-blue-500/10 border border-blue-500/30 rounded-full text-xs font-bold text-blue-400">
              <Sparkles className="w-4 h-4 text-blue-400" />
              <span>AI Interactive Mock Interview Assistant</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              Ace Your Technical Interviews & <span className="text-blue-500">Project Vivas</span>
            </h1>

            <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
              Practice real-time text & voice mock interviews tailored to your purchased CodeCraft projects and tech stack with immediate AI scorecard feedback.
            </p>

            <div className="pt-2 flex flex-wrap gap-4">
              <button
                onClick={() => navigate('/student/interview/start')}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm rounded-xl shadow-lg shadow-blue-600/30 transition-all flex items-center gap-2"
              >
                <Play className="w-4 h-4 fill-white" />
                <span>Start New Mock Interview</span>
              </button>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-2">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Mock Sessions</div>
            <div className="text-3xl font-black text-white">{totalSessions}</div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-2">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Completed Interviews</div>
            <div className="text-3xl font-black text-emerald-400">{completedSessions.length}</div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-2">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Average AI Score</div>
            <div className="text-3xl font-black text-blue-400">{avgScore}%</div>
          </div>
        </div>

        {/* Launch Cards Grid */}
        <div className="space-y-4">
          <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
            <Award className="w-5 h-5 text-blue-400" />
            <span>Select Interview Track</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {launchCards.map((card) => (
              <div
                key={card.type}
                onClick={() => navigate(`/student/interview/start?type=${encodeURIComponent(card.type)}`)}
                className="group bg-slate-900 border border-slate-800 hover:border-blue-500/40 rounded-2xl p-6 transition-all duration-200 cursor-pointer flex flex-col justify-between space-y-4 shadow-xl hover:shadow-2xl hover:-translate-y-1"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${card.color} flex items-center justify-center text-white shadow-lg`}>
                      <card.icon className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 bg-slate-800 text-slate-300 rounded-full border border-slate-700">
                      {card.badge}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-white group-hover:text-blue-400 transition-colors">
                    {card.type} Interview
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{card.desc}</p>
                </div>

                <div className="pt-4 border-t border-slate-800 flex items-center justify-between text-xs font-semibold text-blue-400 group-hover:text-blue-300">
                  <span>Start Practice Session</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Session History */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
              <Clock className="w-5 h-5 text-indigo-400" />
              <span>Recent Interview Sessions</span>
            </h2>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 bg-slate-800/60 rounded-xl animate-pulse"></div>
              ))}
            </div>
          ) : history.length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-sm">
              No interview sessions recorded yet. Start your first mock interview above!
            </div>
          ) : (
            <div className="divide-y divide-slate-800/80">
              {history.map((sess) => (
                <div key={sess._id} className="py-4 flex items-center justify-between hover:bg-slate-800/40 px-3 rounded-xl transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center font-bold text-sm">
                      {sess.scores?.overallScore || 0}%
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white">
                        {sess.interviewType} ({sess.mode} Mode)
                      </h4>
                      <p className="text-xs text-slate-400">
                        {sess.project?.title ? `Project: ${sess.project.title}` : 'General Mock Round'} •{' '}
                        {new Date(sess.startedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <Link
                    to={`/student/interview/result/${sess._id}`}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5"
                  >
                    <span>View Report</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </PageTransition>
  );
}
