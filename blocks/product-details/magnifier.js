const ZOOM = 2.5;
const LENS_SIZE = 180;
const DESKTOP = window.matchMedia('(min-width: 900px) and (hover: hover) and (pointer: fine)');

// Area of the <img> actually painted, accounting for object-fit: contain letterboxing.
function paintedRect(img) {
  const box = img.getBoundingClientRect();
  const { naturalWidth: nw, naturalHeight: nh } = img;
  if (!nw || !nh) return null;
  const scale = Math.min(box.width / nw, box.height / nh);
  const width = nw * scale;
  const height = nh * scale;
  return {
    left: box.left + (box.width - width) / 2,
    top: box.top + (box.height - height) / 2,
    width,
    height,
  };
}

/**
 * Adds a hover magnifier lens to the main image of a ProductGallery container.
 * Delegated, so it keeps working when the dropin swaps images (variant change,
 * carousel navigation). Thumbnails and the fullscreen overlay are left alone.
 */
export default function initMagnifier(gallery) {
  let lens = null;
  let activeImg = null;

  const hide = () => {
    activeImg = null;
    if (lens) lens.hidden = true;
  };

  const getLens = () => {
    if (!lens) {
      lens = document.createElement('div');
      lens.className = 'product-details__magnifier';
      lens.setAttribute('aria-hidden', 'true');
      lens.hidden = true;
      document.body.append(lens);
    }
    return lens;
  };

  const targetImage = (el) => {
    const img = el.closest?.('.pdp-carousel__slide img');
    if (!img || img.closest('.pdp-overlay')) return null;
    return img;
  };

  gallery.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || !DESKTOP.matches) return hide();
    const img = targetImage(e.target);
    if (!img) return hide();

    const rect = paintedRect(img);
    const inside = rect
      && e.clientX >= rect.left && e.clientX <= rect.left + rect.width
      && e.clientY >= rect.top && e.clientY <= rect.top + rect.height;
    if (!inside) return hide();

    const el = getLens();
    if (activeImg !== img) {
      activeImg = img;
      el.style.backgroundImage = `url("${img.currentSrc || img.src}")`;
    }
    el.style.width = `${LENS_SIZE}px`;
    el.style.height = `${LENS_SIZE}px`;
    el.style.backgroundSize = `${rect.width * ZOOM}px ${rect.height * ZOOM}px`;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    el.style.backgroundPosition = `${LENS_SIZE / 2 - x * ZOOM}px ${LENS_SIZE / 2 - y * ZOOM}px`;
    el.style.transform = `translate(${e.clientX - LENS_SIZE / 2}px, ${e.clientY - LENS_SIZE / 2}px)`;
    el.hidden = false;
    return undefined;
  });

  gallery.addEventListener('pointerleave', hide);
  gallery.addEventListener('pointerdown', hide);
  window.addEventListener('scroll', hide, { passive: true });
}
