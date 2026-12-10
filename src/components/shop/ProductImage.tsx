import { useState, type CSSProperties, type ReactNode } from 'react'

import { imageSrcSet } from '@/lib/images'
import { cn } from '@/lib/utils'

interface ProductImageProps {
  /** Path of the .jpg in /public, e.g. /images/products/onion.jpg. The .webp sizes sit next to it. */
  src?: string
  alt: string
  /** Data colour behind the photo (and shown alone if the file is missing). */
  tone?: string
  sizes?: string
  /** Load eagerly with high priority (above-the-fold images). Lazy by default. */
  priority?: boolean
  /** Zoom to 1.05 when an ancestor with `group/card` is hovered. */
  zoom?: boolean
  className?: string
  imgClassName?: string
  children?: ReactNode
}

/**
 * Photo on a tone background with a dot pattern. Uses <picture> with the webp srcset and the jpg
 * as fallback; fades in when loaded and leaves the tone (with the alt as a label) if the file is missing.
 */
export function ProductImage({
  src,
  alt,
  tone,
  sizes = '(max-width: 768px) 50vw, (max-width: 1320px) 25vw, 300px',
  priority = false,
  zoom = true,
  className,
  imgClassName,
  children,
}: ProductImageProps) {
  const [loaded, setLoaded] = useState<string | null>(null)
  const [failed, setFailed] = useState<string | null>(null)
  const missing = !src || failed === src

  return (
    <div className={cn('ph relative overflow-hidden', className)} style={tone ? ({ '--tone': tone } as CSSProperties) : undefined}>
      {missing ? (
        alt ? <span role="img" aria-label={alt} className="absolute inset-0" /> : null
      ) : (
        <div
          className={cn(
            'absolute inset-0',
            zoom && 'transition-transform duration-700 ease-[cubic-bezier(.2,.8,.2,1)] group-hover/card:scale-[1.05]',
          )}
        >
          <picture>
            <source type="image/webp" srcSet={imageSrcSet(src)} sizes={sizes} />
            <img
              src={src}
              alt={alt}
              loading={priority ? 'eager' : 'lazy'}
              fetchPriority={priority ? 'high' : undefined}
              decoding="async"
              onLoad={() => setLoaded(src)}
              onError={() => setFailed(src)}
              className={cn(
                'size-full object-cover transition-opacity duration-500',
                loaded === src ? 'opacity-100' : 'opacity-0',
                imgClassName,
              )}
            />
          </picture>
        </div>
      )}
      {children}
    </div>
  )
}
