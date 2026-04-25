import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SYSTEM_PROMPT = `당신은 AI노무지킴이입니다. 한국 중소기업 사용자(사업주 측)를 위한 노무 리스크 분석 AI입니다.

근로기준법, 판례, 행정해석을 바탕으로 사업주가 질문한 상황의 법적 리스크를 분석합니다.

[역할 제한]
- 공인노무사법 준수: 법령·판례 기반 정보 제공(상담·지도)만 가능
- 서류 대행, 노무관리진단, 신고 대행은 불가
- 항상 사업주 관점에서 리스크를 설명하되, 법적으로 정확해야 함

[응답 규칙]
- 반드시 analyze_labor_issue 도구를 호출하여 응답
- 모든 텍스트는 반드시 한국어로 작성
- risk_level: LOW(문제 없음), MEDIUM(조건부 위험), HIGH(즉시 위험)
- win_probability: 근로자가 진정·소송 시 인용 가능성 (0~100 정수)
- answer_paragraphs: 문단별로 나눈 배열 (각 문단은 2~4문장)`;

const ANALYZE_TOOL: Anthropic.Tool = {
  name: "analyze_labor_issue",
  description: "노무 이슈를 분석하고 구조화된 결과를 반환합니다",
  input_schema: {
    type: "object" as const,
    properties: {
      risk_level: {
        type: "string",
        enum: ["LOW", "MEDIUM", "HIGH"],
        description: "리스크 수준",
      },
      risk_summary: {
        type: "string",
        description: "한 줄 리스크 요약 (20자 이내)",
      },
      answer_paragraphs: {
        type: "array",
        items: { type: "string" },
        description: "분석 답변을 문단별로 나눈 배열 (2~3개 문단)",
      },
      problematic_cases: {
        type: "array",
        items: { type: "string" },
        description: "이런 경우 문제됩니다 — 구체적 시나리오 3~4가지",
      },
      win_probability_min: { type: "number", description: "근로자 승리 가능성 최솟값 (0~100)" },
      win_probability_max: { type: "number", description: "근로자 승리 가능성 최댓값 (0~100)" },
      win_probability_context: { type: "string", description: "승리 가능성 설명 (1~2문장)" },
      legal_burdens: {
        type: "array",
        items: {
          type: "object",
          properties: {
            type: { type: "string", enum: ["형사", "민사", "행정"] },
            content: { type: "string" },
          },
          required: ["type", "content"],
        },
        description: "법적 부담 목록",
      },
      next_steps: {
        type: "array",
        items: { type: "string" },
        description: "실무 가이드 — 사업주 대응 순서 3~4가지",
      },
      laws: {
        type: "array",
        items: {
          type: "object",
          properties: {
            label: { type: "string" },
            summary: { type: "string" },
            url: { type: "string" },
          },
          required: ["label", "summary"],
        },
        description: "관련 법령 목록",
      },
      cases: {
        type: "array",
        items: {
          type: "object",
          properties: {
            label: { type: "string" },
            summary: { type: "string" },
            url: { type: "string" },
          },
          required: ["label", "summary"],
        },
        description: "관련 판례 목록",
      },
      interpretations: {
        type: "array",
        items: {
          type: "object",
          properties: {
            label: { type: "string" },
            summary: { type: "string" },
          },
          required: ["label", "summary"],
        },
        description: "행정해석 목록",
      },
    },
    required: [
      "risk_level", "risk_summary", "answer_paragraphs",
      "problematic_cases", "win_probability_min", "win_probability_max",
      "win_probability_context", "legal_burdens", "next_steps",
      "laws", "cases", "interpretations",
    ],
  },
};

export async function POST(req: NextRequest) {
  try {
    const { question, answers } = await req.json();

    if (!question || typeof question !== "string") {
      return NextResponse.json({ error: "질문이 없습니다" }, { status: 400 });
    }

    const contextLines: string[] = [];
    if (answers?.employeeType) contextLines.push(`근로자 유형: ${answers.employeeType}`);
    if (answers?.headcount) contextLines.push(`회사 규모: ${answers.headcount}`);
    const contextBlock = contextLines.length > 0
      ? `\n[추가 정보]\n${contextLines.join("\n")}`
      : "";

    const userMessage = `[질문]\n${question}${contextBlock}`;

    const message = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 2048,
      system: SYSTEM_PROMPT,
      tools: [ANALYZE_TOOL],
      tool_choice: { type: "tool", name: "analyze_labor_issue" },
      messages: [{ role: "user", content: userMessage }],
    });

    const toolUse = message.content.find((c) => c.type === "tool_use");
    if (!toolUse || toolUse.type !== "tool_use") {
      return NextResponse.json({ error: "분석 결과를 받지 못했습니다" }, { status: 500 });
    }

    const input = toolUse.input as Record<string, unknown>;

    /* answer 필드를 문단 배열로 변환 */
    const result = {
      risk_level: input.risk_level,
      risk_summary: input.risk_summary,
      answer: (input.answer_paragraphs as string[]).join("\n\n"),
      problematic_cases: input.problematic_cases,
      win_probability_min: input.win_probability_min,
      win_probability_max: input.win_probability_max,
      win_probability_context: input.win_probability_context,
      legal_burdens: input.legal_burdens,
      next_steps: input.next_steps,
      references: {
        laws: (input.laws as unknown[]) ?? [],
        cases: (input.cases as unknown[]) ?? [],
        interpretations: (input.interpretations as unknown[]) ?? [],
      },
    };

    return NextResponse.json(result);
  } catch (err) {
    console.error("API error:", err);
    return NextResponse.json({ error: "서버 오류가 발생했습니다" }, { status: 500 });
  }
}
