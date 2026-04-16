import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const scriptUrl = process.env.NEXT_PUBLIC_APPS_SCRIPT_URL;

    if (!scriptUrl) {
      return NextResponse.json({ error: "Apps Script URL is missing in environment variables" }, { status: 500 });
    }

    // Server-to-server fetch bypasses CORS
    const response = await fetch(scriptUrl, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain;charset=utf-8",
      },
      body: JSON.stringify(body),
      redirect: "follow",
    });

    const text = await response.text();
    
    try {
      const result = JSON.parse(text);
      return NextResponse.json(result);
    } catch (e) {
      console.error("GAS returned non-JSON response:", text);
      return NextResponse.json({ 
        result: "error", 
        error: "구글 스크립트에서 유효하지 않은 응답을 받았습니다. 스크립트 배포 설정을 확인해주세요." 
      }, { status: 500 });
    }
  } catch (error: any) {
    console.error("Proxy Save Error:", error);
    return NextResponse.json({ result: "error", error: error.message }, { status: 500 });
  }
}
