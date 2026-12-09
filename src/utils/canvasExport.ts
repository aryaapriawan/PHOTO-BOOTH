import { PhotoboothPhoto, PhotoboothFrame, PhotoboothLayout, PlacedSticker, PhotoboothFilter } from '../types/photobooth';
import type { ArtFrameSlot } from '../components/photobooth/PhotoboothFrames';
import {
  GRUNGE_POLAROID_SLOTS,
  GRUNGE_FILM_SLOTS,
  Y2K_SCREEN_SLOT,
} from '../components/photobooth/PhotoboothFrames';

interface ExportStripOptions {
  photos: PhotoboothPhoto[];
  layout: PhotoboothLayout;
  frame: PhotoboothFrame;
  filter: PhotoboothFilter;
  coupleLeftName: string;
  coupleRightName: string;
  caption: string;
  dateString: string;
  stickers: PlacedSticker[];
  instagramHandle?: string;
  instagramLocation?: string;
}

export const exportPhotostripToCanvas = async ({
  photos,
  layout,
  frame,
  filter,
  coupleLeftName,
  coupleRightName,
  caption,
  dateString,
  stickers,
  instagramHandle,
  instagramLocation,
}: ExportStripOptions): Promise<string> => {
  const isInstagram = frame.id === 'instagram_post';

  // Determine row count based on layout
  const rowCount = layout === '4-pose' ? 4 : layout === '3-pose' ? 3 : 2;
  const activePhotos = photos.slice(0, rowCount);

  // Illustrated frames: composite photos onto the artwork itself so the HD
  // download matches exactly what is shown in the live preview.
  if (frame.patternType === 'y2k_music' || frame.patternType === 'grunge_scrapbook') {
    return exportArtFrameToCanvas({
      photos,
      frame,
      filter,
      caption,
      dateString,
      stickers,
    });
  }

  // High-resolution canvas dimensions
  const canvasWidth = 900;
  const paddingX = isInstagram ? 40 : 45;
  const headerHeight = isInstagram ? 210 : 110;
  const gap = isInstagram ? 16 : 20;

  // Each photo slot dimensions (2 columns)
  const availableWidth = canvasWidth - paddingX * 2 - gap;
  const photoWidth = availableWidth / 2;
  const photoHeight = photoWidth * 0.78; // ~4:3 aspect ratio
  const fullWidth = availableWidth + gap;
  const singleRowHeight = fullWidth * 0.75; // 4:3 aspect ratio for full-width photo

  const rowHeights = Array.from({ length: rowCount }, (_, i) => {
    const p = activePhotos[i];
    return Boolean(p?.leftImage && !p?.rightImage) ? singleRowHeight : photoHeight;
  });

  const photosTotalHeight = rowHeights.reduce((sum, h) => sum + h, 0) + Math.max(0, rowCount - 1) * gap;
  const footerHeight = isInstagram ? 340 : 180;
  const canvasHeight = headerHeight + photosTotalHeight + footerHeight;

  const canvas = document.createElement('canvas');
  canvas.width = canvasWidth;
  canvas.height = canvasHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get canvas context');

  // 1. Draw Frame Background
  ctx.fillStyle = isInstagram ? '#ffffff' : frame.bgColor;
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  // Optional subtle background pattern for other frames
  if (!isInstagram) {
    if (frame.patternType === 'grain') {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.03)';
      for (let x = 0; x < canvasWidth; x += 4) {
        for (let y = 0; y < canvasHeight; y += 4) {
          if ((x + y) % 8 === 0) ctx.fillRect(x, y, 2, 2);
        }
      }
    } else if (frame.patternType === 'floral') {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
      for (let x = 30; x < canvasWidth; x += 80) {
        for (let y = 30; y < canvasHeight; y += 80) {
          ctx.beginPath();
          ctx.arc(x, y, 12, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (frame.patternType === 'stars') {
      ctx.fillStyle = 'rgba(253, 224, 71, 0.25)';
      for (let x = 40; x < canvasWidth; x += 90) {
        for (let y = 40; y < canvasHeight; y += 95) {
          ctx.beginPath();
          ctx.arc(x + ((y % 180) === 40 ? 25 : 0), y, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }

  // 2. Draw Header
  if (isInstagram) {
    // 2A. Top Instagram Gradient Bar
    const topBarHeight = 95;
    const grad = ctx.createLinearGradient(0, 0, canvasWidth, 0);
    grad.addColorStop(0, '#833ab4');
    grad.addColorStop(0.5, '#fd1d1d');
    grad.addColorStop(1, '#fcb045');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvasWidth, topBarHeight);

    // Left Camera Icon
    drawCameraIcon(ctx, 65, 48, 36, '#ffffff');

    // Instagram Logo Script
    ctx.fillStyle = '#ffffff';
    ctx.font = 'italic bold 44px "Brush Script MT", "Dancing Script", "Caveat", "Segoe Script", cursive, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Instagram', canvasWidth / 2, 52);

    // Right Direct Message Icon
    drawPaperPlane(ctx, canvasWidth - 65, 48, 30, '#ffffff');

    // 2B. Profile Section
    const profileCenterY = 152;

    // Story Avatar
    drawStoryAvatar(ctx, 75, profileCenterY, 32);

    // Username & Verified Badge
    const userHandle = instagramHandle?.trim() || 'our.little.universe';
    const locationText = instagramLocation?.trim() || 'Indonesia';
    ctx.fillStyle = '#262626';
    ctx.font = 'bold 26px "DM Sans", -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(userHandle, 125, profileCenterY - 4);

    const handleWidth = ctx.measureText(userHandle).width;
    // Blue checkmark circle
    drawVerifiedBadge(ctx, 125 + handleWidth + 14, profileCenterY - 12, 10);

    // Location
    ctx.font = '500 20px "DM Sans", -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillStyle = '#737373';
    ctx.fillText(`📍 ${locationText}`, 125, profileCenterY + 22);

    // Three dots options
    ctx.fillStyle = '#737373';
    ctx.font = 'bold 30px "DM Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('•••', canvasWidth - 65, profileCenterY);
  } else {
    // Classic Header Couple Names
    ctx.fillStyle = frame.textColor;
    ctx.font = 'bold 34px "DM Sans", sans-serif';
    ctx.textBaseline = 'middle';

    // Left Name
    ctx.textAlign = 'center';
    const leftCenterX = paddingX + photoWidth / 2;
    ctx.fillText(coupleLeftName || 'Arya', leftCenterX, headerHeight / 2 + 10);

    // Right Name
    const rightCenterX = paddingX + photoWidth + gap + photoWidth / 2;
    ctx.fillText(coupleRightName || 'Puput', rightCenterX, headerHeight / 2 + 10);
  }

  // 3. Draw Photos
  const helperLoadImage = (src: string): Promise<HTMLImageElement> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
  };

  // Subtle cutout container border for Instagram style
  if (isInstagram) {
    ctx.save();
    ctx.fillStyle = '#f8f9fa';
    roundRect(ctx, paddingX - 8, headerHeight - 6, availableWidth + gap + 16, photosTotalHeight + 12, 12);
    ctx.fill();
    ctx.strokeStyle = '#e9ecef';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }

  let currentY = headerHeight;
  for (let i = 0; i < rowCount; i++) {
    const photo = activePhotos[i];
    const topY = currentY;
    const rowHeight = rowHeights[i];
    currentY += rowHeight + gap;
    const isSingleTogetherPhoto = Boolean(photo?.leftImage && !photo?.rightImage);

    if (isSingleTogetherPhoto) {
      try {
        const singleImg = await helperLoadImage(photo!.leftImage);
        ctx.save();
        ctx.filter = filter.cssFilter;
        roundRect(ctx, paddingX, topY, fullWidth, rowHeight, 10);
        ctx.clip();
        drawCoverImage(ctx, singleImg, paddingX, topY, fullWidth, rowHeight);
        ctx.restore();
      } catch (e) {
        drawEmptySlot(ctx, paddingX, topY, fullWidth, rowHeight, 'Bersama');
      }
      continue;
    }

    // Left photo slot
    const leftX = paddingX;
    if (photo?.leftImage) {
      try {
        const leftImg = await helperLoadImage(photo.leftImage);
        ctx.save();
        ctx.filter = filter.cssFilter;
        // Rounded clip for slot
        roundRect(ctx, leftX, topY, photoWidth, photoHeight, 8);
        ctx.clip();
        drawCoverImage(ctx, leftImg, leftX, topY, photoWidth, photoHeight);
        ctx.restore();
      } catch (e) {
        drawEmptySlot(ctx, leftX, topY, photoWidth, photoHeight, coupleLeftName);
      }
    } else {
      drawEmptySlot(ctx, leftX, topY, photoWidth, photoHeight, coupleLeftName);
    }

    // Right photo slot
    const rightX = paddingX + photoWidth + gap;
    if (photo?.rightImage) {
      try {
        const rightImg = await helperLoadImage(photo.rightImage);
        ctx.save();
        ctx.filter = filter.cssFilter;
        roundRect(ctx, rightX, topY, photoWidth, photoHeight, 8);
        ctx.clip();
        drawCoverImage(ctx, rightImg, rightX, topY, photoWidth, photoHeight);
        ctx.restore();
      } catch (e) {
        drawEmptySlot(ctx, rightX, topY, photoWidth, photoHeight, coupleRightName);
      }
    } else {
      drawEmptySlot(ctx, rightX, topY, photoWidth, photoHeight, coupleRightName);
    }
  }

  // 4. Draw Placed Stickers
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  for (const st of stickers) {
    ctx.save();
    const stX = (st.xPercent / 100) * canvasWidth;
    const stY = (st.yPercent / 100) * canvasHeight;
    ctx.translate(stX, stY);
    ctx.rotate((st.rotation * Math.PI) / 180);
    ctx.font = `${st.size * 2.2}px serif`;
    ctx.fillText(st.emoji, 0, 0);
    ctx.restore();
  }

  // 5. Draw Footer
  if (isInstagram) {
    const photosEndY = headerHeight + photosTotalHeight;

    // 5A. Instagram Action Bar (Heart, Comment, Send, Bookmark)
    const actionY = photosEndY + 40;
    // Red Heart
    drawHeart(ctx, paddingX + 16, actionY, 32, '#ed4956');
    // Comment bubble
    drawCommentBubble(ctx, paddingX + 75, actionY, 28);
    // Send plane
    drawPaperPlane(ctx, paddingX + 135, actionY, 28, '#262626');
    // Bookmark
    drawBookmark(ctx, canvasWidth - paddingX - 16, actionY, 24, 30);

    // 5B. Likes Row
    const likesY = photosEndY + 92;
    ctx.font = 'bold 24px "DM Sans", -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillStyle = '#262626';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('Disukai oleh 1.625.067 lainnya', paddingX, likesY);

    // 5C. Caption Row
    const userHandle = instagramHandle?.trim() || 'our.little.universe';
    const captionY = photosEndY + 134;

    ctx.font = 'bold 23px "DM Sans", -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText(userHandle, paddingX, captionY);
    const handleW = ctx.measureText(userHandle).width;

    ctx.font = 'normal 23px "DM Sans", -apple-system, BlinkMacSystemFont, sans-serif';
    const postCaption = caption ? `"${caption}"` : 'Meski berjarak, senyummu selalu hadir di setiap frame cinta kita ✨';
    ctx.fillText(` ${postCaption}`, paddingX + handleW, captionY);

    // 5D. Hashtags
    const hashtagsY = photosEndY + 172;
    ctx.font = '600 20px "DM Sans", -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillStyle = '#00376b';
    ctx.fillText(
      '#Photobooth #OurLittleUniverse #Memories #Instagood',
      paddingX,
      hashtagsY
    );

    // 5E. Time & Date
    const dateY = photosEndY + 208;
    ctx.font = 'bold 16px "DM Sans", -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillStyle = '#8e8e8e';
    ctx.fillText(`16 JAM YANG LALU • ${dateString}`, paddingX, dateY);

    // 5F. Bottom Instagram Navigation Bar
    const navBarY = canvasHeight - 85;
    ctx.save();
    ctx.strokeStyle = '#dbdbdb';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, navBarY);
    ctx.lineTo(canvasWidth, navBarY);
    ctx.stroke();

    drawInstagramNavBar(ctx, canvasWidth, navBarY + 42);
    ctx.restore();
  } else {
    // Classic Footer (Date & Watermark & Caption)
    const footerCenterY = headerHeight + photosTotalHeight + 65;

    // Date
    ctx.fillStyle = frame.textColor;
    ctx.font = 'bold 24px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(dateString, canvasWidth / 2, footerCenterY);

    // Brand Watermark
    ctx.font = 'bold 16px "DM Sans", sans-serif';
    ctx.fillStyle = frame.textColor;
    ctx.globalAlpha = 0.85;
    ctx.fillText('LDRPhotobooth • Our Little Universe ♡', canvasWidth / 2, footerCenterY + 28);
    ctx.globalAlpha = 1.0;

    // Caption underneath
    if (caption) {
      ctx.font = 'italic bold 28px "Caveat", cursive, sans-serif';
      ctx.fillStyle = frame.textColor;
      ctx.fillText(`"${caption}"`, canvasWidth / 2, footerCenterY + 70);
    }
  }

  return canvas.toDataURL('image/png');
};

// ===================== ILLUSTRATED FRAME (ARTWORK) EXPORT =====================

const loadImageElement = (src: string): Promise<HTMLImageElement> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
};

const drawRotatedCover = (
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  centerX: number,
  centerY: number,
  w: number,
  h: number,
  rotateDeg: number,
  radius: number,
  filter: string
) => {
  ctx.save();
  ctx.translate(centerX, centerY);
  ctx.rotate((rotateDeg * Math.PI) / 180);
  roundRect(ctx, -w / 2, -h / 2, w, h, radius);
  ctx.clip();
  ctx.filter = filter || 'none';
  drawCoverImage(ctx, img, -w / 2, -h / 2, w, h);
  ctx.restore();
};

interface ArtFrameExportOptions {
  photos: PhotoboothPhoto[];
  frame: PhotoboothFrame;
  filter: PhotoboothFilter;
  caption: string;
  dateString: string;
  stickers: PlacedSticker[];
}

const exportArtFrameToCanvas = async ({
  photos,
  frame,
  filter,
  caption,
  dateString,
  stickers,
}: ArtFrameExportOptions): Promise<string> => {
  const isY2k = frame.patternType === 'y2k_music';
  const artworkSrc = isY2k ? '/frames/y2k-purple.jpg' : '/frames/grunge-film.jpg';
  const artwork = await loadImageElement(artworkSrc);

  const canvasWidth = 900;
  const pad = 34;
  const frameW = canvasWidth - pad * 2;
  const frameH = frameW * (artwork.height / artwork.width);
  const footerH = caption ? 230 : 170;
  const canvasHeight = Math.round(pad + frameH + footerH + pad);

  const canvas = document.createElement('canvas');
  canvas.width = canvasWidth;
  canvas.height = canvasHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get canvas context');

  ctx.fillStyle = frame.bgColor;
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);
  ctx.drawImage(artwork, pad, pad, frameW, frameH);

  const toRect = (slot: ArtFrameSlot) => ({
    cx: pad + ((slot.left + slot.width / 2) / 100) * frameW,
    cy: pad + ((slot.top + slot.height / 2) / 100) * frameH,
    w: (slot.width / 100) * frameW,
    h: (slot.height / 100) * frameH,
    rotate: slot.rotate ?? 0,
    radius: ((slot.radius ?? 0) * frameW) / 300,
  });

  const drawPhotoInSlot = async (src: string, slot: ArtFrameSlot) => {
    try {
      const img = await loadImageElement(src);
      const rect = toRect(slot);
      drawRotatedCover(ctx, img, rect.cx, rect.cy, rect.w, rect.h, rect.rotate, rect.radius, filter.cssFilter);
    } catch {
      // Ignore a broken photo and keep the rest of the strip intact.
    }
  };

  if (isY2k) {
    // Frame Y2K hanya memakai 1 foto di layar, menyesuaikan penuh.
    const screen = toRect(Y2K_SCREEN_SLOT);
    ctx.save();
    ctx.fillStyle = '#000000';
    roundRect(ctx, screen.cx - screen.w / 2, screen.cy - screen.h / 2, screen.w, screen.h, screen.radius);
    ctx.fill();
    ctx.restore();

    const photo = photos[0];
    const src = photo?.leftImage || photo?.rightImage;
    if (src) {
      try {
        const img = await loadImageElement(src);
        drawRotatedCover(ctx, img, screen.cx, screen.cy, screen.w, screen.h, 0, screen.radius, filter.cssFilter);
      } catch {
        // ignore
      }
    }
  } else {
    // Urutan tetap: polaroid atas -> polaroid bawah -> film 1..4.
    // 1 posisi = 1 foto, tanpa duplikasi. Jendela tanpa foto dibiarkan kosong.
    const sequentialPhotos = photos.slice(0, 6);
    const firstPolaroid = sequentialPhotos[0]?.leftImage || sequentialPhotos[0]?.rightImage;
    const secondPolaroid = sequentialPhotos[1]?.leftImage || sequentialPhotos[1]?.rightImage;
    if (firstPolaroid) await drawPhotoInSlot(firstPolaroid, GRUNGE_POLAROID_SLOTS[0]);
    if (secondPolaroid) await drawPhotoInSlot(secondPolaroid, GRUNGE_POLAROID_SLOTS[1]);

    for (let i = 0; i < GRUNGE_FILM_SLOTS.length; i++) {
      const photo = sequentialPhotos[GRUNGE_POLAROID_SLOTS.length + i];
      const src = photo?.leftImage || photo?.rightImage;
      if (src) await drawPhotoInSlot(src, GRUNGE_FILM_SLOTS[i]);
    }
  }

  // Stickers (positions are % of the whole card in the preview)
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const st of stickers) {
    ctx.save();
    ctx.translate((st.xPercent / 100) * canvasWidth, (st.yPercent / 100) * canvasHeight);
    ctx.rotate((st.rotation * Math.PI) / 180);
    ctx.font = `${st.size * (canvasWidth / 320)}px serif`;
    ctx.fillText(st.emoji, 0, 0);
    ctx.restore();
  }

  // Footer (date, watermark, caption) below the artwork
  const footerTop = pad + frameH;
  ctx.fillStyle = frame.textColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 30px "Courier New", monospace';
  ctx.fillText(dateString, canvasWidth / 2, footerTop + 62);

  ctx.font = 'bold 20px "DM Sans", sans-serif';
  ctx.globalAlpha = 0.8;
  ctx.fillText('LDRPHOTOBOOTH • OUR LITTLE UNIVERSE ♡', canvasWidth / 2, footerTop + 108);
  ctx.globalAlpha = 1;

  if (caption) {
    ctx.font = 'italic bold 46px "Caveat", cursive, sans-serif';
    ctx.fillText(`"${caption}"`, canvasWidth / 2, footerTop + 168);
  }

  return canvas.toDataURL('image/png');
};

