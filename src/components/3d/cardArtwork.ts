function getContrastColor(hex: string): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return "#1E1E24";
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.58 ? "#1E1E24" : "#FFFDF9";
}

function loadImg(url: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

export async function generateHandDrawnCardFrontDataUrl(opts: {
  cardColor: string;
  cardName: string;
  cardRole: string;
  accentColor: string;
  profilePhoto: string | null;
  personalLogo: string | null;
}): Promise<string> {
  const canvas = document.createElement("canvas");
  canvas.width = 720;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;
  const ink = getContrastColor(opts.cardColor);
  const muted = ink === "#1E1E24" ? "#5A5A66" : "#B8B8C6";

  ctx.fillStyle = opts.cardColor;
  ctx.fillRect(0, 0, 720, 1024);

  // Subtle paper dot grid
  ctx.fillStyle =
    ink === "#1E1E24" ? "rgba(30,30,36,0.06)" : "rgba(255,255,255,0.06)";
  for (let y = 40; y < 1000; y += 32) {
    for (let x = 40; x < 700; x += 32) {
      ctx.beginPath();
      ctx.arc(x, y, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Top accent bar
  ctx.fillStyle = opts.accentColor;
  ctx.fillRect(0, 0, 720, 26);

  // Logo or monogram
  const logoImg = opts.personalLogo ? await loadImg(opts.personalLogo) : null;
  if (logoImg) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(56, 130, 72, 72, 16);
    ctx.clip();
    ctx.drawImage(logoImg, 56, 130, 72, 72);
    ctx.restore();
  } else {
    ctx.fillStyle = opts.accentColor;
    ctx.beginPath();
    ctx.roundRect(56, 130, 72, 72, 16);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "800 30px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const initials = (opts.cardName || "YN")
      .split(" ")
      .map((w) => w[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
    ctx.fillText(initials, 92, 168);
  }

  ctx.textAlign = "right";
  ctx.fillStyle = muted;
  ctx.font = "600 18px monospace";
  ctx.fillText("ID // DIGITAL PLAYGROUND", 664, 152);
  ctx.fillStyle = opts.accentColor;
  ctx.font = "700 28px cursive";
  ctx.fillText("hand-crafted ✦", 664, 186);

  // Profile photo frame
  const photoX = 110;
  const photoY = 235;
  const photoW = 500;
  const photoH = 420;
  const profileImg = opts.profilePhoto
    ? await loadImg(opts.profilePhoto)
    : null;

  ctx.save();
  ctx.fillStyle = ink === "#1E1E24" ? "#EDE8DC" : "#24242E";
  ctx.beginPath();
  ctx.roundRect(photoX, photoY, photoW, photoH, 28);
  ctx.fill();

  if (profileImg) {
    ctx.beginPath();
    ctx.roundRect(photoX, photoY, photoW, photoH, 28);
    ctx.clip();
    const imgRatio = profileImg.width / profileImg.height;
    const boxRatio = photoW / photoH;
    let drawW = photoW;
    let drawH = photoH;
    let drawX = photoX;
    let drawY = photoY;
    if (imgRatio > boxRatio) {
      drawW = photoH * imgRatio;
      drawX = photoX - (drawW - photoW) / 2;
    } else {
      drawH = photoW / imgRatio;
      drawY = photoY - (drawH - photoH) / 2;
    }
    ctx.drawImage(profileImg, drawX, drawY, drawW, drawH);
  } else {
    ctx.strokeStyle = ink;
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(360, 390, 72, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(235, 580);
    ctx.quadraticCurveTo(360, 470, 485, 580);
    ctx.stroke();
  }
  ctx.restore();

  ctx.strokeStyle = ink;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(photoX, photoY, photoW, photoH, 28);
  ctx.stroke();

  // Name & Role
  ctx.textAlign = "left";
  ctx.fillStyle = ink;
  ctx.font = "800 50px sans-serif";
  ctx.fillText(opts.cardName || "Your Name", 56, 735, 608);

  ctx.strokeStyle = "#FF7A45";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(56, 764);
  ctx.quadraticCurveTo(220, 752, 380, 764);
  ctx.stroke();

  ctx.fillStyle = muted;
  ctx.font = "500 26px sans-serif";
  ctx.fillText(opts.cardRole || "Creative Developer", 56, 816, 460);

  ctx.fillStyle = opts.accentColor;
  ctx.font = "700 30px cursive";
  ctx.fillText("drag • throw • click to flip", 56, 946);

  // Decorative QR graphic
  const qrX = 540;
  const qrY = 835;
  const cell = 12;
  ctx.fillStyle = ink;
  const pattern = [
    [1, 1, 1, 0, 1, 1, 1, 1, 1],
    [1, 0, 1, 0, 0, 1, 1, 0, 1],
    [1, 1, 1, 0, 1, 0, 1, 1, 1],
    [0, 0, 0, 1, 0, 1, 0, 0, 0],
    [1, 0, 1, 1, 1, 0, 1, 0, 1],
    [0, 1, 0, 0, 1, 1, 0, 1, 0],
    [1, 1, 1, 0, 1, 0, 1, 1, 1],
    [1, 0, 1, 0, 0, 1, 0, 0, 1],
    [1, 1, 1, 0, 1, 1, 1, 0, 1],
  ];
  pattern.forEach((row, r) => {
    row.forEach((val, c) => {
      if (val) {
        ctx.fillRect(qrX + c * cell, qrY + r * cell, cell - 2, cell - 2);
      }
    });
  });

  return canvas.toDataURL("image/png");
}

export function generateHandDrawnCardBackDataUrl(opts: {
  cardColor: string;
  cardName: string;
  accentColor: string;
}): string {
  const canvas = document.createElement("canvas");
  canvas.width = 720;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;
  const ink = getContrastColor(opts.cardColor);

  ctx.fillStyle = opts.cardColor;
  ctx.fillRect(0, 0, 720, 1024);

  ctx.fillStyle = "#1E1E24";
  ctx.fillRect(0, 140, 720, 105);

  ctx.fillStyle = opts.accentColor;
  ctx.fillRect(0, 260, 720, 12);

  ctx.fillStyle = ink;
  ctx.font = "700 42px cursive";
  ctx.textAlign = "center";
  ctx.fillText("Hand-Drawn Digital Playground", 360, 500);

  ctx.font = "600 22px monospace";
  ctx.fillStyle = opts.accentColor;
  ctx.fillText(
    `ISSUED TO: ${(opts.cardName || "CREATOR").toUpperCase()}`,
    360,
    565
  );

  ctx.fillStyle = ink;
  let bx = 140;
  for (let i = 0; i < 38; i++) {
    const w = (i % 3) * 3 + 3;
    ctx.fillRect(bx, 780, w, 90);
    bx += w + ((i % 2) * 4 + 4);
  }

  return canvas.toDataURL("image/png");
}
