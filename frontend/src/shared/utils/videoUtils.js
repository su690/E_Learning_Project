/**
 * Video Utility Functions
 * Centralized utilities for video processing
 */

/**
 * Extract YouTube video ID from various URL formats
 * Supports formats:
 * - https://www.youtube.com/watch?v=VIDEO_ID
 * - https://youtu.be/VIDEO_ID
 * - https://www.youtube.com/embed/VIDEO_ID
 * 
 * @param {string} url - YouTube URL
 * @returns {string|null} - 11-character video ID or null if invalid
 * 
 * @example
 * extractYouTubeId('https://www.youtube.com/watch?v=dQw4w9WgXcQ')
 * // Returns: 'dQw4w9WgXcQ'
 */
export function extractYouTubeId(url) {
  try {
    const regExp = /^.*(youtu\.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return match && match[2].length === 11 ? match[2] : null;
  } catch {
    return null;
  }
}

/**
 * Generate YouTube embed URL from video ID
 * @param {string} videoId - YouTube video ID
 * @returns {string} - YouTube embed URL
 * 
 * @example
 * getYouTubeEmbedUrl('dQw4w9WgXcQ')
 * // Returns: 'https://www.youtube.com/embed/dQw4w9WgXcQ'
 */
export function getYouTubeEmbedUrl(videoId) {
  return `https://www.youtube.com/embed/${videoId}`;
}

/**
 * Validate if a string is a valid YouTube URL
 * @param {string} url - URL to validate
 * @returns {boolean} - True if valid YouTube URL
 */
export function isValidYouTubeUrl(url) {
  return extractYouTubeId(url) !== null;
}
