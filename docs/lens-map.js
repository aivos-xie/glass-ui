/* Optional edge displacement. CSS backdrop support must be visually verified. */
(function (global) {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  let nextId = 0;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const node = (name, attrs) => {
    const element = document.createElementNS(NS, name);
    Object.entries(attrs || {}).forEach(([key, value]) => element.setAttribute(key, String(value)));
    return element;
  };
  function displacementMap(width, height, radius = height / 2, rimOnly = false) {
    width = Math.max(2, Math.round(width)); height = Math.max(2, Math.round(height));
    // Limit work for large panels. The filter scales the map to the actual bounds.
    const ratio = Math.min(1, 600 / width, 240 / height);
    const w = Math.max(2, Math.round(width * ratio)), h = Math.max(2, Math.round(height * ratio));
    const r = Math.min(radius * ratio, w / 2, h / 2);
    const band = rimOnly ? clamp(Math.min(w, h) * .17, 6, 18) : clamp(h * .28, 5, 22);
    const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext('2d'), image = ctx.createImageData(w, h);
    const distance = (x, y) => {
      const qx = Math.abs(x - w / 2) - (w / 2 - r), qy = Math.abs(y - h / 2) - (h / 2 - r);
      return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
    };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const p = (y * w + x) * 4, d = distance(x + .5, y + .5);
      let vx = 0, vy = 0, mask = 0;
      if (d <= 1 && d > -band) {
        const nx = distance(x + 1, y + .5) - distance(x, y + .5), ny = distance(x + .5, y + 1) - distance(x + .5, y);
        const len = Math.hypot(nx, ny) || 1;
        const t = clamp(-d / band, 0, 1);
        // A short convex lip, followed by a smooth return to flat glass.
        mask = 1 - t * t * (3 - 2 * t);
        const strength = rimOnly ? .49 * mask * (.22 + .78 * Math.min(t * 6, 1))
                                 : Math.pow(Math.cos(t * Math.PI / 2), 2) * .46;
        vx = nx / len * strength; vy = ny / len * strength;
      }
      // Sample inward at the outer edge, producing local magnification.
      image.data[p] = Math.round((.5 - vx) * 255);
      image.data[p + 1] = Math.round((.5 - vy) * 255);
      image.data[p + 2] = rimOnly ? Math.round(mask * 255) : 128; image.data[p + 3] = 255;
    }
    ctx.putImageData(image, 0, 0); return canvas.toDataURL('image/png');
  }
  function createFilter(rimOnly = false) {
    const id = `glass-lens-${++nextId}`;
    const svg = node('svg', { width: 0, height: 0, 'aria-hidden': 'true', focusable: 'false' });
    svg.style.cssText = 'position:absolute;width:0;height:0;pointer-events:none;overflow:hidden';
    const defs = node('defs'), filter = node('filter', { id, x: 0, y: 0, width: '100%', height: '100%', 'color-interpolation-filters': 'sRGB' });
    const map = node('feImage', { x: 0, y: 0, width: '100%', height: '100%', preserveAspectRatio: 'none', result: 'edge-map' });
    const displacement = node('feDisplacementMap', { in: 'SourceGraphic', in2: 'edge-map', scale: 20, xChannelSelector: 'R', yChannelSelector: 'G' });
    filter.append(map, displacement);
    if (rimOnly) {
      // Red/green carry offsets. Blue fades the refracted image into the real backdrop.
      displacement.setAttribute('result', 'bent');
      const alpha = node('feColorMatrix', { in: 'edge-map', result: 'rim', type: 'matrix',
        values: '0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 1 0 0' });
      filter.append(alpha, node('feGaussianBlur', { in: 'bent', stdDeviation: .55, result: 'soft' }),
        node('feComposite', { in: 'soft', in2: 'rim', operator: 'in' }));
    }
    defs.append(filter); svg.append(defs); document.body.append(svg);
    let dimensions = '';
    return {
      id,
      region(width, height) {
        filter.setAttribute('filterUnits', 'userSpaceOnUse');
        filter.setAttribute('primitiveUnits', 'userSpaceOnUse');
        // Extra input bounds let the curved edge sample beyond the visible lens.
        filter.setAttribute('x', -32); filter.setAttribute('y', -32);
        filter.setAttribute('width', width + 64); filter.setAttribute('height', height + 64);
        map.setAttribute('width', width); map.setAttribute('height', height);
      },
      update(width, height, radius = height / 2) {
        const key = `${Math.round(width)}:${Math.round(height)}:${Math.round(radius)}`;
        if (width < 1 || height < 1 || key === dimensions) return;
        dimensions = key;
        map.setAttribute('href', displacementMap(width, height, radius, rimOnly));
        displacement.setAttribute('scale', String(rimOnly ? Math.min(64, width * .56, height * .56) : Math.min(24, height * .3)));
      },
      dispose() { svg.remove(); }
    };
  }
  function attach(element) {
    let filter, enabled = false, lastWidth = 0, lastHeight = 0, lastRadius;
    return {
      resize(width, height, radius) {
        lastWidth = width; lastHeight = height; lastRadius = radius;
        if (enabled) filter.update(width, height, radius);
      },
      setEnabled(value) {
        enabled = !!value;
        if (enabled) {
          filter ||= createFilter();
          const bounds = element.getBoundingClientRect();
          filter.update(lastWidth || bounds.width, lastHeight || bounds.height, lastRadius);
          element.style.setProperty('--g-lens-filter', `url(#${filter.id})`);
        } else element.style.removeProperty('--g-lens-filter');
      },
      dispose() { filter?.dispose(); element.style.removeProperty('--g-lens-filter'); }
    };
  }
  // For a known, co-scrolling <img>. The decorative SVG paints only a narrow rim.
  function attachImage(element, source) {
    const svg = node('svg', { class: 'glass__refraction', 'aria-hidden': 'true', focusable: 'false',
      preserveAspectRatio: 'none' });
    const image = node('image', { preserveAspectRatio: 'none' });
    svg.append(image);
    let filter, enabled = false, radius = 0;
    function draw() {
      if (!enabled || !source.naturalWidth) { svg.remove(); return; }
      const width = element.clientWidth, height = element.clientHeight;
      const box = element.getBoundingClientRect(), picture = source.getBoundingClientRect();
      if (!width || !height || !picture.width || !picture.height) { svg.remove(); return; }
      // Use the optical center so a small hover tilt doesn't change the map's size.
      const dx = picture.left - (box.left + (box.width - width) / 2);
      const dy = picture.top - (box.top + (box.height - height) / 2);
      const cover = getComputedStyle(source).objectFit === 'cover';
      const scale = Math.max(picture.width / source.naturalWidth, picture.height / source.naturalHeight);
      const w = cover ? source.naturalWidth * scale : picture.width;
      const h = cover ? source.naturalHeight * scale : picture.height;
      filter ||= createFilter(true);
      filter.region(width, height);
      filter.update(width, height, Math.max(0, radius - element.clientLeft));
      svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
      image.setAttribute('x', dx + (picture.width - w) / 2);
      image.setAttribute('y', dy + (picture.height - h) / 2);
      image.setAttribute('width', w);
      image.setAttribute('height', h);
      const href = source.currentSrc || source.src;
      if (image.getAttribute('href') !== href) image.setAttribute('href', href);
      image.setAttribute('filter', `url(#${filter.id})`);
      if (!svg.parentNode) element.prepend(svg);
    }
    return {
      resize(width, height, nextRadius) { radius = nextRadius; if (enabled) draw(); },
      setEnabled(value) { enabled = !!value; draw(); },
      dispose() { enabled = false; svg.remove(); filter?.dispose(); }
    };
  }
  global.GlassLens = Object.freeze({ attach, attachImage, createFilter, displacementMap });
})(window);
