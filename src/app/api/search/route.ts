import { NextRequest, NextResponse } from "next/server";

const SERPER_API_KEY = "6c52ff12d39cf2483bf124ff2afb27bb286e8bc5";
const SERPER_ENDPOINT = "https://google.serper.dev/images";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { query, num = 20, safeSearch = true, hl = "en" } = body;

    const gl = hl === "ar" ? "sa" : "us";

    const response = await fetch(SERPER_ENDPOINT, {
      method: "POST",
      headers: {
        "X-API-Key": SERPER_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        q: query,
        gl,
        hl,
        num,
        tbs: "itp:photo,isz:l",
        ...(safeSearch ? { safe: "active" } : {}),
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      return NextResponse.json(
        { error: `Serper API error: ${response.status} - ${errorText}` },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json(
      { error: `Search failed: ${error instanceof Error ? error.message : "Unknown error"}` },
      { status: 500 }
    );
  }
}
