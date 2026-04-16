import { NextResponse } from "next/server";

export async function GET() {
  try {
    const scriptUrl = process.env.NEXT_PUBLIC_APPS_SCRIPT_URL;

    if (!scriptUrl) {
      return NextResponse.json({ error: "Apps Script URL is missing" }, { status: 500 });
    }

    const response = await fetch(scriptUrl, {
      method: "GET",
      cache: 'no-store' // Ensure we get fresh data
    });

    const text = await response.text();
    
    try {
      const data = JSON.parse(text);
      return NextResponse.json(data);
    } catch (e) {
      console.error("GAS List Parse Error:", text);
      return NextResponse.json({ error: "Invalid JSON from GAS" }, { status: 500 });
    }
  } catch (error: any) {
    console.error("List Fetch Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
