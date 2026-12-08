const stickerSheetFiles = ['sheet-1.png'];
const slicedStickerCache = [];
let sheetsLoaded = false;

function colorDiff(r, g, b, bg) {
  return Math.abs(r - bg.r) + Math.abs(g - bg.g) + Math.abs(b - bg.b);
}

function detectBgProfile(d, w, h) {
  const pts = [[2, 2], [w - 3, 2], [2, h - 3], [w - 3, h - 3], [Math.floor(w / 2), 2]];
  let r = 0, g = 0, b = 0;
  pts.forEach(([x, y]) => { const i = (y * w + x) * 4; r += d[i]; g += d[i + 1]; b += d[i + 2]; });
  const bg = { r: r / pts.length, g: g / pts.length, b: b / pts.length };
  let spread = 0;
  pts.forEach(([x, y]) => { const i = (y * w + x) * 4; spread = Math.max(spread, colorDiff(d[i], d[i + 1], d[i + 2], bg)); });
  return { bg, tol: Math.min(115, Math.max(55, spread + 42)) };
}

function sliceStickerSheet(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const scale = Math.min(1, 900 / Math.max(img.width, img.height));
      const w = Math.round(img.width * scale), h = Math.round(img.height * scale);
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);

      const d = ctx.getImageData(0, 0, w, h).data;
      const { bg, tol } = detectBgProfile(d, w, h);
      const isBg = (i) => d[i + 3] < 25 || colorDiff(d[i], d[i + 1], d[i + 2], bg) <= tol;
      const visited = new Uint8Array(w * h);
      const boxes = [];

      for (let y = 2; y < h - 2; y += 2) {
        for (let x = 2; x < w - 2; x += 2) {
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

            for (const [dx, dy] of [[4,0],[-4,0],[0,4],[0,-4]]) {
              const nx = cx + dx, ny = cy + dy;
              if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
              const nIdx = ny * w + nx;
              if (visited[nIdx]) continue;
              visited[nIdx] = 1;
              if (!isBg(nIdx * 4)) stack.push([nx, ny]);
            }
          }
          const bw = maxX - minX, bh = maxY - minY;
          if (count > 25 && bw > 16 && bh > 16 && bw < w * 0.75 && bh < h * 0.75) {
            boxes.push({ x: Math.max(0, minX - 4), y: Math.max(0, minY - 4), w: Math.min(w, maxX + 8) - Math.max(0, minX - 4), h: Math.min(h, maxY + 8) - Math.max(0, minY - 4) });
          }
        }
      }

      resolve(boxes.map(b => {
        const sc = document.createElement('canvas');
        sc.width = b.w; sc.height = b.h;
        const sctx = sc.getContext('2d');
        const sub = ctx.getImageData(b.x, b.y, b.w, b.h);
        for (let i = 0; i < sub.data.length; i += 4) {
          if (sub.data[i + 3] < 25 || colorDiff(sub.data[i], sub.data[i + 1], sub.data[i + 2], bg) <= tol) sub.data[i + 3] = 0;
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
