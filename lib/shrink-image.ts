/** Phone photos can be 20 MB. Redraw to at most `max` px on the long side as a JPEG; this also drops hidden data such as location. */
export async function shrinkImage(file: File, max = 1600): Promise<File> {
  if (!file.type.startsWith('image/')) throw new Error('Please choose an image (JPG, PNG or WebP). For a PDF flyer, take a screenshot first.')
  const image = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => {
    throw new Error('We couldn’t open that image. Try a JPG or PNG.')
  })
  const scale = Math.min(1, max / Math.max(image.width, image.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(image.width * scale)
  canvas.height = Math.round(image.height * scale)
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Your browser couldn’t prepare that image.')
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
  image.close()
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.88))
  if (!blob) throw new Error('Your browser couldn’t prepare that image.')
  return new File([blob], 'poster.jpg', { type: 'image/jpeg' })
}
