const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const svgCode = `
<svg width="1024" height="1024" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
  <rect width="1024" height="1024" fill="#367C7C" />
  <g transform="translate(192, 192) scale(26.666)">
    <path fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z"/>
    <path fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z"/>
    <path fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4"/>
    <path fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M17.599 6.5a3 3 0 0 0 .399-1.375"/>
    <path fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M6.002 5.125A3 3 0 0 0 6.401 6.5"/>
    <path fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M3.477 10.896a4 4 0 0 1 .585-.396"/>
    <path fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M19.938 10.5a4 4 0 0 1 .585.396"/>
    <path fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M6 18a4 4 0 0 1-1.967-.516"/>
    <path fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M19.967 17.484A4 4 0 0 1 18 18"/>
  </g>
</svg>
`;

// Create assets directory if not exists
const assetsDir = path.join(__dirname, 'assets');
if (!fs.existsSync(assetsDir)){
    fs.mkdirSync(assetsDir);
}

// Convert SVG to PNG buffer
async function createIcons() {
  const buffer = Buffer.from(svgCode);
  await sharp(buffer)
    .png()
    .toFile(path.join(assetsDir, 'icon.png'));

  const publicDir = path.join(__dirname, 'public');
  if (!fs.existsSync(publicDir)){
      fs.mkdirSync(publicDir);
  }

  // Create 192x192 for manifest
  await sharp(buffer)
    .resize(192, 192)
    .png()
    .toFile(path.join(publicDir, 'icon-192.png'));

  // Create 512x512 for manifest
  await sharp(buffer)
    .resize(512, 512)
    .png()
    .toFile(path.join(publicDir, 'icon-512.png'));

  console.log("Assets and public icons created!");
}

createIcons();
