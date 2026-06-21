import { useEffect, useRef } from 'react'

export function InfiniteScrollSentinel({ onIntersect, hasMore, status }) {
  const ref = useRef(null)

  useEffect(() => {
    if (!hasMore || status === 'loading') return

    const el = ref.current
    if (!el) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) onIntersect()
      },
      { rootMargin: '200px' }
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [hasMore, status, onIntersect])

  return <div ref={ref} aria-hidden="true" style={{ height: 1 }} />
}
