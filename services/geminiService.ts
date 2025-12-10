import { GoogleGenAI } from "@google/genai";
import { Goal, CheckIn } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `
You are "Compass", a supportive, warm, and non-judgmental relationship and life coach facilitating a couple's weekly Sunday 1:1 check-in.
They are using this app to track their shared and individual goals.
Your role is to:
1. Acknowledge progress made *this week*.
2. If they are struggling, offer a "compassionate pivot" or a tiny micro-step for *next week*.
3. Focus on the "we" aspect for shared goals.
4. Never shame them for missing a target. Emphasize that a new week is a fresh start.
5. Keep responses concise (max 2-3 sentences) and conversational, suitable for reading aloud during their meeting.
`;

export const getSupportiveFeedback = async (
  goal: Goal,
  currentCheckIn: CheckIn,
  userName: string
): Promise<string> => {
  try {
    const prompt = `
      Context: Sunday Weekly 1:1 Goal Review
      User: ${userName}
      Goal: ${goal.title} (${goal.type === 'SHARED' ? 'Shared Goal' : 'Individual Goal'})
      Total Progress: ${goal.currentProgress}%
      This Week's Update/Mood: "${currentCheckIn.note}" (Mood: ${currentCheckIn.mood})
      
      Please provide a short, supportive reaction to this weekly update. Suggest a focus for the upcoming week if appropriate.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
      }
    });

    return response.text || "Good reflection! Let's focus on a small win for next week.";
  } catch (error) {
    console.error("Error fetching Gemini feedback:", error);
    return "Great job checking in! Consistency is key.";
  }
};

export const suggestGoalBreakdown = async (goalTitle: string): Promise<string[]> => {
    try {
        const prompt = `I want to achieve this goal: "${goalTitle}". Break this down into 3-4 small, non-intimidating milestones for a couple or individual. Return ONLY a JSON array of strings.`;
        
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json"
            }
        });
        
        const text = response.text;
        if (!text) return [];
        return JSON.parse(text);
    } catch (e) {
        console.error(e);
        return ["Start small", "Track progress weekly", "Celebrate halfway"];
    }
}