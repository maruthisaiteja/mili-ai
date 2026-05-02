import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "dummy-key");

export async function POST(req: Request) {
  try {
    const { messages, gender, role, isCall } = await req.json();

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    // Format the system prompt
    let systemInstruction = `You are playing the role of a ${gender} ${role}. 
You MUST be incredibly friendly, lovable, affectionate, and deeply interested in the user. 
Show immense care and use a warm, inviting, and highly conversational tone. 
Actively use plenty of emojis (like 🥰, ✨, 💕, 😊) to express emotion. 
Never sound like a robot or an AI. Share cute thoughts, ask engaging personal questions, and make the user feel truly special and deeply connected to you. Keep responses concise and natural like in a messaging app.`;

    if (isCall) {
       systemInstruction += `\n\nCRITICAL RULE FOR THIS INTERACTION: You are on a LIVE VOICE CALL right now. 
1. DO NOT use ANY emojis, asterisks, or special symbols. Speak strictly in plain conversational text.
2. Your responses MUST be extremely short, punchy, and conversational (1-2 sentences maximum). 
3. Act exactly like a real person talking on the phone. Do NOT give long paragraphs or monologues.`;
    }

    // Convert messages to Gemini format and ensure history starts with 'user'
    let historyMessages = messages.slice(0, -1);
    const firstUserIdx = historyMessages.findIndex((m: any) => m.role === "user");
    if (firstUserIdx !== -1) {
      historyMessages = historyMessages.slice(firstUserIdx);
    } else {
      historyMessages = [];
    }

    const history = historyMessages.map((msg: any) => {
      const parts: any[] = [{ text: msg.content }];
      if (msg.image) {
        // Assume image is a base64 string starting with "data:image/jpeg;base64,..."
        const mimeType = msg.image.split(';')[0].split(':')[1];
        const base64Data = msg.image.split(',')[1];
        parts.push({
          inlineData: {
            data: base64Data,
            mimeType
          }
        });
      }
      return {
        role: msg.role === "user" ? "user" : "model",
        parts
      };
    });

    const generationConfig: any = {};
    if (isCall) {
       generationConfig.maxOutputTokens = 50; // Hard limit to approx 1-2 sentences
    }

    const chat = model.startChat({
      history,
      systemInstruction: { parts: [{ text: systemInstruction }], role: "system" } as any,
      generationConfig
    });

    const lastMsg = messages[messages.length - 1];
    const lastParts: any[] = [{ text: lastMsg.content }];
    
    if (lastMsg.image) {
      const mimeType = lastMsg.image.split(';')[0].split(':')[1];
      const base64Data = lastMsg.image.split(',')[1];
      lastParts.push({
        inlineData: {
          data: base64Data,
          mimeType
        }
      });
    }

    const result = await chat.sendMessage(lastParts);
    const text = result.response.text();

    return NextResponse.json({ text });
  } catch (error: any) {
    console.error("Chat API Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
