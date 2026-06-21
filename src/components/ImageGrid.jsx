import { ImageCard } from './ImageCard'
import styles from './ImageGrid.module.css'

export function ImageGrid({ photos, onPhotoClick }) {
  if (photos.length === 0) return null

  return (
    <div className={styles.grid} role="list" aria-label="Photo gallery">
      {photos.map((photo, i) => (
        <div key={photo.id} role="listitem">
          <ImageCard photo={photo} index={i} onClick={onPhotoClick} />
        </div>
      ))}
    </div>
  )
}
