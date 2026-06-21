import { useEffect, useCallback, useRef } from 'react'
import ReactDOM from 'react-dom'
import styles from './Lightbox.module.css'

export function Lightbox({ photos, activeIndex, onClose, onNavigate }) {
  const photo = photos[activeIndex]
  const closeRef = useRef(null)

  const goPrev = useCallback(() => {
    if (activeIndex > 0) onNavigate(activeIndex - 1)
  }, [activeIndex, onNavigate])

  const goNext = useCallback(() => {
    if (activeIndex < photos.length - 1) onNavigate(activeIndex + 1)
  }, [activeIndex, photos.length, onNavigate])

  // Keyboard navigation
  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft') goPrev()
      if (e.key === 'ArrowRight') goNext()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose, goPrev, goNext])

  // Lock body scroll
  useEffect(() => {
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    return () => { document.body.style.overflow = '' }
  }, [])

  // Preload adjacent images
  useEffect(() => {
    const preload = (i) => {
      if (photos[i]) {
        const img = new Image()
        img.src = photos[i].full
      }
    }
    preload(activeIndex - 1)
    preload(activeIndex + 1)
  }, [activeIndex, photos])

  if (!photo) return null

  return ReactDOM.createPortal(
    <div
      className={styles.overlay}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Photo ${activeIndex + 1} of ${photos.length}: ${photo.alt || 'Untitled'}`}
    >
      {/* Counter */}
      <div className={styles.counter} aria-live="polite">
        {activeIndex + 1} / {photos.length}
      </div>

      {/* Close */}
      <button
        ref={closeRef}
        className={styles.close}
        onClick={onClose}
        aria-label="Close lightbox"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="22" height="22">
          <path d="M18 6 6 18M6 6l12 12" />
        </svg>
      </button>

      {/* Image container — stop propagation so clicking image doesn't close */}
      <div className={styles.imageWrap} onClick={e => e.stopPropagation()}>
        <img
          src={photo.full}
          alt={photo.alt || 'Photo'}
          className={styles.image}
        />
        {photo.author && (
          <div className={styles.caption}>
            Photo by{' '}
            <a
              href={photo.authorUrl}
              target="_blank"
              rel="noreferrer noopener"
              className={styles.authorLink}
              onClick={e => e.stopPropagation()}
            >
              {photo.author}
            </a>
          </div>
        )}
      </div>

      {/* Prev arrow */}
      {activeIndex > 0 && (
        <button
          className={`${styles.nav} ${styles.prev}`}
          onClick={e => { e.stopPropagation(); goPrev() }}
          aria-label="Previous photo"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="22" height="22">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
      )}

      {/* Next arrow */}
      {activeIndex < photos.length - 1 && (
        <button
          className={`${styles.nav} ${styles.next}`}
          onClick={e => { e.stopPropagation(); goNext() }}
          aria-label="Next photo"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="22" height="22">
            <path d="M9 18l6-6-6-6" />
          </svg>
        </button>
      )}
    </div>,
    document.body
  )
}
