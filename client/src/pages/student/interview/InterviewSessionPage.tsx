import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Brain,
  CheckCircle2,
  ArrowRight,
  Send,
  Loader2,
  Award,
  Sparkles,
  ShieldCheck,
  Code2,
} from 'lucide-react';
import { InterviewAPI, type InterviewSession, type AnswerEntry } from '../../../api/interview.api';
import { VoiceRecorder } from '../../../components/interview/VoiceRecorder';
import { Timer } from '../../../components/interview/Timer';
import { CodingEditor } from '../../../components/interview/CodingEditor';
import PageTransition from '../../../components/layout/PageTransition';

export default function InterviewSessionPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [session, setSession] = useState<InterviewSession | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answerText, setAnswerText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [currentFeedback, setCurrentFeedback] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      InterviewAPI.getSessionById(id)
        .then((data) => {
          setSession(data);
          // Pre-fill answer if already submitted for current question
          if (data.answers && data.answers.length > 0) {
            const firstQ = data.questions[0];
            const existing = data.answers.find((a) => a.questionId === firstQ.questionId);
            if (existing) {
              setAnswerText(existing.answerText);
              setCurrentFeedback(existing.feedback);
            }
          }
        })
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
        <h2 className="text-xl font-bold text-white">Interview Session Not Found</h2>
        <p className="text-sm text-slate-400">This session may have been completed or does not exist.</p>
        <button
          onClick={() => navigate('/student/interview')}
          className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold"
        >
          Return to Interview Dashboard
        </button>
      </div>
    );
  }

  const currentQuestion = session.questions[currentIndex];
  const totalQuestions = session.questions.length;
  const isLastQuestion = currentIndex === totalQuestions - 1;

  const handleSubmitAnswer = async () => {
    if (!answerText.trim()) return;

    setSubmitting(true);
    setEvaluating(true);
    try {
      const res = await InterviewAPI.submitAnswer({
        sessionId: session._id,
        questionId: currentQuestion.questionId,
        answerText,
        timeTakenSeconds: 30,
      });

      setCurrentFeedback(res.evaluation);
    } catch (e: any) {
      alert(e.message || 'Failed to evaluate answer');
    } finally {
      setSubmitting(false);
      setEvaluating(false);
    }
  };

  const handleNextQuestion = () => {
    if (currentIndex < totalQuestions - 1) {
      const nextIdx = currentIndex + 1;
      setCurrentIndex(nextIdx);
      const nextQ = session.questions[nextIdx];
      const existing = session.answers?.find((a) => a.questionId === nextQ.questionId);
      setAnswerText(existing?.answerText || '');
      setCurrentFeedback(existing?.feedback || null);
    }
  };

  const handleFinishInterview = async () => {
    try {
      await InterviewAPI.finishSession(session._id);
      navigate(`/student/interview/result/${session._id}`);
    } catch (e: any) {
      alert(e.message || 'Failed to complete session');
    }
  };

  return (
    <PageTransition>
      <div className="max-w-5xl mx-auto space-y-6 pb-12 text-slate-100">
        {/* Top Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
          <div>
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-blue-400">
              <Brain className="w-4 h-4" />
              <span>{session.interviewType} Interview ({session.mode} Mode)</span>
            </div>
            <h1 className="text-xl font-bold text-white mt-1">
              {session.project?.title ? session.project.title : 'Live AI Candidate Assessment'}
            </h1>
          </div>

          <div className="w-full sm:w-72">
            <Timer durationMinutes={session.durationMinutes} onTimeExpired={handleFinishInterview} />
          </div>
        </div>

        {/* Progress Tracker */}
        <div className="flex items-center justify-between text-xs font-bold text-slate-400 bg-slate-900/60 p-3 rounded-2xl border border-slate-800">
          <span>Question {currentIndex + 1} of {totalQuestions}</span>
          <div className="flex gap-1.5">
            {session.questions.map((_, i) => (
              <div
                key={i}
                className={`w-3 h-3 rounded-full transition-all ${
                  i === currentIndex
                    ? 'bg-blue-500 ring-4 ring-blue-500/20'
                    : i < currentIndex
                    ? 'bg-emerald-500'
                    : 'bg-slate-800'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Question Display Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-4 shadow-2xl">
          <div className="flex items-center justify-between">
            <span className="px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-bold rounded-full uppercase">
              {currentQuestion.technology} • {currentQuestion.type}
            </span>
            <span className="text-xs font-bold text-slate-400">{currentQuestion.difficulty}</span>
          </div>

          <h2 className="text-xl sm:text-2xl font-bold text-white leading-relaxed">
            {currentQuestion.question}
          </h2>

          {/* MCQ Options handling */}
          {currentQuestion.type === 'MCQ' && currentQuestion.options && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {currentQuestion.options.map((opt, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setAnswerText(opt)}
                  className={`p-4 rounded-2xl text-left border text-xs font-semibold transition-all ${
                    answerText === opt
                      ? 'bg-blue-600/20 border-blue-500 text-white shadow-lg'
                      : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          )}

          {/* Coding Challenge Editor */}
          {currentQuestion.type === 'Coding' && (
            <div className="pt-2">
              <CodingEditor
                initialCode={answerText || undefined}
                onCodeSubmit={(code) => setAnswerText(code)}
              />
            </div>
          )}
        </div>

        {/* Answer Input Section */}
        {currentQuestion.type !== 'Coding' && (
          <div className="space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-xl">
              <label className="text-xs font-extrabold uppercase tracking-wider text-slate-300 block">
                Your Answer (Text or Voice)
              </label>

              <textarea
                rows={4}
                value={answerText}
                onChange={(e) => setAnswerText(e.target.value)}
                placeholder="Type your explanation clearly, mentioning key concepts, edge cases, and reasoning..."
                className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-2xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 resize-none"
              />

              <VoiceRecorder onTranscriptChange={(val) => setAnswerText(val)} />

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleSubmitAnswer}
                  disabled={submitting || !answerText.trim()}
                  className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-indigo-600/30 flex items-center gap-2 disabled:opacity-50"
                >
                  {evaluating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Evaluating Answer with AI...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Submit Answer for Live AI Evaluation</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Live AI Feedback Display Card */}
        {currentFeedback && (
          <div className="bg-slate-900 border border-indigo-500/30 rounded-3xl p-6 space-y-3 shadow-2xl animate-in fade-in">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" /> Live AI Feedback Score
              </span>
              <div className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-extrabold text-sm rounded-lg">
                Score: {currentFeedback.score}/100
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed font-sans">{currentFeedback.reasoning}</p>

            {currentFeedback.strengths?.length > 0 && (
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 block mb-1">Strengths</span>
                <div className="flex flex-wrap gap-1.5">
                  {currentFeedback.strengths.map((s: string, i: number) => (
                    <span key={i} className="px-2.5 py-1 bg-emerald-500/10 text-emerald-300 text-[11px] rounded-lg border border-emerald-500/20">
                      ✓ {s}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Navigation Action Toolbar */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-800">
          <button
            type="button"
            onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
            disabled={currentIndex === 0}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-slate-400 rounded-xl text-xs font-semibold disabled:opacity-30"
          >
            Previous Question
          </button>

          {!isLastQuestion ? (
            <button
              type="button"
              onClick={handleNextQuestion}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-blue-600/30 flex items-center gap-1.5"
            >
              <span>Next Question</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinishInterview}
              className="px-8 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm rounded-xl shadow-lg shadow-emerald-600/30 flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Complete & View Final Report Card</span>
            </button>
          )}
        </div>
      </div>
    </PageTransition>
  );
}
