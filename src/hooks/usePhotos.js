import { useReducer, useEffect, useRef, useCallback } from 'react'

const API_KEY = import.meta.env.VITE_UNSPLASH_KEY
const PER_PAGE = 20

const initialState = {
  photos: [],
  status: 'idle', // idle | loading | success | error
  error: null,
  page: 1,
  hasMore: true,
  query: 'nature',
}

function reducer(state, action) {
  switch (action.type) {
    case 'FETCH_START':
      return { ...state, status: 'loading', error: null }

    case 'FETCH_SUCCESS': {
      const newPhotos = action.page === 1
        ? action.photos
        : [...state.photos, ...action.photos]
      return {
        ...state,
        status: 'success',
        photos: newPhotos,
        hasMore: action.photos.length === PER_PAGE,
        page: action.page,
      }
    }

    case 'FETCH_ERROR':
      return { ...state, status: 'error', error: action.error }

    case 'SET_QUERY':
      return { ...initialState, query: action.query, status: 'loading' }

    case 'LOAD_MORE':
      return { ...state, page: state.page + 1 }

    default:
      return state
  }
}

export function usePhotos() {
  const [state, dispatch] = useReducer(reducer, initialState)
  const abortRef = useRef(null)

  const fetchPhotos = useCallback(async (query, page) => {
    if (abortRef.current) abortRef.current.abort()
    const controller = new AbortController()
    abortRef.current = controller

    dispatch({ type: 'FETCH_START' })

    try {
      const endpoint = API_KEY && API_KEY !== 'your_unsplash_access_key_here'
        ? `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&page=${page}&per_page=${PER_PAGE}`
        : `https://picsum.photos/v2/list?page=${page}&limit=${PER_PAGE}`

      const headers = API_KEY && API_KEY !== 'your_unsplash_access_key_here'
        ? { Authorization: `Client-ID ${API_KEY}` }
        : {}

      const res = await fetch(endpoint, { signal: controller.signal, headers })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data = await res.json()

      // Normalize Unsplash vs picsum shapes
      const photos = Array.isArray(data)
        ? data.map(p => ({
            id: p.id,
            thumb: `https://picsum.photos/id/${p.id}/400/300`,
            full: `https://picsum.photos/id/${p.id}/1600/1200`,
            width: p.width,
            height: p.height,
            alt: p.author,
            author: p.author,
            authorUrl: p.url,
            color: '#1a1a1a',
          }))
        : data.results.map(p => ({
            id: p.id,
            thumb: p.urls.small,
            full: p.urls.full,
            width: p.width,
            height: p.height,
            alt: p.alt_description || p.description || query,
            author: p.user.name,
            authorUrl: p.user.links.html,
            color: p.color,
          }))

      dispatch({ type: 'FETCH_SUCCESS', photos, page })
    } catch (err) {
      if (err.name !== 'AbortError') {
        dispatch({ type: 'FETCH_ERROR', error: err.message })
      }
    }
  }, [])

  useEffect(() => {
    fetchPhotos(state.query, state.page)
    return () => abortRef.current?.abort()
  }, [state.query, state.page, fetchPhotos])

  const search = useCallback((query) => {
    if (!query.trim()) return
    dispatch({ type: 'SET_QUERY', query: query.trim() })
  }, [])

  const loadMore = useCallback(() => {
    if (state.status !== 'loading' && state.hasMore) {
      dispatch({ type: 'LOAD_MORE' })
    }
  }, [state.status, state.hasMore])

  const retry = useCallback(() => {
    fetchPhotos(state.query, state.page)
  }, [fetchPhotos, state.query, state.page])

  return { ...state, search, loadMore, retry }
}
