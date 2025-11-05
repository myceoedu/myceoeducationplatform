/**
 * Video Embed Utility Functions
 * Handles YouTube and Vimeo URL parsing and embedding
 */

export interface VideoInfo {
  platform: 'youtube' | 'vimeo' | 'unknown'
  videoId: string | null
  embedUrl: string | null
}

/**
 * Extract video ID from YouTube or Vimeo URL
 */
export function extractVideoId(url: string): string | null {
  if (!url) return null

  // YouTube patterns
  const youtubePatterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
    /youtube\.com\/watch\?.*v=([^&\n?#]+)/,
  ]

  for (const pattern of youtubePatterns) {
    const match = url.match(pattern)
    if (match && match[1]) {
      return match[1]
    }
  }

  // Vimeo patterns
  const vimeoPattern = /vimeo\.com\/(?:video\/)?(\d+)/
  const vimeoMatch = url.match(vimeoPattern)
  if (vimeoMatch && vimeoMatch[1]) {
    return vimeoMatch[1]
  }

  return null
}

/**
 * Get the platform from a video URL
 */
export function getVideoPlatform(url: string): 'youtube' | 'vimeo' | 'unknown' {
  if (!url) return 'unknown'

  if (url.includes('youtube.com') || url.includes('youtu.be')) {
    return 'youtube'
  }

  if (url.includes('vimeo.com')) {
    return 'vimeo'
  }

  return 'unknown'
}

/**
 * Convert a video URL to an embed URL
 */
export function getEmbedUrl(url: string): string | null {
  if (!url) return null

  const platform = getVideoPlatform(url)
  const videoId = extractVideoId(url)

  if (!videoId) return null

  switch (platform) {
    case 'youtube':
      return `https://www.youtube.com/embed/${videoId}`
    case 'vimeo':
      return `https://player.vimeo.com/video/${videoId}`
    default:
      return null
  }
}

/**
 * Validate if a URL is a valid video URL
 */
export function isValidVideoUrl(url: string): boolean {
  if (!url) return false

  const platform = getVideoPlatform(url)
  const videoId = extractVideoId(url)

  return platform !== 'unknown' && videoId !== null
}

/**
 * Get complete video information from a URL
 */
export function getVideoInfo(url: string): VideoInfo {
  const platform = getVideoPlatform(url)
  const videoId = extractVideoId(url)
  const embedUrl = getEmbedUrl(url)

  return {
    platform,
    videoId,
    embedUrl,
  }
}

/**
 * Generate an iframe HTML string for embedding
 */
export function getVideoIframe(url: string, width = 560, height = 315): string | null {
  const embedUrl = getEmbedUrl(url)
  
  if (!embedUrl) return null

  return `<iframe width="${width}" height="${height}" src="${embedUrl}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`
}

