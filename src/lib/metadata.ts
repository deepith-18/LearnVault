import { detectPlatform } from '@/lib/utils';
import { Platform } from '@/types';

export interface ExtractedMetadata {
  url: string;
  platform: Platform;
  title: string;
  description: string;
  thumbnail_url: string;
  success: boolean;
  message?: string;
}

/**
 * Pure client-side metadata extractor running directly in the browser
 * with ZERO Node.js backend dependency.
 */
export async function extractMetadataClient(url: string): Promise<ExtractedMetadata> {
  let parsedUrl: URL;
  try {
    parsedUrl = new URL(url.startsWith('http') ? url : `https://${url}`);
  } catch {
    return {
      url,
      platform: 'other',
      title: url,
      description: '',
      thumbnail_url: '',
      success: false,
      message: 'Invalid URL format',
    };
  }

  const platform = detectPlatform(parsedUrl.href);
  const result: ExtractedMetadata = {
    url: parsedUrl.href,
    platform,
    title: '',
    description: '',
    thumbnail_url: '',
    success: false,
  };

  // 1. YouTube client-side oEmbed
  if (platform === 'youtube') {
    try {
      const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(parsedUrl.href)}&format=json`;
      const res = await fetch(oembedUrl);
      if (res.ok) {
        const data = await res.json();
        result.title = data.title || '';
        result.thumbnail_url = data.thumbnail_url || '';
        result.description = `YouTube video by ${data.author_name || 'Creator'}`;
        result.success = true;
        return result;
      }
    } catch {
      // Fallback: parse video ID
      const v = parsedUrl.searchParams.get('v');
      if (v) {
        result.thumbnail_url = `https://img.youtube.com/vi/${v}/hqdefault.jpg`;
        result.title = `YouTube Video (${v})`;
        result.success = true;
        return result;
      }
    }
  }

  // 2. GitHub public repository API (CORS enabled)
  if (platform === 'github') {
    const parts = parsedUrl.pathname.split('/').filter(Boolean);
    if (parts.length >= 2) {
      const [owner, repo] = parts;
      try {
        const apiRes = await fetch(`https://api.github.com/repos/${owner}/${repo}`);
        if (apiRes.ok) {
          const data = await apiRes.json();
          result.title = data.full_name ? `${data.full_name}: ${data.description || 'GitHub Repo'}` : `${owner}/${repo}`;
          result.description = data.description || '';
          result.thumbnail_url = data.owner?.avatar_url || '';
          result.success = true;
          return result;
        }
      } catch {
        result.title = `${owner}/${repo} on GitHub`;
      }
    }
  }

  // 3. Instagram / Facebook / Twitter
  if (platform === 'instagram' || platform === 'facebook') {
    result.title = `${platform === 'instagram' ? 'Instagram' : 'Facebook'} Post`;
    result.description = 'Saved social media resource. Add notes or title manually.';
    result.success = true;
    result.message = 'Link preserved cleanly; platform privacy prevents direct iframe scraping.';
    return result;
  }

  // 4. Fallback for general web documentation / blogs
  const hostname = parsedUrl.hostname.replace(/^www\./, '');
  result.title = `${hostname} resource`;
  result.success = true;
  return result;
}
