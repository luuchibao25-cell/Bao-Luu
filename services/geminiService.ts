
import { GoogleGenAI, Modality, Part } from "@google/genai";
import type { GeneratedImageResult } from '../types';

if (!process.env.API_KEY) {
  throw new Error("Biến môi trường API_KEY chưa được đặt");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
        const result = reader.result as string;
        // The result from readAsDataURL is a data URL: "data:image/png;base64,iVBORw0KGgo..."
        // We only need the base64 part.
        resolve(result.split(',')[1]);
    };
    reader.onerror = (error) => reject(error);
  });
};

export const generateProductPlacementImage = async (
  characterImageFile: File,
  productImageFile: File,
  userPrompt: string
): Promise<GeneratedImageResult> => {
  try {
    const characterImageBase64 = await fileToBase64(characterImageFile);
    const productImageBase64 = await fileToBase64(productImageFile);

    const characterImagePart: Part = {
      inlineData: {
        mimeType: characterImageFile.type,
        data: characterImageBase64,
      },
    };

    const productImagePart: Part = {
        inlineData: {
          mimeType: productImageFile.type,
          data: productImageBase64,
        },
      };

    const defaultPrompt = `Là một chuyên gia chỉnh sửa ảnh, nhiệm vụ của bạn là đặt sản phẩm từ hình ảnh thứ hai vào cảnh có nhân vật từ hình ảnh đầu tiên một cách chân thực. Nhân vật phải có vẻ đang cầm, mặc hoặc sử dụng sản phẩm một cách tự nhiên. Hình ảnh cuối cùng phải chân thực như ảnh chụp, duy trì ánh sáng, bóng đổ và phong cách ban đầu. Chỉ xuất ra hình ảnh đã chỉnh sửa ở độ phân giải cao.`;

    const textPart: Part = {
      text: userPrompt || defaultPrompt,
    };

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image-preview',
      contents: {
        parts: [characterImagePart, productImagePart, textPart],
      },
      config: {
        responseModalities: [Modality.IMAGE, Modality.TEXT],
      },
    });

    let generatedImage: string | null = null;
    let generatedText: string | null = null;

    if (response.candidates && response.candidates[0].content && response.candidates[0].content.parts) {
        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData && part.inlineData.data) {
                generatedImage = part.inlineData.data;
            } else if (part.text) {
                generatedText = part.text;
            }
        }
    }

    if (!generatedImage) {
        throw new Error("API không trả về hình ảnh. Vui lòng thử lại.");
    }
    
    return {
        imageUrl: `data:image/png;base64,${generatedImage}`,
        text: generatedText,
    };

  } catch (error) {
    console.error('Error calling Gemini API:', error);
    if (error instanceof Error) {
        throw new Error(`Gọi API Gemini thất bại: ${error.message}`);
    }
    throw new Error('Đã xảy ra lỗi không xác định khi giao tiếp với API Gemini.');
  }
};
