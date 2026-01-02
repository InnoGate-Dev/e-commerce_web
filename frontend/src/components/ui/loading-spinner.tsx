import Lottie from 'lottie-react';
import { useEffect, useState } from 'react';

interface LoadingSpinnerProps {
  size?: number;
  message?: string;
  className?: string;
}

/**
 * Reusable loading spinner component using Lottie animation
 * Uses the Loading Dots.json animation from the public folder
 */
export function LoadingSpinner({ 
  size = 200, 
  message = "Loading...",
  className = ""
}: LoadingSpinnerProps) {
  const [animationData, setAnimationData] = useState<any>(null);

  useEffect(() => {
    // Fetch the animation JSON from the public folder
    fetch('/Loading Dots.json')
      .then((response) => response.json())
      .then((data) => setAnimationData(data))
      .catch((error) => console.error('Error loading animation:', error));
  }, []);

  if (!animationData) {
    // Fallback spinner while loading the animation
    return (
      <div className={`flex flex-col items-center justify-center ${className}`}>
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        {message && (
          <p className="mt-4 text-muted-foreground animate-pulse">{message}</p>
        )}
      </div>
    );
  }

  return (
    <div className={`flex flex-col items-center justify-center ${className}`}>
      <div style={{ width: size, height: size }}>
        <Lottie 
          animationData={animationData} 
          loop={true}
          autoplay={true}
        />
      </div>
      {message && (
        <p className="mt-4 text-muted-foreground animate-pulse">{message}</p>
      )}
    </div>
  );
}
