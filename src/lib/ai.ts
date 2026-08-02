interface GenerateAIOptions {
  prompt: string;
  systemInstruction?: string;
  temperature?: number;
  responseMimeType?: string;
}

export async function generateAIText(options: GenerateAIOptions): Promise<string> {
  const response = await fetch("/api/ai/generate", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(options),
  });

  if (!response.ok) {
    let errorMsg = "AI generation request failed.";
    try {
      const data = await response.json();
      if (data.error) errorMsg = data.error;
    } catch {
      // ignore JSON parse error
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

