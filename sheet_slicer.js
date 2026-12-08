const stickerSheetFiles = ['sheet-1.png'];
const slicedStickerCache = [];
let sheetsLoaded = false;
let sheetsLoading = false;

function isOuterBg(r, g, b, a, bg) {
  if (a < 25) return true;
  const dist = Math.abs(r - bg.r) + Math.abs(g - bg.g) + Math.abs(b - bg.b);
  return dist < 48;
}

function sliceStickerSheet(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const scale = Math.min(1, 1000 / Math.max(img.width, img.height));
      const w = Math.round(img.width * scale), h = Math.round(img.height * scale);
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);

      const imgData = ctx.getImageData(0, 0, w, h);
      const d = imgData.data;
      const bg = { r: d[0], g: d[1], b: d[2] };
      const bgMask = new Uint8Array(w * h);
      const q = [];

      // Flood-fill ONLY from outer sheet edges so interior cream pages/roses stay intact!
      for (let x = 0; x < w; x++) { q.push(x, (h - 1) * w + x); }
      for (let y = 0; y < h; y++) { q.push(y * w, y * w + (w - 1)); }
      q.forEach(idx => { const p = idx * 4; if (isOuterBg(d[p], d[p+1], d[p+2], d[p+3], bg)) bgMask[idx] = 1; });

      while (q.length) {
        const idx = q.pop();
        const x = idx % w, y = (idx - x) / w;
        for (const [nx, ny] of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]]) {
          if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
          const nIdx = ny * w + nx;
          if (bgMask[nIdx]) continue;
          const p = nIdx * 4;
          if (isOuterBg(d[p], d[p+1], d[p+2], d[p+3], bg)) { bgMask[nIdx] = 1; q.push(nIdx); }
        }
      }

      const visited = new Uint8Array(w * h);
      const boxes = [];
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
              if (visited[nIdx] || bgMask[nIdx]) continue;
              visited[nIdx] = 1;
              stack.push([nx, ny]);
            }
          }
          if (count > 80 && (maxX - minX) > 22 && (maxY - minY) > 22) {
            boxes.push({ x: Math.max(0, minX - 2), y: Math.max(0, minY - 2), w: Math.min(w, maxX + 4) - Math.max(0, minX - 2), h: Math.min(h, maxY + 4) - Math.max(0, minY - 2) });
          }
        }
      }

      resolve(boxes.map(b => {
        const sc = document.createElement('canvas');
        sc.width = b.w; sc.height = b.h;
        const sctx = sc.getContext('2d');
        const sub = ctx.getImageData(b.x, b.y, b.w, b.h);
        for (let py = 0; py < b.h; py++) {
          for (let px = 0; px < b.w; px++) {
            if (bgMask[(b.y + py) * w + (b.x + px)]) sub.data[(py * b.w + px) * 4 + 3] = 0;
          }
        }
        sctx.putImageData(sub, 0, 0);
        return sc.toDataURL('image/png');
      }));
    };
    img.onerror = () => resolve([]);
    img.src = src;
  });
}

async function loadAllStickerSheets() {
  if (sheetsLoaded || sheetsLoading || !stickerSheetFiles.length) return;
  sheetsLoading = true;
  for (const file of stickerSheetFiles) slicedStickerCache.push(...(await sliceStickerSheet('assets/stickers/' + file)));
  sheetsLoaded = true;
  sheetsLoading = false;
  const grid = document.querySelector('#stickerDrawer .sticker-grid');
  if (grid && slicedStickerCache.length) {
    grid.insertAdjacentHTML('beforeend', slicedStickerCache.map(uri =>
      `<div class="sticker-thumb" onclick="addImgSticker('${uri}')"><img src="${uri}" style="max-width:56px;max-height:56px;" /></div>`
    ).join(''));
  }
}
