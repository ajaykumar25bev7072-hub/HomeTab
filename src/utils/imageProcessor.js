/**
 * Image helper for wallpaper uploads.
 *
 * Large camera images can be many megabytes. Downscaling to at most 1920×1080
 * and re-encoding as JPEG keeps the stored blob small, which keeps the browser
 * fast when the wallpaper is decoded on every new tab.
 */

const MAX_WIDTH = 1920
const MAX_HEIGHT = 1080
const JPEG_QUALITY = 0.85

/** Loads a File into an HTMLImageElement. Rejects on decode errors. */
function loadImage(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file)
    const image = new Image()

    image.onload = () => {
      URL.revokeObjectURL(objectUrl)
      resolve(image)
    }
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(new Error('Unable to decode the selected image'))
    }
    image.src = objectUrl
  })
}

/**
 * Resizes an image File to fit inside 1920×1080 without distortion and
 * returns it as a JPEG blob.
 *
 * @param {File} file
 * @returns {Promise<Blob | null>} the JPEG blob, or null when it cannot be read
 */
export async function resizeImageToBlob(file) {
  try {
    if (!file || !(file instanceof Blob)) return null

    const image = await loadImage(file)
    const sourceWidth = image.naturalWidth || image.width
    const sourceHeight = image.naturalHeight || image.height

    if (!sourceWidth || !sourceHeight) return null

    // Preserve the aspect ratio: scale by the tighter of the two limits.
    const scale = Math.min(1, MAX_WIDTH / sourceWidth, MAX_HEIGHT / sourceHeight)
    const targetWidth = Math.max(1, Math.round(sourceWidth * scale))
    const targetHeight = Math.max(1, Math.round(sourceHeight * scale))

    const canvas = document.createElement('canvas')
    canvas.width = targetWidth
    canvas.height = targetHeight

    const context = canvas.getContext('2d')
    if (!context) return null

    context.imageSmoothingEnabled = true
    context.imageSmoothingQuality = 'high'
    context.drawImage(image, 0, 0, targetWidth, targetHeight)

    const blob = await new Promise((resolve) => {
      canvas.toBlob(resolve, 'image/jpeg', JPEG_QUALITY)
    })

    return blob ?? null
  } catch {
    return null
  }
}

export default resizeImageToBlob
