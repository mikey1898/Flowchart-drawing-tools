import { GoogleGenAI, Type } from "@google/genai";
import { AIResponse } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const generateFlowchartFromPrompt = async (prompt: string): Promise<AIResponse> => {
  if (!apiKey) {
    throw new Error("API Key is missing. Please check your environment configuration.");
  }

  const systemInstruction = `
    You are an expert system analyst and flowchart designer.
    Your task is to convert a user's text description of a process into a structured flowchart.
    
    Structure the output as a JSON object with 'nodes' and 'edges'.
    - Nodes must have an 'id' (string), 'label' (short text), and 'type'.
    - Allowed Node Types:
      - 'input': Start points or initial data inputs (Rounded rectangles).
      - 'output': End points or final results (Rounded rectangles).
      - 'default': Process steps, actions (Rectangles).
      - 'decision': Conditional checks, branching points (Diamonds).
    - Edges must have 'id', 'source' (node id), 'target' (node id), and optional 'label' (for decision branches like 'Yes'/'No').
    
    Keep the node IDs simple (e.g., "1", "2", "3").
    Ensure the logic flows logically from input to output.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Create a flowchart for: ${prompt}`,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            nodes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  label: { type: Type.STRING },
                  type: { type: Type.STRING, enum: ["input", "default", "output", "decision"] },
                },
                required: ["id", "label", "type"]
              }
            },
            edges: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  source: { type: Type.STRING },
                  target: { type: Type.STRING },
                  label: { type: Type.STRING }
                },
                required: ["id", "source", "target"]
              }
            }
          },
          required: ["nodes", "edges"]
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response from AI");
    }

    return JSON.parse(text) as AIResponse;
  } catch (error) {
    console.error("Error generating flowchart:", error);
    throw error;
  }
};
