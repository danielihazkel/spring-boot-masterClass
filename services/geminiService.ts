import { GoogleGenAI } from "@google/genai";

let aiClient: GoogleGenAI | null = null;

const getClient = () => {
  if (!aiClient) {
    aiClient = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }
  return aiClient;
};

export const chatWithTutor = async (
  history: { role: 'user' | 'model'; text: string }[],
  currentContext?: string
): Promise<string> => {
  try {
    const client = getClient();
    const systemInstruction = `
      You are an expert Senior Java Spring Boot Engineer acting as a tutor.
      Your goal is to help students learn modern Spring Boot best practices (Spring Boot 3+, Java 17+).
      
      Key Guidelines:
      1. Be concise but helpful.
      2. Use code snippets where relevant.
      3. Focus on "why" not just "how".
      4. Suggest best practices (e.g., Constructor Injection over @Autowired, Records for DTOs).
      5. If the user asks about the current lesson context provided below, explain it simply.

      Current Lesson Context: ${currentContext || 'General Spring Boot Questions'}
    `;

    const model = 'gemini-3-flash-preview';
    
    // Transform history for the API
    // Note: The new SDK uses 'contents' with 'role' and 'parts'.
    const contents = history.map(msg => ({
      role: msg.role,
      parts: [{ text: msg.text }]
    }));

    const response = await client.models.generateContent({
      model,
      config: {
        systemInstruction,
      },
      contents: contents
    });

    return response.text || "I couldn't generate a response. Please try again.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Error connecting to the AI Tutor. Please check your API key.";
  }
};

export const generateCodeExample = async (topic: string): Promise<string> => {
  try {
    const client = getClient();
    const prompt = `Generate a concise, modern Spring Boot code example demonstrating: ${topic}. Include comments explaining key annotations.`;
    
    const response = await client.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt
    });

    return response.text || "// No code generated";
  } catch (error) {
    return "// Error generating code";
  }
};
