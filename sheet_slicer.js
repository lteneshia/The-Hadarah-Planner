// List your full sticker sheet filenames inside assets/stickers/ here:
const stickerSheetFiles = ['sheet-1.png'];


const slicedStickerCache = [];
let sheetsLoaded = false;

function isBgPixel(r, g, b, a, bg) {
  if (a < 25) return true;
  const diff = Math.abs(r - bg.r) + Math.abs(g - bg.g) + Math.abs(b - bg.b);
  return diff < 58;
}

function sliceStickerSheet(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const maxDim = 900;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const w = Math.round(img.width * scale);
      const h = Math.round(img.height * scale);
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);

      const imgData = ctx.getImageData(0, 0, w, h);
      const d = imgData.data;
      const bg = { r: d[0], g: d[1], b: d[2] };
      const visited = new Uint8Array(w * h);
      const boxes = [];

      for (let y = 2; y < h - 2; y += 2) {
        for (let x = 2; x < w - 2; x += 2) {
          const idx = y * w + x;
          if (visited[idx]) continue;
          const p = idx * 4;
          if (isBgPixel(d[p], d[p + 1], d[p + 2], d[p + 3], bg)) continue;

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
              if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
              const nIdx = ny * w + nx;
              if (visited[nIdx]) continue;
              visited[nIdx] = 1;
              const np = nIdx * 4;
              if (!isBgPixel(d[np], d[np + 1], d[np + 2], d[np + 3], bg)) stack.push([nx, ny]);
            }
          }
          if (count > 25 && (maxX - minX) > 16 && (maxY - minY) > 16) {
            boxes.push({ x: Math.max(0, minX - 4), y: Math.max(0, minY - 4), w: Math.min(w, maxX + 8) - Math.max(0, minX - 4), h: Math.min(h, maxY + 8) - Math.max(0, minY - 4) });
          }
        }
      }

      const results = boxes.map(b => {
        const sc = document.createElement('canvas');
        sc.width = b.w; sc.height = b.h;
        const sctx = sc.getContext('2d');
        const sub = ctx.getImageData(b.x, b.y, b.w, b.h);
        for (let i = 0; i < sub.data.length; i += 4) {
          if (isBgPixel(sub.data[i], sub.data[i + 1], sub.data[i + 2], sub.data[i + 3], bg)) sub.data[i + 3] = 0;
        }
        sctx.putImageData(sub, 0, 0);
        return sc.toDataURL('image/png');
      });
      resolve(results);
    };
    img.onerror = () => resolve([]);
    img.src = src;
  });
}

async function loadAllStickerSheets() {
  if (sheetsLoaded || !stickerSheetFiles.length) return;
  sheetsLoaded = true;
  for (const file of stickerSheetFiles) {
    const items = await sliceStickerSheet('assets/stickers/' + file);
    slicedStickerCache.push(...items);
  }
  const grid = document.querySelector('#stickerDrawer .sticker-grid');
  if (grid && slicedStickerCache.length) {
    grid.insertAdjacentHTML('beforeend', slicedStickerCache.map(uri =>
      `<div class="sticker-thumb" onclick="addImgSticker('${uri}')"><img src="${uri}" style="max-width:56px;max-height:56px;" /></div>`
    ).join(''));
  }
}
