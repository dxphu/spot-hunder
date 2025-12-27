
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function analyzeDeepDip(
  symbol: string, 
  drop: number, 
  currentPrice: number,
  change4h: number
): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview', // High quality reasoning for trading
      contents: `Phân tích lệnh SPOT cho ${symbol}.
      Bối cảnh: 
      - Xu hướng nến 4h: ${change4h > 0 ? 'Tăng' : 'Giảm'} (${change4h.toFixed(2)}%).
      - Biến động nến 15p: Sụt sâu -${drop.toFixed(2)}%.
      - Giá hiện tại: $${currentPrice.toLocaleString()}.

      Hãy đưa ra nhận định ngắn gọn (dưới 100 chữ) bằng tiếng Việt cho nhà đầu tư SPOT:
      1. Đây có phải là cú "quét râu" trong xu hướng 4h không?
      2. Điểm này có phải là entry đẹp để "bắt dao" (spot only) không?
      3. Gợi ý chiến lược: Mua ngay hay chờ thêm nến 15p đóng để xác nhận?`,
      config: {
        temperature: 0.6,
        maxOutputTokens: 300,
      }
    });

    return response.text || "Phân tích không khả dụng.";
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return "Lỗi AI.";
  }
}
