
import { GoogleGenAI, Type } from "@google/genai";
import { FlashReportResult } from "./types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const apiService = {
  async fetchSynthesis(input: string, depth: string): Promise<FlashReportResult> {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: `You are a World-Class Senior Research Analyst. Perform high-fidelity research synthesis. 
      Input: ${input}
      Depth: ${depth}

      MISSION:
      1. Detect Intent (e.g., PRODUCT_FEEDBACK, CHURN_RISK, MARKET_DYNAMICS).
      2. Group findings by THEMES.
      3. For each insight, provide raw evidence from the input but structure it with mock 'respondent_id' (e.g., RESP_001) and 'timestamp' for an analytical dashboard look.
      
      Return a strict JSON response matching the required schema.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            report_id: { type: Type.STRING },
            title: { type: Type.STRING },
            intent_label: { type: Type.STRING },
            summary: { type: Type.STRING },
            depth: { type: Type.STRING },
            sentiment_metrics: {
              type: Type.OBJECT,
              properties: {
                score: { type: Type.INTEGER },
                label: { type: Type.STRING }
              },
              required: ["score", "label"]
            },
            insights: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  theme: { type: Type.STRING },
                  point: { type: Type.STRING },
                  source_ids: { type: Type.ARRAY, items: { type: Type.STRING } },
                  context_entries: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        respondent_id: { type: Type.STRING },
                        timestamp: { type: Type.STRING },
                        text: { type: Type.STRING },
                        sentiment_score: { type: Type.NUMBER }
                      },
                      required: ["respondent_id", "timestamp", "text", "sentiment_score"]
                    }
                  }
                },
                required: ["id", "theme", "point", "source_ids", "context_entries"]
              }
            },
            key_themes: { type: Type.ARRAY, items: { type: Type.STRING } },
            immediate_action: { type: Type.STRING },
            roadmap: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  task: { type: Type.STRING },
                  completed: { type: Type.BOOLEAN }
                },
                required: ["task", "completed"]
              }
            }
          },
          required: ["report_id", "title", "intent_label", "summary", "depth", "sentiment_metrics", "insights", "key_themes", "immediate_action", "roadmap"]
        }
      }
    });

    if (!response.text) throw new Error("Backend Synthesis Fault");
    return JSON.parse(response.text);
  }
};
