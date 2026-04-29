"use client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import { Shield, Search, BarChart2, Scale } from "lucide-react";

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

  const handleStart = () => {
    const question = input.trim();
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
          </div>
        </div>
      </nav>

      {/* Hero — 검색창 중심 */}
      <section className="flex-1 flex flex-col items-center justify-center px-6 py-20 bg-white">
        <div className="w-full max-w-2xl flex flex-col items-center text-center">

          {/* 로고 마크 */}
          <div className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center mb-6 shadow-sm">
            <Shield className="w-7 h-7 text-white" />
          </div>

          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 leading-tight mb-3">
            AI노무지킴이
          </h1>
          <p className="text-gray-400 text-base mb-10">
            노무 이슈를 입력하면 리스크와 법적 부담 수준을 바로 확인합니다
          </p>

          {/* 검색창 */}
          <div className="relative w-full">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleStart()}
              placeholder="어떤 노무 이슈가 발생했나요? 상황을 자유롭게 입력하세요"
              className="w-full border border-gray-300 rounded-2xl px-6 py-4 pr-14 text-sm text-gray-900 placeholder-gray-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <button
              onClick={handleStart}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-blue-600 hover:bg-blue-700 rounded-xl flex items-center justify-center transition-colors"
            >
              <Search className="w-4 h-4 text-white" />
            </button>
          </div>

          <p className="text-xs text-gray-400 mt-3">
            개인정보(이름, 주민번호 등)는 입력하지 마세요 · 중소기업 사용자 전용
          </p>
        </div>
      </section>

      {/* Features */}
      <section className="bg-gray-50 border-t border-gray-100 py-16 px-6">
        <div className="max-w-4xl mx-auto">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest text-center mb-10">
            이런 정보를 확인할 수 있습니다
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {features.map(({ num, title, desc, icon: Icon }) => (
              <div key={num} className="bg-white border border-gray-200 rounded-xl p-6">
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded">
                    {num}
                  </span>
                  <Icon className="w-4 h-4 text-gray-300" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white py-4 px-6">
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
