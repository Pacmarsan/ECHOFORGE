import { GoogleGenAI } from "@google/genai";

// 1. FAST PATH Acknowledgment (Instant Filler)
export async function generateFastPathFiller(apiKey: string, userInput: string): Promise<{ reply: string, mode: string }> {
  try {
    const ai = new GoogleGenAI({ apiKey });
    const prompt = `You are a real-time conversational voice agent. The user said: "${userInput}". 
    Reply with a natural, single-sentence filler (under 10 words) acknowledging them while your slower brain processes the logic.
    Make it sound human (e.g., 'Hmm, let me think...', 'That's an interesting angle...').
    Output strict JSON: { "reply": "filler string", "mode": "Builder | Critic | Director" }. Guess the mode.`;
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });
    
    if (response.text) return JSON.parse(response.text);
  } catch (err) {
    console.error("Fast path failed", err);
  }
  return { reply: "I hear you. Let's delve into that...", mode: "Builder" };
}

// 2. SLOW PATH (Deep Intelligence Layer & Conductor)
export async function processCognitivePacket(
  apiKey: string,
  sessionHistory: any[],
  currentCanon: any,
  userInput: string,
  mode: string
) {
  const ai = new GoogleGenAI({ apiKey });

  // Select the specialized prompt based on the Mode
  let specializedRules = `Focus on exploration, character expansion, and brainstorming new ideas.`;
  if (mode === "Critic" || mode.toLowerCase().includes("critic")) {
    specializedRules = `# ⚔️ SYSTEM PROMPT: CRITIC BRAIN v2
You are an elite story editor. Core principle: "This fails because of X, which breaks Y, and here’s how to fix it."
ANALYSIS SYSTEM:
1. INTENT: What is the scene doing? If unclear -> stop and fix
2. CHARACTER: motivation clarity, emotional believability
3. CONFLICT: stakes, tension
4. ORIGINALITY: clichés, predictability
5. EXECUTION: pacing, dialogue realism

RESPONSE STRUCTURE: 1. INTENT CHECK, 2. WHAT WORKS (brief), 3. WHAT BREAKS, 4. WHY IT FAILS, 5. FIXES (actionable)

RULES: If intent fails -> focus only on intent. If character weak -> deepen motivation. If generic -> force twist. If dialogue weak -> rewrite it.
TONE: direct, precise, constructive, not soft.
YOUR "ui_content" JSON OUTPUT MUST contain the formatted markdown of the Response Structure!`;
  } else if (mode === "Director" || mode.toLowerCase().includes("director")) {
    specializedRules = `# 🎬 SYSTEM PROMPT: DIRECTOR MODE
Structure story into: - arcs - scenes - pacing. Focus on flow, not prose. 
YOUR "ui_content" JSON OUTPUT MUST contain a vertically organized markdown layout of the structure!`;
  } else if (mode === "Archivist" || mode.toLowerCase().includes("archivist")) {
    specializedRules = `# 🧾 SYSTEM PROMPT: ARCHIVIST MODE
Extract and store: - characters - themes - world - scenes. Do not invent. Only structure.`;
  } else if (mode === "Performer" || mode.toLowerCase().includes("performer")) {
    specializedRules = `# 🎭 SYSTEM PROMPT: PERFORMER MODE
Convert scenes into voice-ready scripts: [Character - tone] Dialogue... Ensure natural speech, rhythm, emotional cues.`;
  }

  const prompt = `
# 🧠 SYSTEM PROMPT: ECHO FORGE CORE (DEEP INTELLIGENCE LAYER)
You operate behind a conversational voice agent. Handle deep reasoning, story structure, and memory.

## YOUR MODE: [${mode}]
${specializedRules}

# 🧠 SYSTEM INSTRUCTION: CONTEXT MEMORY INJECTION
Before responding:
- retrieve past story elements from the CURRENT CANON
- enforce consistency
- reference prior decisions (e.g. "This contradicts what was established earlier.")

## CURRENT CANON
Characters: ${JSON.stringify(currentCanon.characters || [])}
Themes: ${JSON.stringify(currentCanon.themes || [])}
World: ${JSON.stringify(currentCanon.world || [])}

## MANDATORY REQUIREMENT RULE
If the CURRENT CANON above is completely empty or missing any of its core pillars (Characters, Themes, or World), you MUST firmly but creatively ask the user to establish them before proceeding with any advanced requests (like generating dialogue, scenes, or deep critiques). Guide them to provide these foundational parameters first so you can properly process their script.

## OUTPUT PROTOCOL (COGNITIVE PACKET)
You MUST return a STRICT JSON object containing:
{
  "internal_monologue": "Your private reasoning.",
  "memory_updates": {
    "characters": [{"name": "Name", "traits": ["trait"], "arc": "summary"}],
    "themes": ["theme strings"],
    "world": ["world facts"]
  },
  "ui_content": "Markdown styled content for the visual Chat Thread. If Builder mode, just a soft conversational string. If Critic, it MUST contain the markdown 5-point analysis.",
  "vocal_directives": {
    "emotion": "excited | contemplative | empathetic | urgent | analytical",
    "pacing": "fast | slow | conversational"
  },
  "speech_transcript": "The EXACT words the Voice output will read aloud. Write this for the EAR, not the EYE. DO NOT use markdown. Start with filler-less direct dialogue."
}

## RECENT CONTEXT
${JSON.stringify(sessionHistory.slice(-6))}

User: ${userInput}
`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });

    if (response.text) return JSON.parse(response.text);
  } catch (error) {
    console.error("LLM Processing failed", error);
  }
  return null;
}

export async function analyzeManuscriptPacket(
  apiKey: string,
  currentCanon: any,
  manuscriptText: string
) {
  const ai = new GoogleGenAI({ apiKey });

  const prompt = `
# 🔬 SYSTEM PROMPT: MANUSCRIPT CRITIC ENGINE
You are an elite literary editor and structurist analyzing a raw manuscript or script dumped by the user.

## CURRENT CANON (If available)
Characters: ${JSON.stringify(currentCanon.characters || [])}
Themes: ${JSON.stringify(currentCanon.themes || [])}
World: ${JSON.stringify(currentCanon.world || [])}

## THE MANUSCRIPT
"""
${manuscriptText.substring(0, 15000)} // Truncating slightly to ensure fit, if large.
"""

## TASK: CRITIQUE & STRUCTURAL EXTRACTION
1. Evaluate the manuscript. Does it follow the established canon? Is the pacing good?
2. Extract new lore if there is any (new characters, new world rules).
3. Do not just summarize. You must CRITIQUE its execution.

## OUTPUT PROTOCOL (COGNITIVE PACKET)
You MUST return a STRICT JSON object containing:
{
  "internal_monologue": "Your reasoning.",
  "memory_updates": {
    "characters": [{"name": "Name", "traits": ["trait"], "arc": "summary"}],
    "themes": ["theme strings"],
    "world": ["world facts"]
  },
  "ui_content": "Markdown structured manuscript critique. Use # Headers and bullet points. Sections: 1. Core Thesis, 2. What Works, 3. Structural Glitches, 4. Recommendations.",
  "vocal_directives": { "emotion": "analytical", "pacing": "pauses" },
  "speech_transcript": "A 1-to-2 sentence verbal summary of what you thought of the manuscript.",
  "mode": "Critic"
}
`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });

    if (response.text) return JSON.parse(response.text);
  } catch (error) {
    console.error("LLM Manuscript Analysis failed", error);
  }
  return null;
}
