import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GENERATIVE_AI_API_KEY || "");

export async function GET() {
  return new Response(JSON.stringify({ status: "ok", message: "Analyze API is ready" }), {
    headers: { "Content-Type": "application/json" },
  });
}

export async function POST(req: Request) {
  try {
    const { diary } = await req.json();

    // Use the specific model name confirmed from the authorized list
    const modelName = "gemini-3.1-flash-lite-preview";
    const model = genAI.getGenerativeModel({ model: modelName });

    const prompt = `Analyze the following diary entry for sentiment and provide a deep, empathetic analysis in Korean. 
    Select the best sentiment category from: happy, sad, angry, surprised, neutral.
    Also, generate a short, creative title for this diary entry in Korean.
    
    Return ONLY a JSON object in the following format:
    {
      "title": "일기 제목",
      "sentiment": "happy",
      "analysis": "분석 내용..."
    }

    Diary Entry:
    ${diary}`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    // Clean and parse
    const jsonStr = text.replace(/```json|```/g, "").trim();
    const jsonResponse = JSON.parse(jsonStr);
    
    return new Response(JSON.stringify(jsonResponse), {
      headers: { "Content-Type": "application/json" },
    });

  } catch (error: any) {
    console.error('AI Analysis Error (Exact Model):', error);
    return new Response(JSON.stringify({ 
      error: error.message || 'Analysis failed' 
    }), { 
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}
