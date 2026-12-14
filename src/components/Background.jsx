import { DEFAULT_GRADIENT } from '../constants/background.js'
<<<<<<< Updated upstream

export default function Background({ image = '', gradient = DEFAULT_GRADIENT }) {
  const hasImage = typeof image === 'string' && image.trim().length > 0
=======
>>>>>>> Stashed changes

export default function Background({ image = '', gradient = DEFAULT_GRADIENT, onImageError, onImageLoad }) {
  const hasImage = typeof image === 'string' && image.trim().length > 0

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 z-0 bg-gray-950 transition-[background-image] duration-500 ease-out"
    >
      {hasImage ? (
        <img
          src={image.trim()}
          alt=""
          onLoad={onImageLoad}
          onError={onImageError}
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <div className="absolute inset-0" style={{ backgroundImage: gradient }} />
      )}
      {/* Soft vignette keeps text readable on bright wallpapers without any blur. */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-black/0 to-black/45" />
    </div>
  )
}