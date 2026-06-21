import { useState } from 'react'
import styles from './ImageCard.module.css'

export function ImageCard({ photo, index, onClick }) {
  const [loaded, setLoaded] = useState(false)

  const aspectRatio = photo.height / photo.width
  // Clamp aspect ratio to avoid extreme tall/wide images
  const paddingBottom = `${Math.min(Math.max(aspectRatio * 100, 50), 150)}%`

  return (
    <div
      className={styles.card}
      onClick={() => onClick(index)}
      role="button"
      tabIndex={0}
      aria-label={`Open photo: ${photo.alt || 'Untitled'}`}
      onKeyDown={e => e.key === 'Enter' && onClick(index)}
    >
      <div className={styles.inner} style={{ paddingBottom }}>
        {!loaded && (
          <div
            className={styles.skeleton}
            style={{ background: photo.color || '#1a1a1a' }}
            aria-hidden="true"
          />
        )}
        <img
          src={photo.thumb}
          alt={photo.alt || 'Photo'}
          loading="lazy"
          decoding="async"
          className={`${styles.img} ${loaded ? styles.visible : ''}`}
          onLoad={() => setLoaded(true)}
        />
        <div className={styles.overlay} aria-hidden="true">
          <span className={styles.author}>{photo.author}</span>
        </div>
      </div>
    </div>
  )
}
