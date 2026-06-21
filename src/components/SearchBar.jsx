import { useState, useEffect } from 'react'
import { useDebounce } from '../hooks/useDebounce'
import styles from './SearchBar.module.css'

export function SearchBar({ onSearch, defaultValue = 'nature' }) {
  const [value, setValue] = useState(defaultValue)
  const debounced = useDebounce(value, 400)

  useEffect(() => {
    if (debounced) onSearch(debounced)
  }, [debounced]) // eslint-disable-line

  return (
    <div className={styles.wrapper}>
      <svg className={styles.icon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.35-4.35" />
      </svg>
      <input
        className={styles.input}
        type="search"
        placeholder="Search photos…"
        value={value}
        onChange={e => setValue(e.target.value)}
        aria-label="Search photos"
      />
    </div>
  )
}
