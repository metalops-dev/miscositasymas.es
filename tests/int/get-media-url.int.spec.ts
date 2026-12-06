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

  it('leaves other media URLs unchanged', () => {
    expect(getMediaUrl('/media/image.jpg')).toBe('/media/image.jpg')
    expect(getMediaUrl('https://example.com/media/')).toBe('https://example.com/media/')
  })
})
