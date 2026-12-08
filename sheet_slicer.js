const stickerSheetFiles = ['sheet-1.png'];
const slicedStickerCache = [];
let sheetsLoaded = false;

function isPaperBg(r, g, b, a) {
  if (a < 25) return true;
  // Matches the warm beige paper background while preserving crisp white die-cut borders
  const isWarmBeige = (r > 195 && r < 245) && (g > 180 && g < 235) && (b > 155 && b < 215) && (r - b > 12);
  return isWarmBeige;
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

      const d = ctx.getImageData(0, 0, w, h).data;
      const isBg = (i) => isPaperBg(d[i], d[i + 1], d[i + 2], d[i + 3]);
      const visited = new Uint8Array(w * h);
      const boxes = [];

      for (let y = 4; y < h - 4; y += 2) {
        for (let x = 4; x < w - 4; x += 2) {
          const idx = y * w + x;
          if (visited[idx] || isBg(idx * 4)) continue;

          let minX = x, maxX = x, minY = y, maxY = y, count = 0;
          const stack = [[x, y]];
          visited[idx] = 1;

          while (stack.length) {
            const [cx, cy] = stack.pop();
            count++;
            if (cx < minX) minX = cx; if (cx > maxX) maxX = cx;
            if (cy < minY) minY = cy; if (cy > maxY) maxY = cy;

            for (const [dx, dy] of [[3,0],[-3,0],[0,3],[0,-3]]) {
              const nx = cx + dx, ny = cy + dy;
              if (nx < 2 || ny < 2 || nx >= w - 2 || ny >= h - 2) continue;
              const nIdx = ny * w + nx;
              if (visited[nIdx]) continue;
              visited[nIdx] = 1;
              if (!isBg(nIdx * 4)) stack.push([nx, ny]);
            }
          }
          const bw = maxX - minX, bh = maxY - minY;
          // Filters out tiny scattered leaves/dots while keeping banners, books, socks & scenes
          if (count > 120 && bw > 32 && bh > 24 && bw < w * 0.75 && bh < h * 0.75) {
            boxes.push({ x: Math.max(0, minX - 2), y: Math.max(0, minY - 2), w: Math.min(w, maxX + 4) - Math.max(0, minX - 2), h: Math.min(h, maxY + 4) - Math.max(0, minY - 2) });
          }
        }
      }

      resolve(boxes.map(b => {
        const sc = document.createElement('canvas');
        sc.width = b.w; sc.height = b.h;
        const sctx = sc.getContext('2d');
        const sub = ctx.getImageData(b.x, b.y, b.w, b.h);
        for (let i = 0; i < sub.data.length; i += 4) {
          if (isPaperBg(sub.data[i], sub.data[i + 1], sub.data[i + 2], sub.data[i + 3])) sub.data[i + 3] = 0;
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
  if (sheetsLoaded || !stickerSheetFiles.length) return;
  sheetsLoaded = true;
  for (const file of stickerSheetFiles) slicedStickerCache.push(...(await sliceStickerSheet('assets/stickers/' + file)));
  const grid = document.querySelector('#stickerDrawer .sticker-grid');
  if (grid && slicedStickerCache.length) {
    grid.insertAdjacentHTML('beforeend', slicedStickerCache.map(uri =>
      `<div class="sticker-thumb" onclick="addImgSticker('${uri}')"><img src="${uri}" style="max-width:56px;max-height:56px;" /></div>`
    ).join(''));
  }
}