// ===================== HELPER VECTOR DRAWING FUNCTIONS =====================

const drawStoryAvatar = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number
) => {
  ctx.save();
  // Outer gradient story ring
  const grad = ctx.createLinearGradient(x - radius, y + radius, x + radius, y - radius);
  grad.addColorStop(0, '#f09433');
  grad.addColorStop(0.5, '#dc2743');
  grad.addColorStop(1, '#bc1888');
  ctx.strokeStyle = grad;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.stroke();

  // White inner gap
  ctx.beginPath();
  ctx.arc(x, y, radius - 3.5, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();

  // Avatar circle
  ctx.beginPath();
  ctx.arc(x, y, radius - 6.5, 0, Math.PI * 2);
  ctx.fillStyle = '#FFF0ED';
  ctx.fill();

  // Center couple emoji
  ctx.font = '22px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('💑', x, y + 1);
  ctx.restore();
};

const drawVerifiedBadge = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number
) => {
  ctx.save();
  ctx.fillStyle = '#0095f6';
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();

  // Checkmark
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(x - radius * 0.45, y - radius * 0.05);
  ctx.lineTo(x - radius * 0.1, y + radius * 0.35);
  ctx.lineTo(x + radius * 0.45, y - radius * 0.35);
  ctx.stroke();
  ctx.restore();
};

