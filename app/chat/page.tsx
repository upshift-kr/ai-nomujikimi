"use client";

import Link from "next/link";
import { Suspense, useState, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import {
  Shield, ChevronRight, AlertCircle, BarChart2, Scale,
  Users, Send, BookOpen, FileText, Gavel,
  ChevronDown, ChevronUp, ExternalLink, CheckCircle2, Loader2,
} from "lucide-react";

/* ── 타입 ── */
interface LegalBurden { type: string; content: string; }
interface RefItem { label: string; summary: string; url?: string | null; }
interface ApiResponse {
  risk_level: "LOW" | "MEDIUM" | "HIGH";
  risk_summary: string;
  answer: string;
  problematic_cases: string[];
  win_probability_min: number;
  win_probability_max: number;
  win_probability_context: string;
  legal_burdens: LegalBurden[];
  next_steps: string[];
  references: {
    laws: RefItem[];
    cases: RefItem[];
    interpretations: RefItem[];
  };
}

const clarifyingQuestions = [
  {
    id: "employeeType",
    question: "해당 근로자가 기존 재직자인가요, 신규 입사자인가요?",
    options: ["기존 재직자", "신규 입사자"],
  },
  {
    id: "headcount",
    question: "회사 상시 근로자 수는 몇 명인가요?",
    options: ["5인 미만", "5~30인", "30~300인", "300인 이상"],
  },
];

const RISK_STYLES = {
  LOW: { badge: "text-emerald-700 bg-emerald-50 border-emerald-200", dot: "bg-emerald-500", label: "리스크 낮음", note: "현재 상황 자체는 위법이 아닙니다" },
  MEDIUM: { badge: "text-orange-700 bg-orange-50 border-orange-200", dot: "bg-orange-500", label: "리스크 중간", note: "조건에 따라 법적 문제로 이어질 수 있습니다" },
  HIGH: { badge: "text-red-700 bg-red-50 border-red-200", dot: "bg-red-500", label: "리스크 높음", note: "즉시 대응이 필요한 상황입니다" },
};

/* ── 추가 질문 메시지 ── */
interface FollowUpMessage {
  role: "user" | "assistant";
  content: string;
  isLoading?: boolean;
}

/* ── 내부 컴포넌트 ── */
function ChatContent() {
  const searchParams = useSearchParams();
  const question = searchParams.get("q") ?? "";

  const [step, setStep] = useState(1);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [refOpen, setRefOpen] = useState(false);
  const [aiData, setAiData] = useState<ApiResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [followUp, setFollowUp] = useState("");
  const [followUpMessages, setFollowUpMessages] = useState<FollowUpMessage[]>([]);
  const bottomRef = useRef<HTMLDivElement>(null);

  const handleAnswer = (questionId: string, answer: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: answer }));
    if (step < 3) setStep(step + 1);
  };

  const handleSkip = () => {
    if (step < 3) setStep(step + 1);
  };

  /* step이 3이 되면 API 호출 */
  useEffect(() => {
    if (step === 3 && !aiData && !isLoading) {
      fetchAnalysis();
    }
  }, [step]);

  const fetchAnalysis = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, answers }),
      });
      if (!res.ok) throw new Error("분석 요청 실패");
      const data = await res.json();
      setAiData(data);
    } catch {
      setError("분석 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleFollowUp = async () => {
    const q = followUp.trim();
    if (!q || isLoading) return;
    setFollowUp("");
    const userMsg: FollowUpMessage = { role: "user", content: q };
    const loadingMsg: FollowUpMessage = { role: "assistant", content: "", isLoading: true };
    setFollowUpMessages((prev) => [...prev, userMsg, loadingMsg]);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: `원래 질문: ${question}\n\n추가 질문: ${q}`,
          answers,
        }),
      });
      if (!res.ok) throw new Error("실패");
      const data: ApiResponse = await res.json();
      setFollowUpMessages((prev) => [
        ...prev.slice(0, -1),
        { role: "assistant", content: data.answer },
      ]);
    } catch {
      setFollowUpMessages((prev) => [
        ...prev.slice(0, -1),
        { role: "assistant", content: "오류가 발생했습니다. 다시 시도해 주세요." },
      ]);
    }
  };

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [aiData, isLoading, followUpMessages]);

  const riskStyle = aiData ? (RISK_STYLES[aiData.risk_level] ?? RISK_STYLES.MEDIUM) : null;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">

      {/* Navigation */}
      <nav className="border-b border-gray-200 bg-white sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <Shield className="w-4 h-4 text-white" />
              </div>
              <span className="font-semibold text-gray-900 text-lg">AI노무지킴이</span>
            </Link>
            <ChevronRight className="w-4 h-4 text-gray-300 mx-1" />
            <span className="text-sm text-gray-500">노무 분석</span>
          </div>
          <button className="text-sm text-gray-600 flex items-center gap-1.5 border border-gray-200 px-3 py-1.5 rounded-lg hover:border-blue-500 transition-colors">
            <Users className="w-3.5 h-3.5" />
            공인노무사 연결
          </button>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto w-full px-6 py-8 flex flex-col gap-5">

        {/* 사용자 질문 */}
        <div className="flex justify-end">
          <div className="max-w-xl bg-blue-600 text-white rounded-2xl rounded-tr-sm px-5 py-4 text-sm leading-relaxed">
            {question || "노무 이슈를 분석해 주세요."}
          </div>
        </div>

        {/* AI 도입 멘트 */}
        <div className="flex items-start gap-3">
          <div className="w-7 h-7 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
            <Shield className="w-3.5 h-3.5 text-white" />
          </div>
          <div className="bg-white border border-gray-200 rounded-2xl rounded-tl-sm px-5 py-4 text-sm text-gray-700 leading-relaxed max-w-xl">
            더 정확한 분석을 위해 두 가지만 확인할게요.
            <span className="text-gray-400"> (건너뛰기 시 일반 기준으로 분석합니다)</span>
          </div>
        </div>

        {/* Q1 */}
        {step >= 1 && (
          <div className="flex items-start gap-3">
            <div className="w-7 h-7 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
              <Shield className="w-3.5 h-3.5 text-white" />
            </div>
            <div className="bg-white border border-gray-200 rounded-2xl rounded-tl-sm px-5 py-4 max-w-xl w-full">
              <p className="text-sm text-gray-800 font-medium mb-3">
                {clarifyingQuestions[0].question}
              </p>
              {answers[clarifyingQuestions[0].id] ? (
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-blue-500" />
                  <span className="text-sm text-blue-600 font-medium">
                    {answers[clarifyingQuestions[0].id]}
                  </span>
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {clarifyingQuestions[0].options.map((opt) => (
                    <button
                      key={opt}
                      onClick={() => handleAnswer(clarifyingQuestions[0].id, opt)}
                      className="text-sm border border-gray-300 rounded-lg px-4 py-2 hover:border-blue-500 hover:bg-blue-50 hover:text-blue-700 transition-colors"
                    >
                      {opt}
                    </button>
                  ))}
                  <button
                    onClick={handleSkip}
                    className="text-sm text-gray-400 hover:text-gray-600 px-3 py-2 transition-colors"
                  >
                    건너뛰기
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {answers[clarifyingQuestions[0].id] && (
          <div className="flex justify-end">
            <div className="bg-blue-600 text-white rounded-2xl rounded-tr-sm px-4 py-2.5 text-sm">
              {answers[clarifyingQuestions[0].id]}
            </div>
          </div>
        )}

        {/* Q2 */}
        {step >= 2 && (
          <div className="flex items-start gap-3">
            <div className="w-7 h-7 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
              <Shield className="w-3.5 h-3.5 text-white" />
            </div>
            <div className="bg-white border border-gray-200 rounded-2xl rounded-tl-sm px-5 py-4 max-w-xl w-full">
              <p className="text-sm text-gray-800 font-medium mb-3">
                {clarifyingQuestions[1].question}
              </p>
              {answers[clarifyingQuestions[1].id] ? (
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-blue-500" />
                  <span className="text-sm text-blue-600 font-medium">
                    {answers[clarifyingQuestions[1].id]}
                  </span>
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {clarifyingQuestions[1].options.map((opt) => (
                    <button
                      key={opt}
                      onClick={() => handleAnswer(clarifyingQuestions[1].id, opt)}
                      className="text-sm border border-gray-300 rounded-lg px-4 py-2 hover:border-blue-500 hover:bg-blue-50 hover:text-blue-700 transition-colors"
                    >
                      {opt}
                    </button>
                  ))}
                  <button
                    onClick={handleSkip}
                    className="text-sm text-gray-400 hover:text-gray-600 px-3 py-2 transition-colors"
                  >
                    건너뛰기
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {answers[clarifyingQuestions[1].id] && (
          <div className="flex justify-end">
            <div className="bg-blue-600 text-white rounded-2xl rounded-tr-sm px-4 py-2.5 text-sm">
              {answers[clarifyingQuestions[1].id]}
            </div>
          </div>
        )}

        {/* ── 분석 중 (step 3) ── */}
        {step >= 3 && (
          <>
            {Object.keys(answers).length > 0 && (
              <div className="flex items-center gap-2 text-xs text-gray-400">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                <span>
                  {Object.values(answers).join(" · ")} 기준으로 분석했습니다
                </span>
              </div>
            )}

            {/* 로딩 */}
            {isLoading && (
              <div className="flex items-start gap-3">
                <div className="w-7 h-7 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Shield className="w-3.5 h-3.5 text-white" />
                </div>
                <div className="bg-white border border-gray-200 rounded-2xl rounded-tl-sm px-5 py-4 flex items-center gap-3">
                  <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />
                  <span className="text-sm text-gray-500">근로기준법·판례를 분석하는 중입니다...</span>
                </div>
              </div>
            )}

            {/* 오류 */}
            {error && (
              <div className="flex items-start gap-3">
                <div className="w-7 h-7 bg-red-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <AlertCircle className="w-3.5 h-3.5 text-white" />
                </div>
                <div className="bg-white border border-red-200 rounded-2xl rounded-tl-sm px-5 py-4 flex items-center justify-between gap-4 max-w-xl">
                  <span className="text-sm text-red-600">{error}</span>
                  <button
                    onClick={fetchAnalysis}
                    className="text-xs text-blue-600 hover:underline whitespace-nowrap"
                  >
                    다시 시도
                  </button>
                </div>
              </div>
            )}

            {/* 분석 결과 */}
            {aiData && riskStyle && (
              <>
                {/* 리스크 레벨 */}
                <div className="flex items-center gap-2">
                  <span className={`inline-flex items-center gap-1.5 text-xs font-semibold border rounded-full px-3 py-1 ${riskStyle.badge}`}>
                    <span className={`w-1.5 h-1.5 rounded-full inline-block ${riskStyle.dot}`} />
                    {riskStyle.label}
                  </span>
                  <span className="text-xs text-gray-400">{riskStyle.note}</span>
                </div>

                {/* AI 답변 */}
                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Shield className="w-3.5 h-3.5 text-white" />
                  </div>
                  <div className="bg-white border border-gray-200 rounded-2xl rounded-tl-sm px-6 py-5 flex-1">
                    {aiData.answer.split("\n\n").map((para, i) => (
                      <p key={i} className="text-sm text-gray-700 leading-relaxed mb-3 last:mb-0">
                        {para}
                      </p>
                    ))}
                  </div>
                </div>

                {/* 근거 자료 */}
                <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                  <button
                    onClick={() => setRefOpen(!refOpen)}
                    className="w-full flex items-center justify-between px-5 py-3.5 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-gray-500" />
                      <span className="text-sm font-semibold text-gray-700">답변 근거 자료</span>
                      <span className="text-xs text-gray-400">
                        법령 {aiData.references.laws.length}건 · 판례 {aiData.references.cases.length}건 · 행정해석 {aiData.references.interpretations.length}건
                      </span>
                    </div>
                    {refOpen ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
                  </button>

                  {refOpen && (
                    <div className="border-t border-gray-100 px-5 py-4 flex flex-col gap-5">
                      {aiData.references.laws.length > 0 && (
                        <div>
                          <div className="flex items-center gap-1.5 mb-2.5">
                            <FileText className="w-3.5 h-3.5 text-blue-500" />
                            <span className="text-xs font-bold text-blue-600 uppercase tracking-wide">관련 법령</span>
                          </div>
                          <div className="flex flex-col gap-2">
                            {aiData.references.laws.map((law) => (
                              law.url ? (
                                <a key={law.label} href={law.url} target="_blank" rel="noopener noreferrer"
                                  className="flex items-start justify-between gap-3 p-3 rounded-lg border border-gray-100 hover:border-blue-200 hover:bg-blue-50 transition-colors group">
                                  <div>
                                    <p className="text-xs font-semibold text-gray-800 group-hover:text-blue-700 mb-0.5">{law.label}</p>
                                    <p className="text-xs text-gray-500">{law.summary}</p>
                                  </div>
                                  <ExternalLink className="w-3.5 h-3.5 text-gray-300 group-hover:text-blue-400 flex-shrink-0 mt-0.5" />
                                </a>
                              ) : (
                                <div key={law.label} className="p-3 rounded-lg border border-gray-100">
                                  <p className="text-xs font-semibold text-gray-800 mb-0.5">{law.label}</p>
                                  <p className="text-xs text-gray-500">{law.summary}</p>
                                </div>
                              )
                            ))}
                          </div>
                        </div>
                      )}

                      {aiData.references.cases.length > 0 && (
                        <div>
                          <div className="flex items-center gap-1.5 mb-2.5">
                            <Gavel className="w-3.5 h-3.5 text-orange-500" />
                            <span className="text-xs font-bold text-orange-600 uppercase tracking-wide">관련 판례</span>
                          </div>
                          <div className="flex flex-col gap-2">
                            {aiData.references.cases.map((c) => (
                              c.url ? (
                                <a key={c.label} href={c.url} target="_blank" rel="noopener noreferrer"
                                  className="flex items-start justify-between gap-3 p-3 rounded-lg border border-gray-100 hover:border-orange-200 hover:bg-orange-50 transition-colors group">
                                  <div>
                                    <p className="text-xs font-semibold text-gray-800 group-hover:text-orange-700 mb-0.5">{c.label}</p>
                                    <p className="text-xs text-gray-500">{c.summary}</p>
                                  </div>
                                  <ExternalLink className="w-3.5 h-3.5 text-gray-300 group-hover:text-orange-400 flex-shrink-0 mt-0.5" />
                                </a>
                              ) : (
                                <div key={c.label} className="p-3 rounded-lg border border-gray-100">
                                  <p className="text-xs font-semibold text-gray-800 mb-0.5">{c.label}</p>
                                  <p className="text-xs text-gray-500">{c.summary}</p>
                                </div>
                              )
                            ))}
                          </div>
                        </div>
                      )}

                      {aiData.references.interpretations.length > 0 && (
                        <div>
                          <div className="flex items-center gap-1.5 mb-2.5">
                            <BookOpen className="w-3.5 h-3.5 text-gray-500" />
                            <span className="text-xs font-bold text-gray-600 uppercase tracking-wide">행정해석</span>
                          </div>
                          {aiData.references.interpretations.map((interp) => (
                            <div key={interp.label} className="p-3 rounded-lg border border-gray-100 bg-gray-50">
                              <p className="text-xs font-semibold text-gray-700 mb-0.5">{interp.label}</p>
                              <p className="text-xs text-gray-500">{interp.summary}</p>
                            </div>
                          ))}
                        </div>
                      )}

                      <p className="text-xs text-gray-400 border-t border-gray-100 pt-3">
                        * 판례·해석례는 AI가 제공하는 참고 정보입니다. 원문을 직접 확인하세요.
                      </p>
                    </div>
                  )}
                </div>

                {/* 리스크 3단 카드 */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* 이런 경우 문제됩니다 */}
                  <div className="bg-white border border-gray-200 rounded-xl p-5">
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-7 h-7 bg-blue-50 rounded-lg flex items-center justify-center">
                        <AlertCircle className="w-4 h-4 text-blue-600" />
                      </div>
                      <span className="text-sm font-semibold text-gray-900">이런 경우 문제됩니다</span>
                    </div>
                    <ul className="flex flex-col gap-2.5">
                      {aiData.problematic_cases.map((c, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs text-gray-600 leading-relaxed">
                          <span className="mt-0.5 w-1.5 h-1.5 rounded-full bg-blue-400 flex-shrink-0" />
                          {c}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* 승리 가능성 */}
                  <div className="bg-white border border-gray-200 rounded-xl p-5">
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-7 h-7 bg-orange-50 rounded-lg flex items-center justify-center">
                        <BarChart2 className="w-4 h-4 text-orange-500" />
                      </div>
                      <span className="text-sm font-semibold text-gray-900">근로자 승리 가능성</span>
                    </div>
                    <div className="mb-3">
                      <div className="flex items-end gap-1 mb-1">
                        <span className="text-2xl font-bold text-orange-500">{aiData.win_probability_min}</span>
                        <span className="text-sm text-orange-400 mb-0.5">~ {aiData.win_probability_max}%</span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-1.5">
                        <div
                          className="bg-orange-400 h-1.5 rounded-full"
                          style={{ width: `${Math.round((aiData.win_probability_min + aiData.win_probability_max) / 2)}%` }}
                        />
                      </div>
                    </div>
                    <p className="text-xs text-gray-500 leading-relaxed">{aiData.win_probability_context}</p>
                    <p className="text-xs text-gray-400 mt-2 pt-2 border-t border-gray-100">
                      * 통계적 참고 정보이며 개별 사건 결과를 보장하지 않습니다
                    </p>
                  </div>

                  {/* 법적 부담 */}
                  <div className="bg-white border border-gray-200 rounded-xl p-5">
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-7 h-7 bg-red-50 rounded-lg flex items-center justify-center">
                        <Scale className="w-4 h-4 text-red-500" />
                      </div>
                      <span className="text-sm font-semibold text-gray-900">법적 부담 수준</span>
                    </div>
                    <div className="flex flex-col gap-2">
                      {aiData.legal_burdens.map(({ type, content }) => {
                        const color =
                          type === "형사" ? "text-red-600 bg-red-50" :
                          type === "민사" ? "text-orange-600 bg-orange-50" :
                          "text-yellow-600 bg-yellow-50";
                        return (
                          <div key={type} className="flex items-start gap-2">
                            <span className={`text-xs font-bold px-1.5 py-0.5 rounded flex-shrink-0 ${color}`}>{type}</span>
                            <p className="text-xs text-gray-600 leading-relaxed">{content}</p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* 실무 가이드 */}
                <div className="bg-blue-50 border border-blue-100 rounded-xl px-5 py-4">
                  <p className="text-xs font-semibold text-blue-700 mb-3">실무 가이드 (사용자 전용)</p>
                  <ol className="flex flex-col gap-2">
                    {aiData.next_steps.map((s, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-xs text-blue-800 leading-relaxed">
                        <span className="w-4 h-4 rounded-full bg-blue-200 text-blue-700 font-bold flex items-center justify-center flex-shrink-0 text-[10px] mt-0.5">
                          {i + 1}
                        </span>
                        {s}
                      </li>
                    ))}
                  </ol>
                </div>

                {/* 노무사 연결 */}
                <div className="bg-white border border-gray-200 rounded-xl px-5 py-4 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-gray-900 mb-0.5">더 구체적인 판단이 필요하신가요?</p>
                    <p className="text-xs text-gray-400">파트너 노무사에게 이 상담 내용을 전달하고 직접 연결합니다</p>
                  </div>
                  <button className="flex-shrink-0 bg-blue-600 text-white text-sm px-4 py-2.5 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2">
                    <Users className="w-4 h-4" />
                    노무사 연결
                  </button>
                </div>

                {/* 추가 질문 메시지 */}
                {followUpMessages.map((msg, i) => (
                  <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "items-start gap-3"}`}>
                    {msg.role === "assistant" && (
                      <div className="w-7 h-7 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Shield className="w-3.5 h-3.5 text-white" />
                      </div>
                    )}
                    <div className={
                      msg.role === "user"
                        ? "max-w-xl bg-blue-600 text-white rounded-2xl rounded-tr-sm px-5 py-4 text-sm leading-relaxed"
                        : "bg-white border border-gray-200 rounded-2xl rounded-tl-sm px-5 py-4 text-sm text-gray-700 leading-relaxed flex-1"
                    }>
                      {msg.isLoading ? (
                        <div className="flex items-center gap-2">
                          <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />
                          <span className="text-gray-400">분석 중...</span>
                        </div>
                      ) : (
                        msg.content.split("\n\n").map((para, j) => (
                          <p key={j} className="mb-2 last:mb-0">{para}</p>
                        ))
                      )}
                    </div>
                  </div>
                ))}
              </>
            )}
          </>
        )}

        <div ref={bottomRef} />

        {/* 추가 질문 입력창 */}
        <div className="flex gap-3 pb-4">
          <input
            type="text"
            value={followUp}
            onChange={(e) => setFollowUp(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleFollowUp()}
            placeholder={step < 3 ? "위 질문에 답변하시거나 건너뛰면 분석이 시작됩니다" : "추가로 궁금한 점을 입력하세요"}
            disabled={step < 3 || isLoading || !aiData}
            className="flex-1 border border-gray-300 rounded-lg px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white disabled:bg-gray-50 disabled:text-gray-400"
          />
          <button
            onClick={handleFollowUp}
            disabled={step < 3 || isLoading || !aiData || !followUp.trim()}
            className="bg-blue-600 text-white px-4 py-3 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="border-t border-gray-200 bg-white py-3 px-6 mt-auto">
        <p className="text-xs text-gray-400 text-center">
          본 서비스는 정보 제공 목적이며 법적 효력이 없습니다. 중요한 사항은 공인노무사에게 문의하세요.
        </p>
      </div>
    </div>
  );
}

/* ── 메인 export: Suspense 래핑 ── */
export default function ChatPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="w-6 h-6 text-blue-500 animate-spin" />
      </div>
    }>
      <ChatContent />
    </Suspense>
  );
}
