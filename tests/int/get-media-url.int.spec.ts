import { describe, expect, it } from 'vitest'
import { getMediaUrl } from '@/utilities/getMediaUrl'

describe('getMediaUrl', () => {
  it('removes the redirecting trailing slash from Payload file URLs', () => {
    expect(getMediaUrl('/api/media/file/image.jpg/', 'updated')).toBe(
      '/api/media/file/image.jpg?updated',
    )
    expect(getMediaUrl('/api/media/file/image.jpg', 'updated')).toBe(
      '/api/media/file/image.jpg?updated',
    )
  })

  it('uses the media update timestamp to invalidate optimized image URLs', () => {
    expect(getMediaUrl('/media/image.jpg', '2026-01-01T12:00:00.000Z')).toBe(
      '/media/image.jpg?2026-01-01T12%3A00%3A00.000Z',
    )
    expect(getMediaUrl('/media/image.jpg', 'newer')).not.toBe(
      getMediaUrl('/media/image.jpg', 'older'),
    )
  })

  it('leaves other media URLs unchanged', () => {
    expect(getMediaUrl('/media/image.jpg')).toBe('/media/image.jpg')
    expect(getMediaUrl('https://example.com/media/')).toBe('https://example.com/media/')
  })
})
