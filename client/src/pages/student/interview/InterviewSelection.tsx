import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Sparkles, ArrowRight, Play, BookOpen, Clock, Layers, ShieldAlert, Check } from 'lucide-react';
import { StudentDashboardAPI } from '../../../api/studentDashboard.api';
import { InterviewAPI } from '../../../api/interview.api';
import PageTransition from '../../../components/layout/PageTransition';

export default function InterviewSelection() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const getInitialType = () => {
    const urlType = searchParams.get('type');
    if (urlType) {
      sessionStorage.setItem('codecraft_selected_interview_track', urlType);
      return urlType;
    }
    const savedType = sessionStorage.getItem('codecraft_selected_interview_track');
    if (savedType) {
      return savedType;
    }
    return 'Technical';
  };

  const [purchasedProjects, setPurchasedProjects] = useState<any[]>([]);
  const [selectedProject, setSelectedProject] = useState<string>('');
  const [selectedType, setSelectedType] = useState<string>(getInitialType);
  const [selectedMode, setSelectedMode] = useState<'Quick' | 'Standard' | 'Advanced'>('Standard');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Sync if URL search params change
  useEffect(() => {
    const urlType = searchParams.get('type');
    if (urlType) {
      setSelectedType(urlType);
      sessionStorage.setItem('codecraft_selected_interview_track', urlType);
    }
  }, [searchParams]);

  const handleTrackSelect = (track: string) => {
    setSelectedType(track);
    sessionStorage.setItem('codecraft_selected_interview_track', track);
  };

  useEffect(() => {
    StudentDashboardAPI.getRecentPurchases()
      .then((res) => {
        if (res.success && res.data) {
          setPurchasedProjects(res.data);
          if (res.data.length > 0) {
            setSelectedProject(res.data[0].projectId);
          }
        }
      })
      .catch(() => setPurchasedProjects([]));
  }, []);

  const handleStartSession = async () => {
    setLoading(true);
    setError(null);
    try {
      const duration = selectedMode === 'Quick' ? 10 : selectedMode === 'Advanced' ? 45 : 20;

      const session = await InterviewAPI.startSession({
        projectId: selectedProject || undefined,
        interviewType: selectedType,
        mode: selectedMode,
        durationMinutes: duration,
      });

      navigate(`/student/interview/session/${session._id}`);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to start interview session.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageTransition>
      <div className="max-w-4xl mx-auto space-y-8 pb-12 text-slate-100">
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-10 shadow-2xl space-y-8">
          {/* Header */}
          <div className="space-y-2 border-b border-slate-800 pb-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-blue-500/10 border border-blue-500/30 rounded-full text-xs font-bold text-blue-400">
              <Sparkles className="w-4 h-4 text-blue-400" />
              <span>Interview Setup</span>
            </div>
            <h1 className="text-3xl font-extrabold text-white">Configure Your AI Mock Interview</h1>
            <p className="text-slate-400 text-sm">
              Select your interview focus track, purchased marketplace project, and session duration.
            </p>
          </div>

          {error && (
            <div className="p-4 bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm font-medium rounded-xl flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* 1. Track Selection */}
          <div className="space-y-3">
            <label className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
              1. Select Interview Track
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {['Project Viva', 'Technical', 'Coding', 'HR', 'System Design', 'Behavioral'].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => handleTrackSelect(t)}
                  className={`p-4 rounded-2xl text-left border text-sm font-bold transition-all flex items-center justify-between ${
                    selectedType === t
                      ? 'bg-blue-600/20 border-blue-500 text-white shadow-lg shadow-blue-600/10'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:bg-slate-800'
                  }`}
                >
                  <span>{t}</span>
                  {selectedType === t && <Check className="w-4 h-4 text-blue-400" />}
                </button>
              ))}
            </div>
          </div>

          {/* 2. Purchased Project Selection (for Project Viva) */}
          <div className="space-y-3">
            <label className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
              2. Select Purchased Project (Optional for General Mocks)
            </label>
            {purchasedProjects.length === 0 ? (
              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 text-xs text-slate-400">
                No purchased projects found. You can still practice general technical and coding mock interviews!
              </div>
            ) : (
              <select
                value={selectedProject}
                onChange={(e) => setSelectedProject(e.target.value)}
                className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-2xl text-sm text-white focus:outline-none focus:border-blue-500 font-semibold"
              >
                <option value="">General (No Specific Project)</option>
                {purchasedProjects.map((p) => (
                  <option key={p.projectId} value={p.projectId}>
                    {p.projectName} ({p.category})
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* 3. Duration & Mode Selection */}
          <div className="space-y-3">
            <label className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
              3. Select Mode & Duration
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { mode: 'Quick', duration: '10 Mins', count: '3 Questions' },
                { mode: 'Standard', duration: '20 Mins', count: '5 Questions' },
                { mode: 'Advanced', duration: '45 Mins', count: '8 Questions' },
              ].map((m) => (
                <button
                  key={m.mode}
                  type="button"
                  onClick={() => setSelectedMode(m.mode as any)}
                  className={`p-5 rounded-2xl border text-left space-y-2 transition-all ${
                    selectedMode === m.mode
                      ? 'bg-blue-600/20 border-blue-500 text-white shadow-lg shadow-blue-600/10'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:bg-slate-800'
                  }`}
                >
                  <div className="text-base font-bold text-white">{m.mode} Mode</div>
                  <div className="text-xs font-mono text-blue-400">{m.duration}</div>
                  <div className="text-[11px] text-slate-400">{m.count}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Action Launcher */}
          <div className="pt-6 border-t border-slate-800 flex justify-end">
            <button
              onClick={handleStartSession}
              disabled={loading}
              className="px-8 py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm rounded-xl shadow-lg shadow-blue-600/30 transition-all flex items-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <span>Launching AI Interview...</span>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-white" />
                  <span>Start Live Mock Interview</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
