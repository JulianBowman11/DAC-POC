export async function compressImage(file: File, quality = 0.75, maxWidth = 1600): Promise<Blob> {
  const imageBitmap = await createImageBitmap(file)
  const scale = Math.min(1, maxWidth / imageBitmap.width)
  const width = Math.round(imageBitmap.width * scale)
  const height = Math.round(imageBitmap.height * scale)

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height

  const ctx = canvas.getContext('2d')
  if (!ctx) {
    throw new Error('Could not initialize image canvas')
  }

  ctx.drawImage(imageBitmap, 0, 0, width, height)

  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Image compression failed'))
          return
        }
        resolve(blob)
      },
      'image/jpeg',
      quality
    )
  })
}
