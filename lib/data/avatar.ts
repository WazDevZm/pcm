/** Member profile photos: private `avatars` bucket, one folder per member (supabase/migrations/011) */
import { supabase } from '@/lib/supabase'

const BUCKET = 'avatars'
const SIZE = 512
const HOUR = 3600

function db() {
  if (!supabase) throw new Error('Database not configured')
  return supabase
}

const friendly = (message: string) =>
  /bucket not found|row-level security/i.test(message) ? 'Photo upload isn’t switched on yet. Please try again later.' : message

/** Square, 512 px JPEG. Redrawing also drops hidden data such as where the photo was taken. */
async function toSquareJpeg(file: File): Promise<Blob> {
  const image = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => {
    throw new Error('We couldn’t open that photo. Try a JPG or PNG.')
  })
  const side = Math.min(image.width, image.height)
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = SIZE
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Your browser couldn’t prepare that photo.')
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, SIZE, SIZE)
  // Portraits: keep a little more of the top, where the face usually is
  ctx.drawImage(image, (image.width - side) / 2, (image.height - side) / 3, side, side, 0, 0, SIZE, SIZE)
  image.close()
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Your browser couldn’t prepare that photo.'))), 'image/jpeg', 0.86)
  )
}

/** A link that works for an hour, or null when there is no photo */
export async function getAvatarLink(path: string | null | undefined): Promise<string | null> {
  if (!path) return null
  if (/^https:\/\//.test(path)) return path // photo that came with a Google account
  const { data } = await db().storage.from(BUCKET).createSignedUrl(path, HOUR)
  return data?.signedUrl ?? null
}

async function savePath(userId: string, path: string | null, previous: string | null | undefined) {
  const { error } = await db().from('users').update({ avatar_url: path }).eq('id', userId)
  if (error) throw new Error(friendly(error.message))
  // The old file is no longer used; failing to delete it shouldn't fail the change
  if (previous && !previous.startsWith('http')) await db().storage.from(BUCKET).remove([previous])
}

export async function uploadAvatar(userId: string, file: File, previous: string | null | undefined): Promise<void> {
  if (!file.type.startsWith('image/')) throw new Error('Please choose a photo.')
  const photo = await toSquareJpeg(file)
  const path = `${userId}/${Date.now()}.jpg`
  const { error } = await db().storage.from(BUCKET).upload(path, photo, { contentType: 'image/jpeg' })
  if (error) throw new Error(friendly(error.message))
  await savePath(userId, path, previous)
}

export const removeAvatar = (userId: string, previous: string) => savePath(userId, null, previous)
