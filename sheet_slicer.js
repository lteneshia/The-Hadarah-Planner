const stickerSheetFiles = ['sheet-1.png'];
const slicedStickerCache = [];
let sheetsLoaded = false;
let sheetsLoading = false;

function isPaperBg(r, g, b, a) {
  if (a < 25) return true;
  return (r > 195 && r < 245) && (g > 180 && g < 235) && (b > 155 && b < 215) && (r - b > 12);
}

function boxesOverlap(a, b) {
  return a.x < b.x + b.w - 2 && a.x + a.w - 2 > b.x &&
         a.y < b.y + b.h - 2 && a.y + a.h - 2 > b.y;
}

function mergeOverlappingBoxes(boxes) {
  let merged = [...boxes];
  let changed = true;
  while (changed) {
    changed = false;
    for (let i = 0; i < merged.length; i++) {
      for (let j = i + 1; j < merged.length; j++) {
        if (boxesOverlap(merged[i], merged[j])) {
          const x = Math.min(merged[i].x, merged[j].x);
          const y = Math.min(merged[i].y, merged[j].y);
          const r = Math.max(merged[i].x + merged[i].w, merged[j].x + merged[j].w);
          const b = Math.max(merged[i].y + merged[i].h, merged[j].y + merged[j].h);
          merged[i] = { x, y, w: r - x, h: b - y };
          merged.splice(j, 1);
          changed = true;
          break;
        }
      }
      if (changed) break;
    }
  }
  return merged;
}

function sliceStickerSheet(src) {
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
      const isBg = (i) => isPaperBg(d[i], d[i + 1], d[i + 2], d[i + 3]);
      const visited = new Uint8Array(w * h);
      const rawBoxes = [];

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
            for (const [dx, dy] of [[2,0],[-2,0],[0,2],[0,-2]]) {
              const nx = cx + dx, ny = cy + dy;
              if (nx < 2 || ny < 2 || nx >= w - 2 || ny >= h - 2) continue;
              const nIdx = ny * w + nx;
              if (visited[nIdx]) continue;
              visited[nIdx] = 1;
              if (!isBg(nIdx * 4)) stack.push([nx, ny]);
            }
          }
          const bw = maxX - minX, bh = maxY - minY;
          if (count > 140 && bw > 34 && bh > 26 && bw < w * 0.55 && bh < h * 0.55) {
            rawBoxes.push({ x: Math.max(0, minX - 2), y: Math.max(0, minY - 2), w: Math.min(w, maxX + 4) - Math.max(0, minX - 2), h: Math.min(h, maxY + 4) - Math.max(0, minY - 2) });
          }
        }
      }

      const finalBoxes = mergeOverlappingBoxes(rawBoxes).filter(b => b.w < w * 0.55 && b.h < h * 0.55);
      resolve(finalBoxes.map(b => {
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