const drawHeart = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  fillColor: string
) => {
  ctx.save();
  ctx.fillStyle = fillColor;
  ctx.beginPath();
  const d = size / 2;
  ctx.moveTo(x, y + d * 0.5);
  ctx.bezierCurveTo(x, y, x - d, y, x - d, y + d * 0.6);
  ctx.bezierCurveTo(x - d, y + d * 1.3, x, y + d * 1.6, x, y + d * 2);
  ctx.bezierCurveTo(x, y + d * 1.6, x + d, y + d * 1.3, x + d, y + d * 0.6);
  ctx.bezierCurveTo(x + d, y, x, y, x, y + d * 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
};

const drawCommentBubble = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number
) => {
  ctx.save();
  ctx.strokeStyle = '#262626';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const r = size / 2;
  ctx.beginPath();
  ctx.arc(x, y, r, 0.4, Math.PI * 1.85);
  ctx.lineTo(x - r * 0.9, y + r * 0.9);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
};

const drawPaperPlane = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string
) => {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const s = size / 2;
  ctx.beginPath();
  ctx.moveTo(x - s, y + s * 0.4);
  ctx.lineTo(x + s, y - s * 0.8);
  ctx.lineTo(x + s * 0.1, y + s * 0.9);
  ctx.lineTo(x - s * 0.1, y + s * 0.2);
  ctx.closePath();
  ctx.stroke();

  // Internal wing crease
  ctx.beginPath();
  ctx.moveTo(x - s * 0.1, y + s * 0.2);
  ctx.lineTo(x + s, y - s * 0.8);
  ctx.stroke();
  ctx.restore();
};

