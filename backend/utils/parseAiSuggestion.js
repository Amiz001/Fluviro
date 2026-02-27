export function parseAiSuggestion(rawText) {
  if (!rawText) {
    return { suggestion: "", explanation: "" };
  }

  //cleaning the text
  let cleaned = rawText.replace(/\*\*/g, "");

  cleaned = cleaned.replace(/\\n/g, " ");

  cleaned = cleaned.replace(/\s+/g, " ").trim();

  const firstPeriodIndex = cleaned.indexOf(".");

  if (firstPeriodIndex === -1) {
    return { suggestion: cleaned, explanation: "" };
  }

  const suggestion = cleaned.slice(0, firstPeriodIndex + 1).trim();
  const explanation = cleaned.slice(firstPeriodIndex + 1).trim();

  return { suggestion, explanation };
};
