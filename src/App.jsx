import { useState, useCallback } from 'react'
import { usePhotos } from './hooks/usePhotos'
import { SearchBar } from './components/SearchBar'
import { ImageGrid } from './components/ImageGrid'
import { Lightbox } from './components/Lightbox'
import { InfiniteScrollSentinel } from './components/InfiniteScrollSentinel'
import styles from './App.module.css'

export default function App() {
  const { photos, status, error, hasMore, query, search, loadMore, retry } = usePhotos()
  const [lightboxIndex, setLightboxIndex] = useState(null)

  const openLightbox = useCallback((index) => setLightboxIndex(index), [])
  const closeLightbox = useCallback(() => setLightboxIndex(null), [])
  const navigateLightbox = useCallback((index) => setLightboxIndex(index), [])

  const isInitialLoad = status === 'loading' && photos.length === 0

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <h1 className={styles.logo}>Gallery</h1>
          <SearchBar onSearch={search} defaultValue={query} />
        </div>
      </header>

      <main className={styles.main}>
        {/* Initial skeleton */}
        {isInitialLoad && (
          <div className={styles.skeletonGrid} aria-label="Loading photos" aria-busy="true">
            {Array.from({ length: 12 }).map((_, i) => (
              <div
                key={i}
                className={styles.skeletonCard}
                style={{ height: `${180 + (i % 3) * 60}px` }}
                aria-hidden="true"
              />
            ))}
          </div>
        )}

        {/* Error state */}
        {status === 'error' && (
          <div className={styles.empty} role="alert">
            <p className={styles.emptyTitle}>Something went wrong</p>
            <p className={styles.emptyText}>{error}</p>
            <button className={styles.retryBtn} onClick={retry}>Try again</button>
          </div>
        )}

        {/* Empty results */}
        {status === 'success' && photos.length === 0 && (
          <div className={styles.empty}>
            <p className={styles.emptyTitle}>No photos found</p>
            <p className={styles.emptyText}>Try a different search term</p>
          </div>
        )}

        {/* Gallery */}
        {photos.length > 0 && (
          <ImageGrid photos={photos} onPhotoClick={openLightbox} />
        )}

        {/* Load more spinner */}
        {status === 'loading' && photos.length > 0 && (
          <div className={styles.spinner} aria-label="Loading more photos" aria-busy="true">
            <div className={styles.spinnerDot} />
            <div className={styles.spinnerDot} />
            <div className={styles.spinnerDot} />
          </div>
        )}

        {/* End of results */}
        {status === 'success' && !hasMore && photos.length > 0 && (
          <p className={styles.endMessage}>All photos loaded · {photos.length} total</p>
        )}

        {/* Infinite scroll sentinel */}
        <InfiniteScrollSentinel
          onIntersect={loadMore}
          hasMore={hasMore}
          status={status}
        />
      </main>

      {/* Lightbox */}
      {lightboxIndex !== null && (
        <Lightbox
          photos={photos}
          activeIndex={lightboxIndex}
          onClose={closeLightbox}
          onNavigate={navigateLightbox}
        />
      )}
    </div>
  )
}
