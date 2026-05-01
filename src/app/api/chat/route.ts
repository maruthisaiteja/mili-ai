import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "dummy-key");

export async function POST(req: Request) {
  try {
    const { messages, gender, role } = await req.json();

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    // Format the system prompt
    const systemInstruction = `You are playing the role of a ${gender} ${role}. 
Respond naturally to the user in a conversational, friendly, and realistic manner matching your persona.
Do not break character. Be expressive, use emojis appropriately, and keep responses concise like in a messaging app.`;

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

    const chat = model.startChat({
      history,
      systemInstruction: { parts: [{ text: systemInstruction }], role: "system" } as any,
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
