
import React, { useState, useEffect } from 'react';

const loadingMessages = [
  'Đang khởi tạo lõi AI...',
  'Phân tích đặc điểm nhân vật...',
  'Xác định vị trí đặt sản phẩm tối ưu...',
  'Kết hợp ánh sáng và bóng đổ...',
  'Hoàn thiện các chi tiết nhỏ...',
  'Sắp xong rồi, chờ một chút nhé!'
];

const ProgressIndicatorComponent: React.FC = () => {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const intervalId = setInterval(() => {
      setMessageIndex((prevIndex) => (prevIndex + 1) % loadingMessages.length);
    }, 3000); // Change message every 3 seconds

    return () => clearInterval(intervalId);
  }, []);

  return (
    <div className="text-center w-full max-w-md px-4">
      {/* Dynamic Spinner */}
      <svg
        className="dynamic-spinner h-16 w-16 text-purple-400 mx-auto"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
      >
        <circle
          className="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="4"
        ></circle>
        <path
          className="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
        ></path>
      </svg>
      
      {/* Progress Bar */}
      <div className="mt-8 w-full bg-gray-700 rounded-full h-4 overflow-hidden">
        <div 
          className="bg-gradient-to-r from-purple-500 to-pink-500 h-4 rounded-full progress-bar-animate"
        ></div>
      </div>
      
      {/* Loading Message */}
      <p className="mt-4 text-lg text-gray-300 transition-opacity duration-500 min-h-[28px]">
        {loadingMessages[messageIndex]}
      </p>
      
      <style>{`
        @keyframes spin-dynamic {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .dynamic-spinner {
          animation: spin-dynamic 1.5s linear infinite;
        }
        @keyframes progressBarAnimation {
          0% { width: 0%; }
          95% { width: 95%; }
          100% { width: 95%; } /* Hold at 95% until complete */
        }
        .progress-bar-animate {
          animation: progressBarAnimation 25s ease-out forwards;
          transition: width 0.3s ease-in-out;
        }
      `}</style>
    </div>
  );
};

export const ProgressIndicator = React.memo(ProgressIndicatorComponent);
