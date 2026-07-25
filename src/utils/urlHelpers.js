/**
 * Utility functions for handling URLs and domain normalization
 */

/**
 * Normalize avatar URLs by fixing domain mismatches
 * @param {string} avatarUrl - The avatar URL to normalize
 * @returns {string} - The normalized avatar URL
 */
export function normalizeAvatarUrl(avatarUrl) {
  if (!avatarUrl) return null;
  
  // Fix domain mismatch: replace test domain with correct base URL
  if (avatarUrl.includes('edugrowth-backenddd.test')) {
    const normalizedUrl = avatarUrl.replace('edugrowth-backenddd.test', '127.0.0.1:8000');
    console.log('[URL Helper] Fixed avatar URL domain:', normalizedUrl);
    return normalizedUrl;
  }
  
  return avatarUrl;
}

/**
 * Build a complete avatar URL from a relative path
 * @param {string} relativePath - The relative path to the avatar
 * @param {string} baseUrl - The base URL (optional, defaults to API base)
 * @returns {string} - The complete avatar URL
 */
export function buildAvatarUrl(relativePath, baseUrl = 'http://127.0.0.1:8000') {
  if (!relativePath) return null;
  
  // If it's already a complete URL, just normalize it
  if (relativePath.startsWith('http')) {
    return normalizeAvatarUrl(relativePath);
  }
  
  // Build complete URL
  const cleanBaseUrl = baseUrl.replace(/\/$/, ''); // Remove trailing slash
  const cleanPath = relativePath.startsWith('/') ? relativePath : `/${relativePath}`;
  
  return `${cleanBaseUrl}${cleanPath}`;
}

/**
 * Handle various avatar URL formats from API responses
 * @param {Object} userData - User data from API response
 * @returns {string|null} - Normalized avatar URL or null
 */
export function extractAvatarUrl(userData) {
  const rawUrl = userData.avatar_url || 
                 userData.avatar || 
                 userData.profile_photo || 
                 userData.profile_picture;
  
  if (!rawUrl) return null;
  
  // If it's a complete URL, normalize it
  if (rawUrl.startsWith('http')) {
    return normalizeAvatarUrl(rawUrl);
  }
  
  // If it's a relative path, build the complete URL
  return buildAvatarUrl(`/storage/${rawUrl}`);
}