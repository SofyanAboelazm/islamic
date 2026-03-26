import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface IslamicAnswer {
  answer: string;
  dalil: string;
  narrator?: string;
  bookName: string;
  reference: string;
  fullText?: string;
}

export async function searchIslamicQuestion(question: string): Promise<IslamicAnswer | null> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: `أجب على السؤال التالي بناءً على المصادر الإسلامية الموثوقة فقط (مثل صحيح البخاري، صحيح مسلم، سنن أبي داود، تفسير ابن كثير، إلخ). 
      يجب أن تكون الإجابة باللغة العربية الفصحى.
      إذا لم تجد إجابة موثوقة، أجب بعبارة "لم يتم العثور على إجابة موثوقة".
      
      السؤال: ${question}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            answer: { type: Type.STRING, description: "الإجابة المختصرة والواضحة" },
            dalil: { type: Type.STRING, description: "الدليل الشرعي من القرآن أو السنة" },
            narrator: { type: Type.STRING, description: "الراوي (إن وجد)" },
            bookName: { type: Type.STRING, description: "اسم الكتاب المصدر" },
            reference: { type: Type.STRING, description: "رقم الصفحة أو الحديث أو المرجع" },
            fullText: { type: Type.STRING, description: "النص الكامل للحديث أو التفسير" }
          },
          required: ["answer", "dalil", "bookName", "reference"]
        }
      }
    });

    const text = response.text;
    if (text.includes("لم يتم العثور على إجابة موثوقة")) {
      return null;
    }

    return JSON.parse(text) as IslamicAnswer;
  } catch (error) {
    console.error("Error searching Islamic question:", error);
    return null;
  }
}
