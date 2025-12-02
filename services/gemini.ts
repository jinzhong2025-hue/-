import { GoogleGenAI } from "@google/genai";
import { SearchParams, AnalysisResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeTargetCompany = async (params: SearchParams): Promise<AnalysisResult> => {
  const { companyName, industry, myErpProduct } = params;

  const prompt = `
    You are an expert Enterprise Software (ERP) Sales Consultant. Your goal is to research a target company to help a salesperson prepare for a pitch.
    
    Target Company: "${companyName}"
    Industry: "${industry}"
    Salesperson's Product (The product being sold): "${myErpProduct}"

    Please use Google Search to find real-time, up-to-date information. If exact information isn't found, use your reasoning based on job postings (hiring for specific ERP skills), press releases, or industry standards to make a high-confidence inference.

    Structure your response into exactly these 5 Markdown sections (use ## Header):

    ## Current ERP & Tech Stack
    Identify what ERP/CRM/HR systems they are currently using. Look for clues in recruitment ads (e.g., "requires SAP experience"), old press releases, or supplier portals. Estimate the age of their system if possible.

    ## IT Intelligence & Events
    List recent digital transformation news, strategic planning ("Five-Year Plan"), recent tender announcements, or major leadership changes (CIO/CTO) that indicate a budget or need for change.

    ## Vendor Ecosystem
    Identify other software or hardware vendors they work with (e.g., Cloud providers like AWS/Azure/Aliyun, specialized MES/WMS software, consulting firms).

    ## Industry Benchmarks
    What ERP software do the top 3 market leaders in the "${industry}" industry use? This provides a benchmark for the target company.

    ## Sales Battlecard
    This is the most important part. Compare "${myErpProduct}" against their likely current system or the industry standard. 
    - Why should they switch to or choose "${myErpProduct}"? 
    - What are the specific pain points of their current setup that "${myErpProduct}" solves?
    - Highlight specific advantages for the "${industry}" sector.

    Ensure the tone is professional, insightful, and actionable for a sales representative.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const rawText = response.text || "No analysis generated. Please try again.";
    
    // Extract grounding chunks for citations
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((chunk: any) => ({
        web: chunk.web
    })).filter((c: any) => c.web) || [];

    return {
      rawText,
      groundingChunks
    };

  } catch (error) {
    console.error("Error calling Gemini:", error);
    throw new Error("Failed to analyze company. Please check your connection or try again.");
  }
};