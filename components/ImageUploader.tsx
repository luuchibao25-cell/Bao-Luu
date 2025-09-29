
import React, { useRef } from 'react';

// Helper function to resize images before processing
const resizeImage = (file: File, maxWidth: number, maxHeight: number): Promise<File> => {
  return new Promise((resolve, reject) => {
    const img = document.createElement('img');
    img.src = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(img.src); // Clean up object URL to prevent memory leaks
      const canvas = document.createElement('canvas');
      let { width, height } = img;

      // Calculate new dimensions while maintaining aspect ratio
      if (width > height) {
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
      } else {
        if (height > maxHeight) {
          width = Math.round((width * maxHeight) / height);
          height = maxHeight;
        }
      }

      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        return reject(new Error('Could not get canvas context'));
      }
      ctx.drawImage(img, 0, 0, width, height);

      canvas.toBlob(
        (blob) => {
          if (!blob) {
            return reject(new Error('Canvas toBlob failed'));
          }
          // Create a new file with the resized image data
          const newFile = new File([blob], file.name, {
            type: file.type, // Preserve original MIME type
            lastModified: Date.now(),
          });
          resolve(newFile);
        },
        file.type, // Use original mime type for blob creation
        0.9 // Quality setting for JPEG/WebP
      );
    };
    img.onerror = (error) => {
      URL.revokeObjectURL(img.src); // Clean up on error as well
      reject(error);
    };
  });
};


interface ImageUploaderProps {
  onImageUpload: (file: File) => void;
  imageUrl: string | null;
  title: string;
  description: string;
}

const ImageUploaderComponent: React.FC<ImageUploaderProps> = ({ onImageUpload, imageUrl, title, description }) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      try {
        const resizedFile = await resizeImage(file, 1024, 1024);
        onImageUpload(resizedFile);
      } catch (error) {
        console.error("Image resizing failed, falling back to original:", error);
        // Fallback to the original file if resizing fails to prevent breaking the app
        onImageUpload(file);
      }
    }
  };

  const handleClick = () => {
    inputRef.current?.click();
  };
  
  const handleClear = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    if(inputRef.current) {
        inputRef.current.value = "";
    }
    // This is a little trick to trigger a "reset" for the parent component.
    // The parent can check for a file with size 0 and nullify its state.
    // A more robust way might be a dedicated onClear callback.
    onImageUpload(new File([], '')); 
  };

  return (
    <div
      className="bg-gray-800 border-2 border-dashed border-gray-600 rounded-xl p-6 text-center cursor-pointer transition-colors hover:border-purple-500 hover:bg-gray-700/50 h-full flex flex-col justify-center items-center"
      onClick={handleClick}
    >
      <input
        type="file"
        ref={inputRef}
        onChange={handleFileChange}
        className="hidden"
        accept="image/png, image/jpeg, image/webp"
      />
      {imageUrl ? (
        <div className="relative w-full h-full flex items-center justify-center">
          <img src={imageUrl} alt={title} className="max-h-80 w-auto object-contain rounded-lg shadow-lg" />
          <button 
            onClick={handleClear} 
            className="absolute top-2 right-2 bg-red-600 text-white rounded-full p-2 hover:bg-red-700 transition-transform transform hover:scale-110"
            aria-label="Xóa ảnh"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </button>
        </div>
      ) : (
        <div className="flex flex-col items-center">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-gray-500 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <h3 className="text-xl font-semibold mb-1">{title}</h3>
          <p className="text-gray-400">{description}</p>
          <span className="mt-4 bg-gray-700 text-gray-300 px-4 py-2 rounded-md text-sm">Nhấn để Tải Lên</span>
        </div>
      )}
    </div>
  );
};

// Define component outside parent components to avoid unnecessary re-renders.
export const ImageUploader = React.memo(ImageUploaderComponent);
