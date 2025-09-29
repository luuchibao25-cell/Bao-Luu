
import React, { useState, useCallback } from 'react';
import { ImageUploader } from './components/ImageUploader';
import { ProgressIndicator } from './components/ProgressIndicator';
import { generateProductPlacementImage } from './services/geminiService';
import type { GeneratedImageResult } from './types';

const App: React.FC = () => {
  const [characterImage, setCharacterImage] = useState<File | null>(null);
  const [productImage, setProductImage] = useState<File | null>(null);
  const [characterImageUrl, setCharacterImageUrl] = useState<string | null>(null);
  const [productImageUrl, setProductImageUrl] = useState<string | null>(null);
  const [prompt, setPrompt] = useState<string>('');
  
  const [generatedResult, setGeneratedResult] = useState<GeneratedImageResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleImageUpload = (file: File, setFile: (file: File | null) => void, setUrl: (url: string | null) => void, currentUrl: string | null) => {
    if (currentUrl) {
      URL.revokeObjectURL(currentUrl);
    }

    if (file.size === 0 && file.name === '') {
      setFile(null);
      setUrl(null);
    } else {
      setFile(file);
      setUrl(URL.createObjectURL(file));
    }
  };

  const handleCharacterImageUpload = (file: File) => {
    handleImageUpload(file, setCharacterImage, setCharacterImageUrl, characterImageUrl);
  };

  const handleProductImageUpload = (file: File) => {
    handleImageUpload(file, setProductImage, setProductImageUrl, productImageUrl);
  };

  const handleGenerateClick = useCallback(async () => {
    if (!characterImage || !productImage) {
      setError('Vui lòng tải lên cả ảnh nhân vật và ảnh sản phẩm.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedResult(null);

    try {
      const result = await generateProductPlacementImage(characterImage, productImage, prompt);
      setGeneratedResult(result);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Đã xảy ra lỗi không xác định.';
      setError(`Tạo ảnh thất bại: ${errorMessage}`);
    } finally {
      setIsLoading(false);
    }
  }, [characterImage, productImage, prompt]);

  const handleReset = () => {
    if (characterImageUrl) URL.revokeObjectURL(characterImageUrl);
    if (productImageUrl) URL.revokeObjectURL(productImageUrl);

    setCharacterImage(null);
    setProductImage(null);
    setCharacterImageUrl(null);
    setProductImageUrl(null);
    setGeneratedResult(null);
    setError(null);
    setIsLoading(false);
    setPrompt('');
  };

  const handleGoBack = () => {
    setGeneratedResult(null);
    setError(null);
  };

  const handleDownload = useCallback(() => {
    if (!generatedResult?.imageUrl) return;

    const link = document.createElement('a');
    link.href = generatedResult.imageUrl;
    link.download = 'ai-product-placement.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [generatedResult]);


  return (
    <div className="min-h-screen bg-gray-900 text-white p-4 sm:p-6 lg:p-8 font-sans">
      <div className="max-w-6xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">
            Studio Ghép Sản Phẩm Bằng AI
          </h1>
          <p className="mt-2 text-lg text-gray-400">
            Tạo ảnh nhân vật của bạn sử dụng sản phẩm với Gemini.
          </p>
        </header>

        <main>
          {!generatedResult && !isLoading && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                <ImageUploader
                  onImageUpload={handleCharacterImageUpload}
                  imageUrl={characterImageUrl}
                  title="Ảnh Nhân Vật"
                  description="Tải lên ảnh của một người hoặc nhân vật."
                />
                <ImageUploader
                  onImageUpload={handleProductImageUpload}
                  imageUrl={productImageUrl}
                  title="Ảnh Sản Phẩm"
                  description="Tải lên ảnh của sản phẩm."
                />
              </div>
              <div className="mb-8 max-w-3xl mx-auto">
                <label htmlFor="prompt" className="block text-lg font-medium text-gray-300 mb-2">
                  Hướng Dẫn Chỉnh Sửa (Không bắt buộc)
                </label>
                <textarea
                  id="prompt"
                  rows={3}
                  className="w-full bg-gray-800 border-2 border-gray-600 rounded-lg p-3 text-white placeholder-gray-500 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors"
                  placeholder="Ví dụ: Để nhân vật cầm sản phẩm và mỉm cười."
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  aria-describedby="prompt-description"
                />
                <p id="prompt-description" className="text-sm text-gray-500 mt-2">
                  Nếu bạn để trống, AI sẽ tự quyết định cách đặt sản phẩm tốt nhất.
                </p>
              </div>
            </>
          )}

          <div className="flex justify-center items-center">
            {isLoading ? (
              <ProgressIndicator />
            ) : (
              <div>
                {error && <div className="bg-red-900 border border-red-700 text-red-200 px-4 py-3 rounded-lg text-center mb-6">{error}</div>}
                
                {generatedResult ? (
                  <div className="bg-gray-800 rounded-2xl shadow-2xl p-6 w-full max-w-2xl mx-auto text-center">
                    <h2 className="text-2xl font-bold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-green-300 to-blue-400">Tạo Ảnh Hoàn Tất!</h2>
                    <img
                      src={generatedResult.imageUrl}
                      alt="Ảnh ghép sản phẩm đã tạo"
                      className="rounded-lg w-full h-auto object-contain mb-4 border-2 border-purple-500"
                    />
                    {generatedResult.text && (
                        <p className="text-gray-300 italic p-4 bg-gray-700/50 rounded-lg">{generatedResult.text}</p>
                    )}
                    <div className="mt-6 flex flex-col sm:flex-row gap-4">
                        <button
                          onClick={handleDownload}
                          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition-transform transform hover:scale-105 duration-300"
                        >
                          Tải Xuống Ảnh
                        </button>
                        <button
                          onClick={handleGoBack}
                          className="w-full bg-gray-600 hover:bg-gray-700 text-white font-bold py-3 px-4 rounded-lg transition-transform transform hover:scale-105 duration-300"
                        >
                          Quay Lại & Chỉnh Sửa
                        </button>
                        <button
                          onClick={handleReset}
                          className="w-full bg-pink-600 hover:bg-pink-700 text-white font-bold py-3 px-4 rounded-lg transition-transform transform hover:scale-105 duration-300"
                        >
                          Bắt đầu lại
                        </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={handleGenerateClick}
                    disabled={!characterImage || !productImage}
                    className="bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold py-4 px-12 rounded-lg text-xl shadow-lg transition-all duration-300 ease-in-out hover:shadow-2xl hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100 disabled:shadow-lg"
                  >
                    Tạo Ảnh
                  </button>
                )}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
