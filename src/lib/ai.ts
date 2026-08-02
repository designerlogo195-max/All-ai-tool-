import { auth } from "./firebase";

interface GenerateAIOptions {
  prompt: string;
  systemInstruction?: string;
  temperature?: number;
  responseMimeType?: string;
  userId?: string;
}

export async function generateAIText(options: GenerateAIOptions): Promise<string> {
  const currentUid = options.userId || auth.currentUser?.uid;

  const response = await fetch("/api/ai/generate", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(currentUid ? { "X-User-Id": currentUid } : {}),
    },
    body: JSON.stringify({
      ...options,
      userId: currentUid,
    }),
  });

  if (!response.ok) {
    let errorMsg = "AI generation request failed.";
    let code = "";
    try {
      const data = await response.json();
      if (data.code) code = data.code;
      if (data.error) errorMsg = data.error;

      if (code === "FREE_LIMIT_REACHED" || data.error === "FREE_LIMIT_REACHED") {
        const err = new Error("FREE_LIMIT_REACHED: You have used your 2 free AI generations. Upgrade to Premium for unlimited access.");
        (err as any).code = "FREE_LIMIT_REACHED";
        throw err;
      }
    } catch (e: any) {
      if (e.code === "FREE_LIMIT_REACHED") throw e;
    }
    throw new Error(errorMsg);
  }

  const data = await response.json();
  return data.text || "";
}

export async function generateAIJson<T>(options: Omit<GenerateAIOptions, "responseMimeType">): Promise<T> {
  const text = await generateAIText({
    ...options,
    responseMimeType: "application/json",
  });

  try {
    const cleanJson = text.replace(/```json/gi, "").replace(/```/gi, "").trim();
    return JSON.parse(cleanJson) as T;
  } catch (err) {
    console.error("Failed to parse JSON response from AI:", text);
    throw new Error("The AI returned invalid format. Please try again.");
  }
}
