/**
 * Strips HTML tags from a string and returns plain text
 */
export function stripHtml(html: string): string {
  // Remove HTML tags
  const withoutTags = html.replace(/<[^>]*>/g, '')
  
  // Decode HTML entities (client-side only)
  let decoded = withoutTags
  if (typeof document !== 'undefined') {
    const textarea = document.createElement('textarea')
    textarea.innerHTML = withoutTags
    decoded = textarea.value
  } else {
    // Server-side: basic entity decoding
    decoded = withoutTags
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&nbsp;/g, ' ')
  }
  
  // Clean up extra whitespace
  return decoded.replace(/\s+/g, ' ').trim()
}

/**
 * Truncates HTML content to a specified length while preserving word boundaries
 */
export function truncateHtml(html: string, maxLength: number = 150): string {
  const plainText = stripHtml(html)
  
  if (plainText.length <= maxLength) {
    return plainText
  }
  
  // Find the last space before the max length
  const truncated = plainText.substring(0, maxLength)
  const lastSpace = truncated.lastIndexOf(' ')
  
  if (lastSpace > 0) {
    return truncated.substring(0, lastSpace) + '...'
  }
  
  return truncated + '...'
}

// nofollow/ugc/sponsored stop the link passing equity; noreferrer hides
// newstoday.au as the referrer in the destination site's analytics.
const LINK_POLICY_TOKENS = new Set(['nofollow', 'ugc', 'sponsored', 'noreferrer'])

/**
 * Removes nofollow/ugc/sponsored/noreferrer from a rel value so the link
 * passes equity and shows up as referral traffic. Returns undefined when
 * nothing is left.
 */
export function makeRelDofollow(rel: string | undefined): string | undefined {
  if (!rel) return undefined
  const kept = rel.split(/\s+/).filter((t) => t && !LINK_POLICY_TOKENS.has(t.toLowerCase()))
  return kept.length ? kept.join(' ') : undefined
}

/**
 * Makes every link in an HTML string dofollow by rewriting its rel attribute.
 * Used at render time so content stored before the dofollow change is covered.
 */
export function makeLinksDofollow(html: string): string {
  return html.replace(/<a\b[^>]*>/gi, (tag) =>
    tag.replace(/\srel\s*=\s*(["'])(.*?)\1/i, (_m, _q, value: string) => {
      const rel = makeRelDofollow(value)
      return rel ? ` rel="${rel}"` : ''
    })
  )
}

/**
 * Checks if content contains HTML tags
 */
export function isHtmlContent(content: string): boolean {
  return /<[^>]*>/g.test(content)
}
