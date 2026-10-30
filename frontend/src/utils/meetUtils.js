/**
 * Google Meet Utility Helpers
 * Validates, formats, and handles Google Meet URLs safely and robustly.
 */

/**
 * Validates whether a provided string is a valid Google Meet link.
 * Accepts meet.google.com links (e.g. meet.google.com/xxx-yyyy-zzz or https://meet.google.com/xxx-yyyy-zzz)
 * Rejects unrelated domains (zoom, teams, bad URLs) and malformed paths.
 * 
 * @param {string} url - Meeting URL string
 * @returns {boolean}
 */
export const isValidGoogleMeetUrl = (url) => {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();

  // Pattern matches meet.google.com with 3-part code (xxx-yyyy-zzz) or standard meet paths
  // Allows optional https:// or http:// prefix and query params / fragments
  const pattern = /^(https?:\/\/)?meet\.google\.com\/[a-zA-Z0-9_\-/]+(\?[a-zA-Z0-9_=&%-]*)?(#.*)?$/i;
  
  if (!pattern.test(trimmed)) {
    return false;
  }

  // Ensure domain is strictly meet.google.com
  try {
    const candidate = trimmed.startsWith('http') ? trimmed : `https://${trimmed}`;
    const parsed = new URL(candidate);
    return parsed.hostname.toLowerCase() === 'meet.google.com' && parsed.pathname.length > 1;
  } catch {
    return false;
  }
};

/**
 * Normalizes a Google Meet URL by ensuring standard https:// prefix
 * 
 * @param {string} url 
 * @returns {string}
 */
export const normalizeGoogleMeetUrl = (url) => {
  if (!url) return '';
  const trimmed = url.trim();
  if (!/^https?:\/\//i.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return trimmed;
};

/**
 * Formats date and time string nicely
 * 
 * @param {string} dateStr - YYYY-MM-DD
 * @param {string} timeStr - e.g. "05:00 PM"
 * @returns {string}
 */
export const formatMeetingDateTime = (dateStr, timeStr) => {
  if (!dateStr) return timeStr || '';
  try {
    const today = new Date().toISOString().split('T')[0];
    const d = new Date(dateStr);
    
    // Check if tomorrow
    const tomorrowDate = new Date();
    tomorrowDate.setDate(tomorrowDate.getDate() + 1);
    const tomorrow = tomorrowDate.toISOString().split('T')[0];

    let prefix = '';
    if (dateStr === today) {
      prefix = 'Today';
    } else if (dateStr === tomorrow) {
      prefix = 'Tomorrow';
    } else {
      prefix = d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        weekday: 'short',
      });
    }

    return timeStr ? `${prefix} • ${timeStr}` : prefix;
  } catch {
    return `${dateStr} ${timeStr || ''}`.trim();
  }
};

/**
 * Checks if a meeting is in the past based on date string
 * 
 * @param {string} dateStr 
 * @returns {boolean}
 */
export const isMeetingInPast = (dateStr) => {
  if (!dateStr) return false;
  const today = new Date().toISOString().split('T')[0];
  return dateStr < today;
};
