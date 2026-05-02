export const DIRECT_MEDIA_RE = /\.(mp4|m3u8|mpd|webm|ogg|avi|mov|mkv|ts|m4v)(\?|#|$)/i;

const MEDIA_CONTENT_TYPES = [
  'video/',
  'audio/',
  'application/x-mpegurl',
  'application/dash+xml',
  'application/vnd.apple.mpegurl',
];

const DRM_HOSTS = new Set([
  'netflix.com',
  'hulu.com',
  'disneyplus.com',
  'hbomax.com',
  'max.com',
  'peacocktv.com',
  'primevideo.com',
  'paramountplus.com',
  'crunchyroll.com',
  'funimation.com',
  'appletv.apple.com',
]);

export function isDirectMediaUrl(url: string): boolean {
  return DIRECT_MEDIA_RE.test(url);
}

export function isDrmHost(url: string): boolean {
  try {
    const host = new URL(url).hostname.replace(/^www\./, '');
    return Array.from(DRM_HOSTS).some((d) => host === d || host.endsWith('.' + d));
  } catch {
    return false;
  }
}

export function isMediaContentType(contentType: string): boolean {
  const ct = contentType.toLowerCase();
  return MEDIA_CONTENT_TYPES.some((t) => ct.startsWith(t));
}

export function inferContentType(url: string): string {
  if (/\.m3u8/i.test(url)) return 'application/x-mpegURL';
  if (/\.mpd/i.test(url)) return 'application/dash+xml';
  if (/\.webm/i.test(url)) return 'video/webm';
  if (/\.ogg/i.test(url)) return 'video/ogg';
  if (/\/stream(\/|$|\?)/i.test(url)) return 'video/mp4';
  return 'video/mp4';
}

// Injected into the WebView to detect <video> sources and intercept XHR/fetch for media URLs.
// Posts messages of shape { type: 'mediaDetected', urls: string[] } or { type: 'drmDetected' }.
export const WEBVIEW_INJECT_SCRIPT = `
(function() {
  if (window.__fcastInjected) return;
  window.__fcastInjected = true;
  console.log('[FCast] injection running');

  var MEDIA_RE = /\\.(mp4|m3u8|mpd|webm|ogg|ts|m4v)(\\?|#|$)/i;
  var MEDIA_CT_RE = /^(video\\/|audio\\/|application\\/x-mpegurl|application\\/dash\\+xml|application\\/vnd\\.apple\\.mpegurl)/i;
  var detected = new Set();
  var resolving = new Set();

  function report(urls) {
    var fresh = urls.filter(function(u) { return !detected.has(u); });
    if (!fresh.length) return;
    fresh.forEach(function(u) { detected.add(u); });
    window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'mediaDetected', urls: fresh }));
  }

  function tryResolve(src) {
    if (resolving.has(src) || detected.has(src)) return;
    resolving.add(src);
    fetch(src, { method: 'GET', redirect: 'follow', credentials: 'include' })
      .then(function(res) {
        resolving.delete(src);
        var finalUrl = res.url || src;
        var ct = (res.headers.get('content-type') || '').toLowerCase();

        window.ReactNativeWebView.postMessage(JSON.stringify({
          type: 'resolveDebug', src: src, finalUrl: finalUrl, contentType: ct
        }));

        if (MEDIA_RE.test(finalUrl) && finalUrl !== src) { report([finalUrl]); return; }
        if (MEDIA_CT_RE.test(ct)) { report([finalUrl]); return; }

        if (ct.startsWith('application/json') || (ct.startsWith('text/') && !ct.includes('html'))) {
          res.text().then(function(body) {
            var m = body.match(/https?:\\/\\/[^\\s"'<>\\\\]+\\.(mp4|m3u8|mpd|webm|ogg|ts|m4v)([?#][^\\s"'<>\\\\]*)?/i);
            if (m) report([m[0]]);
          }).catch(function() {});
        }
      })
      .catch(function() { resolving.delete(src); });
  }

  function scanVideos() {
    var found = [];
    document.querySelectorAll('video').forEach(function(v) {
      if (v.mediaKeys) {
        window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'drmDetected' }));
        return;
      }
      [v.src, v.currentSrc].forEach(function(s) {
        if (s && !s.startsWith('blob:') && !s.startsWith('data:') && found.indexOf(s) === -1) found.push(s);
      });
      v.querySelectorAll('source').forEach(function(s) {
        if (s.src && !s.src.startsWith('blob:') && found.indexOf(s.src) === -1) found.push(s.src);
      });
    });
    if (found.length) report(found);
    found.forEach(function(url) {
      if (!MEDIA_RE.test(url)) tryResolve(url);
    });
  }

  scanVideos();
  setInterval(scanVideos, 2000);

  // Intercept XHR — catch by extension or by response content-type
  var origOpen = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function(method, url) {
    if (typeof url === 'string') {
      if (MEDIA_RE.test(url)) {
        report([url]);
      } else {
        var capturedUrl = url;
        var xhr = this;
        xhr.addEventListener('readystatechange', function() {
          if (xhr.readyState === 2) {
            var ct = (xhr.getResponseHeader('content-type') || '').toLowerCase();
            if (MEDIA_CT_RE.test(ct)) report([capturedUrl]);
          }
        });
      }
    }
    return origOpen.apply(this, arguments);
  };

  // Intercept fetch — catch by extension or by response content-type
  var origFetch = window.fetch;
  window.fetch = function(input, init) {
    var url = typeof input === 'string' ? input : (input && input.url);
    if (url && MEDIA_RE.test(url)) {
      report([url]);
      return origFetch.apply(this, arguments);
    }
    return origFetch.apply(this, arguments).then(function(res) {
      if (url) {
        var ct = (res.headers.get('content-type') || '').toLowerCase();
        if (MEDIA_CT_RE.test(ct)) report([res.url || url]);
      }
      return res;
    });
  };

  true;
})();
`;
