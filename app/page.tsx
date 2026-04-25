"use client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import {
  Shield,
  DollarSign,
  XCircle,
  Clock,
  AlertTriangle,
  FileText,
  Clipboard,
  RefreshCw,
  Baby,
  Search,
  BarChart2,
  Scale,
} from "lucide-react";

const categories = [
  { icon: DollarSign, title: "임금·수당", desc: "고정OT, 퇴직금, 최저임금", q: "임금·수당 관련 노무 이슈가 있습니다. 어떤 리스크가 있는지 확인하고 싶습니다." },
  { icon: XCircle, title: "해고·징계", desc: "해고 요건, 징계 절차", q: "직원 해고 또는 징계와 관련된 노무 이슈가 있습니다. 리스크를 확인하고 싶습니다." },
  { icon: Clock, title: "근로시간·휴가", desc: "연장근로, 연차, 휴게시간", q: "근로시간 및 휴가와 관련된 노무 이슈가 있습니다. 어떤 리스크가 있는지 확인하고 싶습니다." },
  { icon: AlertTriangle, title: "직장 내 괴롭힘", desc: "신고 처리, 조사 의무", q: "직장 내 괴롭힘 신고가 접수되었습니다. 사업주로서 어떻게 대응해야 하나요?" },
  { icon: FileText, title: "근로계약서", desc: "필수 기재사항 체크", q: "근로계약서 작성 시 필수 기재사항과 주의사항을 확인하고 싶습니다." },
  { icon: Clipboard, title: "취업규칙", desc: "작성 의무, 변경 요건", q: "취업규칙 작성 의무와 변경 요건에 대해 확인하고 싶습니다." },
  { icon: RefreshCw, title: "계약직·파견·도급", desc: "기간제, 불법파견", q: "계약직, 파견, 도급 활용과 관련된 법적 리스크를 확인하고 싶습니다." },
  { icon: Baby, title: "육아휴직·출산", desc: "부여 의무, 지원금", q: "육아휴직 및 출산 관련 사업주 의무와 지원금에 대해 확인하고 싶습니다." },
];

const features = [
  {
    num: "01",
    title: "케이스 묘사",
    desc: "내 상황이 실제 문제로 이어지는 경우를 구체적으로 확인합니다.",
    icon: Search,
  },
  {
    num: "02",
    title: "승리 가능성",
    desc: "유사 판례 기반 근로자 인용 확률 범위를 참고 정보로 제공합니다.",
    icon: BarChart2,
  },
  {
    num: "03",
    title: "법적 부담 수준",
    desc: "민사·형사·행정 처벌 수준을 구분하여 한눈에 확인합니다.",
    icon: Scale,
  },
];

export default function Home() {
  const router = useRouter();
  const [input, setInput] = useState("");

  const handleStart = (q?: string) => {
    const question = q ?? input.trim();
    if (!question) return;
    router.push(`/chat?q=${encodeURIComponent(question)}`);
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Navigation */}
      <nav className="border-b border-gray-200 bg-white sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold text-gray-900 text-lg">AI노무지킴이</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-xs text-gray-500 border border-gray-300 rounded-full px-3 py-1">
              무료 베타
            </span>
            <button className="text-sm text-gray-600 hover:text-gray-900">
              로그인
            </button>
            <button
              onClick={() => handleStart()}
              className="text-sm bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              상담 시작
            </button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="bg-white pt-20 pb-16 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <span className="inline-block text-xs text-gray-500 border border-gray-200 rounded-full px-4 py-1.5 mb-6">
            중소기업 사용자 전용
          </span>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 leading-tight mb-4">
            노무 이슈의 리스크 수준,{" "}
            <span className="text-blue-600">이제 직접 확인하세요</span>
          </h1>
          <p className="text-gray-500 text-lg leading-relaxed mb-10 max-w-xl mx-auto">
            근로기준법과 판례 기반으로 상황을 분석하고, 리스크 가능성과 법적
            부담 수준을 쉽게 확인합니다. 노무사를 대체하지 않고, 올바른 판단을
            돕습니다.
          </p>
          <div className="flex gap-3 max-w-2xl mx-auto">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleStart()}
              placeholder="어떤 노무 이슈가 발생했나요? 상황을 자유롭게 입력하세요"
              className="flex-1 border border-gray-300 rounded-lg px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <button
              onClick={() => handleStart()}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors whitespace-nowrap"
            >
              분석 시작 →
            </button>
          </div>
          <p className="text-xs text-gray-400 mt-3">
            개인정보(이름, 주민번호 등)는 입력하지 마세요
          </p>
        </div>
      </section>

      {/* Categories */}
      <section className="bg-gray-50 py-16 px-6">
        <div className="max-w-6xl mx-auto">
          <p className="text-sm text-gray-500 font-medium text-center mb-8">
            빠른 이슈 선택
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {categories.map(({ icon: Icon, title, desc, q }) => (
              <button
                key={title}
                onClick={() => handleStart(q)}
                className="bg-white border border-gray-200 rounded-xl p-5 text-left hover:border-blue-500 hover:shadow-sm transition-all group"
              >
                <Icon className="w-5 h-5 text-blue-600 mb-3" />
                <p className="font-semibold text-gray-900 text-sm mb-1 group-hover:text-blue-600 transition-colors">
                  {title}
                </p>
                <p className="text-xs text-gray-400">{desc}</p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="bg-white py-16 px-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-12">
            이런 정보를 확인할 수 있습니다
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {features.map(({ num, title, desc, icon: Icon }) => (
              <div key={num} className="border border-gray-200 rounded-xl p-6">
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded">
                    {num}
                  </span>
                  <Icon className="w-4 h-4 text-gray-400" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-gray-200 bg-gray-50 py-4 px-6">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <p className="text-xs text-gray-400">
            본 서비스는 정보 제공 목적이며 법적 효력이 없습니다. 중요한 사항은
            공인노무사에게 문의하세요.
          </p>
          <Link
            href="#"
            className="text-xs text-blue-600 hover:underline whitespace-nowrap ml-4"
          >
            공인노무사 연결 →
          </Link>
        </div>
      </footer>
    </div>
  );
}
