import { OpenAI } from "openai";
import { parseAiSuggestion } from "../utils/parseAiSuggestion.js";
import dotenv from "dotenv";
import UserActivity from "../models/UserActivity.js";

dotenv.config();

// Initialize OpenAI client
const client = new OpenAI({
  baseURL: "https://router.huggingface.co/v1",
  apiKey: process.env.HF_ACCESS_TOKEN,
});

export const generateWaterSuggestion = async (
  id,
  activity,
  method,
  water_used,
  pollution_impact,
  uses_detergent
) => {
  try {

    // Build prompt for AI model
    const prompt = `Give one short practical eco-friendly suggestion (max 2 sentences) for ${
      activity.name
    } - ${method}, ${
      uses_detergent ? "with detergent" : "without detergent"
    }. using ${water_used} liters of water. pollution score is ${pollution_impact}/10`;

    const chatCompletion = await client.chat.completions.create({
      model: "zai-org/GLM-5:novita",
      messages: [{ role: "user", content: prompt }],
    });

    // extract the AI response and parse into suggestion & explanation
    const result = chatCompletion?.choices?.[0]?.message?.content?.trim() || "";
    const { suggestion, explanation } = parseAiSuggestion(result);

    const userActivity = await UserActivity.findById(id);

    if (!userActivity) return;

    userActivity.ecoFriendly_alternative.suggestion = suggestion;
    userActivity.ecoFriendly_alternative.explanation = explanation;

    await userActivity.save();
    console.log(`Eco suggestion updated for ${id}`);
  } catch (error) {
    console.error("AI Suggestion Error:", error);
    return "Failed to generate suggestion";
  }
};
