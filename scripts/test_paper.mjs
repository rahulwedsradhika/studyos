import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const html = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body, html { margin: 0; padding: 0; width: 100%; height: 100%; overflow: hidden; background: #fff; }
    canvas { display: block; width: 100vw; height: 100vh; }
  </style>
</head>
<body>
  <canvas id="paper"></canvas>
  <script>
    const canvas = document.getElementById('paper');
    const ctx = canvas.getContext('2d');
    const width = 1440;
    const height = 900;
    canvas.width = width;
    canvas.height = height;

    function renderCrumpledPaper(isDark = false) {
      // Base paper color
      ctx.fillStyle = isDark ? '#141517' : '#FDFCFA';
      ctx.fillRect(0, 0, width, height);

      // Generate random crease vertices (Delaunay/Voronoi style folds)
      const points = [];
      const numPoints = 85;
      
      // Deterministic PRNG
      let seed = 42;
      function random() {
        seed = (seed * 9301 + 49297) % 233280;
        return seed / 233280;
      }

      for (let i = 0; i < numPoints; i++) {
        points.push({
          x: random() * (width + 200) - 100,
          y: random() * (height + 200) - 100,
          z: (random() - 0.5) * 12 // crease height variation
        });
      }

      // Add border anchor points
      points.push({ x: 0, y: 0, z: 0 });
      points.push({ x: width, y: 0, z: 0 });
      points.push({ x: 0, y: height, z: 0 });
      points.push({ x: width, y: height, z: 0 });

      // Generate triangular facets
      // Simple Delaunay-like Delaunay triangulation or random triangles
      const triangles = [];
      for (let i = 0; i < points.length; i++) {
        for (let j = i + 1; j < points.length; j++) {
          const d = Math.hypot(points[i].x - points[j].x, points[i].y - points[j].y);
          if (d < 240 && d > 40) {
            for (let k = j + 1; k < points.length; k++) {
              const d2 = Math.hypot(points[j].x - points[k].x, points[j].y - points[k].y);
              const d3 = Math.hypot(points[i].x - points[k].x, points[i].y - points[k].y);
              if (d2 < 240 && d3 < 240) {
                triangles.push([points[i], points[j], points[k]]);
              }
            }
          }
        }
      }

      // Light vector (from top-left)
      const lx = -0.55;
      const ly = -0.7;
      const lz = 0.45;
      const lLen = Math.hypot(lx, ly, lz);

      // Draw each facet with subtle shading
      triangles.forEach(([p1, p2, p3]) => {
        // Normal vector of triangle
        const v1x = p2.x - p1.x;
        const v1y = p2.y - p1.y;
        const v1z = p2.z - p1.z;
        const v2x = p3.x - p1.x;
        const v2y = p3.y - p1.y;
        const v2z = p3.z - p1.z;

        let nx = v1y * v2z - v1z * v2y;
        let ny = v1z * v2x - v1x * v2z;
        let nz = v1x * v2y - v1y * v2x;
        const nLen = Math.hypot(nx, ny, nz) || 1;
        nx /= nLen;
        ny /= nLen;
        nz /= nLen;

        // Dot product with light
        const dot = (nx * lx + ny * ly + nz * lz) / lLen;
        
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.lineTo(p3.x, p3.y);
        ctx.closePath();

        if (!isDark) {
          if (dot > 0.05) {
            // Highlight
            const alpha = Math.min(0.12, (dot - 0.05) * 0.18);
            ctx.fillStyle = 'rgba(255, 255, 255, ' + alpha + ')';
          } else {
            // Shadow
            const alpha = Math.min(0.08, (-dot) * 0.14);
            ctx.fillStyle = 'rgba(28, 25, 23, ' + alpha + ')';
          }
        } else {
          if (dot > 0.05) {
            const alpha = Math.min(0.07, (dot - 0.05) * 0.12);
            ctx.fillStyle = 'rgba(255, 255, 255, ' + alpha + ')';
          } else {
            const alpha = Math.min(0.18, (-dot) * 0.25);
            ctx.fillStyle = 'rgba(0, 0, 0, ' + alpha + ')';
          }
        }
        ctx.fill();

        // Delicate crease line
        if (!isDark) {
          ctx.strokeStyle = 'rgba(30, 25, 20, 0.04)';
          ctx.lineWidth = 0.75;
        } else {
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
          ctx.lineWidth = 0.75;
        }
        ctx.stroke();
      });

      // Overlay paper grain
      const grainImg = ctx.createImageData(width, height);
      const data = grainImg.data;
      for (let i = 0; i < data.length; i += 4) {
        const n = (Math.random() - 0.5) * (isDark ? 14 : 10);
        data[i] = 128 + n;
        data[i+1] = 128 + n;
        data[i+2] = 128 + n;
        data[i+3] = isDark ? 8 : 12; // faint grain opacity
      }
      ctx.putImageData(grainImg, 0, 0);
    }

    renderCrumpledPaper(false);
  </script>
</body>
</html>
`;

async function test() {
  const browser = await puppeteer.launch({ executablePath: CHROME_PATH, headless: 'new' });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.setContent(html);
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: 'localhost_screenshots/test_crumpled_paper.png' });
  await browser.close();
  console.log('Saved test_crumpled_paper.png');
}

test();

