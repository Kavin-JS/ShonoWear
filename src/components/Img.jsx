import { useEffect, useState } from 'react';
import { imgProps } from '../lib/img.js';

/** <img> with responsive sources, lazy loading and async decoding. Use priority for the one big picture above the fold.
 *  A picture that cannot load becomes a plain tile, never the browser's broken-image icon. */
export default function Img({ src, sizes, widths, priority = false, alt = '', onError, style, ...rest }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => { setFailed(false); }, [src]);
  if (failed) return <span {...(alt ? { role: 'img', 'aria-label': alt } : { 'aria-hidden': true })} style={{ display: 'block', background: 'var(--bg3)', ...style }} className={rest.className} />;
  return <img {...imgProps(src, { sizes, widths })} alt={alt} decoding="async" {...(priority ? { loading: 'eager', fetchpriority: 'high' } : { loading: 'lazy' })} style={style} {...rest}
    onError={(e) => { if (onError) onError(e); else setFailed(true); }} />;
}