const drawBookmark = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
) => {
  ctx.save();
  ctx.strokeStyle = '#262626';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const halfW = w / 2;
  const halfH = h / 2;
  ctx.beginPath();
  ctx.moveTo(x - halfW, y - halfH);
  ctx.lineTo(x + halfW, y - halfH);
  ctx.lineTo(x + halfW, y + halfH);
  ctx.lineTo(x, y + halfH * 0.4);
  ctx.lineTo(x - halfW, y + halfH);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
};

const drawCameraIcon = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string
) => {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  roundRect(ctx, x - size / 2, y - size / 2.2, size, size * 0.9, 8);
  ctx.stroke();

  // Center lens
  ctx.beginPath();
  ctx.arc(x, y + size * 0.04, size * 0.24, 0, Math.PI * 2);
  ctx.stroke();

  // Flash dot
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x + size * 0.26, y - size * 0.2, size * 0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
};

const drawInstagramNavBar = (
  ctx: CanvasRenderingContext2D,
  totalWidth: number,
  centerY: number
) => {
  ctx.save();
  ctx.strokeStyle = '#262626';
  ctx.lineWidth = 2.8;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // 1. Home Icon
  const x1 = totalWidth * 0.12;
  ctx.beginPath();
  ctx.moveTo(x1 - 14, centerY + 2);
  ctx.lineTo(x1, centerY - 12);
  ctx.lineTo(x1 + 14, centerY + 2);
  ctx.lineTo(x1 + 14, centerY + 14);
  ctx.lineTo(x1 - 14, centerY + 14);
  ctx.closePath();
  ctx.stroke();

  // 2. Search Icon
  const x2 = totalWidth * 0.31;
  ctx.beginPath();
  ctx.arc(x2 - 3, centerY - 3, 10, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x2 + 4, centerY + 4);
  ctx.lineTo(x2 + 13, centerY + 13);
  ctx.stroke();

  // 3. Plus / Create Icon (Square with +)
  const x3 = totalWidth * 0.5;
  roundRect(ctx, x3 - 13, centerY - 13, 26, 26, 6);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x3, centerY - 6);
  ctx.lineTo(x3, centerY + 6);
  ctx.moveTo(x3 - 6, centerY);
  ctx.lineTo(x3 + 6, centerY);
  ctx.stroke();

  // 4. Heart Icon (Activity)
  const x4 = totalWidth * 0.69;
  ctx.save();
  ctx.lineWidth = 2.4;
  drawHeart(ctx, x4, centerY - 7, 24, 'transparent');
  ctx.stroke();
  ctx.restore();

  // 5. Profile Icon (User avatar circle)
  const x5 = totalWidth * 0.88;
  ctx.beginPath();
  ctx.arc(x5, centerY, 13, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x5, centerY - 3, 5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x5, centerY + 14, 9, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();

  ctx.restore();
};

const drawCoverImage = (
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number
) => {
  const imgRatio = img.width / img.height;
  const targetRatio = w / h;
  let sw = img.width;
  let sh = img.height;
  let sx = 0;
  let sy = 0;

  if (imgRatio > targetRatio) {
    sw = img.height * targetRatio;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / targetRatio;
    sy = (img.height - sh) / 2;
  }

  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
};

const drawEmptySlot = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  name: string
) => {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.fillStyle = '#4a4a4a';
  ctx.font = 'bold 20px "DM Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`Foto ${name || 'Pasangan'}`, x + w / 2, y + h / 2);
};

const roundRect = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) => {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
};

