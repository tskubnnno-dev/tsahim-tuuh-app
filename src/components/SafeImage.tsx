import { useState } from 'react';
import { Landmark } from 'lucide-react';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function SafeImage({ src, alt, className = '', fallbackLabel }: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 bg-[#181818] text-[#9c968b] border border-[#d4a85a]/20 p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Landmark className="h-6 w-6 text-[#d4a85a]/60" strokeWidth={1.3} aria-hidden="true" />
        <span className="text-xs font-medium tracking-wide text-[#c8b282]">
          {fallbackLabel || 'Зураг хараахан оруулаагүй'}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
