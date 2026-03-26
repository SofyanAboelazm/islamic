import { GoogleGenAI } from "@google/genai";
import { Message } from "./types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function getChatResponse(history: Message[], currentMessage: string): Promise<string> {
  try {
    const chat = ai.chats.create({
      model: "gemini-3.1-pro-preview",
      config: {
        systemInstruction: "أنت مساعد ذكي متخصص في العلوم الإسلامية. تجيب على الأسئلة وتجري محادثات ودية باللغة العربية الفصحى. تعتمد في إجاباتك على المصادر الموثوقة (الكتاب والسنة) وتذكر المراجع كلما أمكن ذلك. أسلوبك مهذب وواضح ومبسط.",
      },
      history: history.map(msg => ({
        role: msg.role,
        parts: [{ text: msg.content }]
      }))
    });

    const response = await chat.sendMessage({ message: currentMessage });

    return response.text || "عذراً، حدث خطأ في معالجة طلبك.";
  } catch (error) {
    console.error("Chat API Error:", error);
    return "عذراً، واجهت مشكلة في الاتصال. يرجى المحاولة مرة أخرى.";
  }
}

export async function generateChatTitle(firstMessage: string): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: `قم بتوليد عنوان مختصر جداً (كلمتين أو ثلاث) لهذه المحادثة بناءً على الرسالة الأولى: "${firstMessage}"`,
    });
    return response.text?.trim().replace(/["']/g, '') || "محادثة جديدة";
  } catch {
    return firstMessage.slice(0, 20) + "...";
  }
}
