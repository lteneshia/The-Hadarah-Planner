// Add all 25+ sheet filenames inside assets/stickers/ here:
const stickerSheetFiles = ['sheet-1.png'];

const sheetCache = {};
let activeStickerPack = 'builtin';
let activeStickerFilter = 'all';

function isOuterBg(r, g, b, a, bg) {
  if (a < 25) return true;
  return (Math.abs(r - bg.r) + Math.abs(g - bg.g) + Math.abs(b - bg.b)) < 58;
}

function classifySticker(sub, w, h) {
  let teal = 0, orange = 0, gold = 0;
  for (let i = 0; i < sub.data.length; i += 16) {
    if (sub.data[i + 3] < 128) continue;
    const r = sub.data[i], g = sub.data[i + 1], b = sub.data[i + 2];
    if (b > r + 10 || (g > r + 8 && b > 80)) teal++;
    else if (r > b + 45 && g < r * 0.72) orange++;
    else if (r > 175 && g > 140) gold++;
  }
  const color = (teal >= orange && teal >= gold) ? 'teal' : (orange >= gold ? 'orange' : 'gold');
  const shape = (w > h * 1.65) ? 'banner' : 'icon';
  return { color, shape };
}

function sliceStickerSheet(file) {
  if (sheetCache[file]) return Promise.resolve(sheetCache[file]);
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const scale = Math.min(1, 950 / Math.max(img.width, img.height));
      const w = Math.round(img.width * scale), h = Math.round(img.height * scale);
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);

      const d = ctx.getImageData(0, 0, w, h).data;
      const bg = { r: d[0], g: d[1], b: d[2] };
      const bgMask = new Uint8Array(w * h);
      const q = [];

      for (let x = 0; x < w; x++) q.push(x, (h - 1) * w + x);
      for (let y = 0; y < h; y++) q.push(y * w, y * w + (w - 1));
      q.forEach(idx => { const p = idx * 4; if (isOuterBg(d[p], d[p+1], d[p+2], d[p+3], bg)) bgMask[idx] = 1; });

      while (q.length) {
        const idx = q.pop();
        const x = idx % w, y = (idx - x) / w;
        for (const [nx, ny] of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]]) {
          if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
          const nIdx = ny * w + nx;
          if (!bgMask[nIdx] && isOuterBg(d[nIdx*4], d[nIdx*4+1], d[nIdx*4+2], d[nIdx*4+3], bg)) {
            bgMask[nIdx] = 1; q.push(nIdx);
          }
        }
      }

      const visited = new Uint8Array(w * h);
      const items = [];
      for (let y = 2; y < h - 2; y += 2) {
        for (let x = 2; x < w - 2; x += 2) {
          const idx = y * w + x;
          if (visited[idx] || bgMask[idx]) continue;
          let minX = x, maxX = x, minY = y, maxY = y, count = 0;
          const stack = [[x, y]];
          visited[idx] = 1;
          while (stack.length) {
            const [cx, cy] = stack.pop();
            count++;
            if (cx < minX) minX = cx; if (cx > maxX) maxX = cx;
            if (cy < minY) minY = cy; if (cy > maxY) maxY = cy;
            for (const [dx, dy] of [[2,0],[-2,0],[0,2],[0,-2]]) {
              const nx = cx + dx, ny = cy + dy;
              if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
              const nIdx = ny * w + nx;
              if (!visited[nIdx] && !bgMask[nIdx]) { visited[nIdx] = 1; stack.push([nx, ny]); }
            }
          }
          if (count > 85 && (maxX - minX) > 22 && (maxY - minY) > 22) {
            const bx = Math.max(0, minX - 1), by = Math.max(0, minY - 1);
            const bw = Math.min(w, maxX + 2) - bx, bh = Math.min(h, maxY + 2) - by;
            const sc = document.createElement('canvas');
            sc.width = bw; sc.height = bh;
            const sub = ctx.getImageData(bx, by, bw, bh);
            for (let py = 0; py < bh; py++) {
              for (let px = 0; px < bw; px++) {
                const gy = by + py, gx = bx + px;
                const p4 = (py * bw + px) * 4;
                if (bgMask[gy * w + gx]) sub.data[p4 + 3] = 0;
                else if ((gy > 0 && bgMask[(gy-1)*w+gx]) || (gy < h-1 && bgMask[(gy+1)*w+gx]) || (gx > 0 && bgMask[gy*w+gx-1]) || (gx < w-1 && bgMask[gy*w+gx+1])) {
                  sub.data[p4 + 3] = Math.round(sub.data[p4 + 3] * 0.45); // 1px smooth anti-alias edge
                }
              }
            }
            sc.getContext('2d').putImageData(sub, 0, 0);
            const meta = classifySticker(sub, bw, bh);
            items.push({ id: `${file}#${items.length}`, file, box: { x: bx, y: by, w: bw, h: bh }, uri: sc.toDataURL('image/png'), ...meta });
          }
        }
      }
      sheetCache[file] = items;
      resolve(items);
    };
    img.onerror = () => resolve([]);
    img.src = 'assets/stickers/' + file;
  });
}
