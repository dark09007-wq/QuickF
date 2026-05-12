// Avatar component with fallback for missing images
import { useState } from 'react';

interface AvatarProps {
  src?: string;
  alt: string;
  fallback: string; // Initials or name
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const sizeClasses = {
  sm: 'w-8 h-8 text-xs',
  md: 'w-12 h-12 text-sm',
  lg: 'w-16 h-16 text-base',
  xl: 'w-24 h-24 text-xl'
};

export function Avatar({ src, alt, fallback, size = 'md', className = '' }: AvatarProps) {
  const [imageError, setImageError] = useState(false);
  const [imageLoading, setImageLoading] = useState(true);

  // Generate initials from fallback text (max 2 characters)
  const initials = fallback
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .substring(0, 2);

  // Generate consistent color based on name
  const generateColor = (text: string) => {
    const colors = [
      'bg-blue-500',
      'bg-green-500',
      'bg-purple-500',
      'bg-pink-500',
      'bg-indigo-500',
      'bg-red-500',
      'bg-yellow-500',
      'bg-teal-500'
    ];

    const hash = text.split('').reduce((acc, char) => {
      return char.charCodeAt(0) + ((acc << 5) - acc);
    }, 0);

    return colors[Math.abs(hash) % colors.length];
  };

  const bgColor = generateColor(fallback);
  const sizeClass = sizeClasses[size];

  // Show fallback if no src, image failed to load, or image is still loading
  const showFallback = !src || imageError;

  return (
    <div className={`relative inline-flex items-center justify-center ${sizeClass} ${className}`}>
      {showFallback ? (
        <div
          className={`w-full h-full rounded-full ${bgColor} flex items-center justify-center text-white font-semibold shadow-md`}
          role="img"
          aria-label={alt}
        >
          {initials}
        </div>
      ) : (
        <>
          {imageLoading && (
            <div className="absolute inset-0 bg-gray-200 rounded-full animate-pulse"></div>
          )}
          <img
            src={src}
            alt={alt}
            className={`w-full h-full rounded-full object-cover shadow-md ${imageLoading ? 'opacity-0' : 'opacity-100'} transition-opacity duration-200`}
            onError={() => {
              console.warn(`[Avatar] Failed to load image: ${src}`);
              setImageError(true);
              setImageLoading(false);
            }}
            onLoad={() => {
              setImageLoading(false);
            }}
            loading="lazy"
          />
        </>
      )}
    </div>
  );
}

export function AvatarGroup({ avatars, max = 3 }: { avatars: AvatarProps[]; max?: number }) {
  const displayedAvatars = avatars.slice(0, max);
  const remaining = Math.max(0, avatars.length - max);

  return (
    <div className="flex -space-x-2">
      {displayedAvatars.map((avatar, i) => (
        <div key={i} className="ring-2 ring-white rounded-full">
          <Avatar {...avatar} size="sm" />
        </div>
      ))}
      {remaining > 0 && (
        <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-xs font-semibold text-gray-600 ring-2 ring-white">
          +{remaining}
        </div>
      )}
    </div>
  );
}
