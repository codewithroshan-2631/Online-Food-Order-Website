import { useState } from 'react';
import { FALLBACK_IMG } from '../utils/format';

// object-fit: cover, lazy loaded, falls back to a placeholder if the URL is empty or broken
export default function SafeImage({ src, alt = '', className = '', ...rest }) {
  const [failed, setFailed] = useState(false);
  return <img src={!src || failed ? FALLBACK_IMG : src} alt={alt} loading="lazy" onError={() => setFailed(true)} className={`object-cover ${className}`} {...rest} />;
}
