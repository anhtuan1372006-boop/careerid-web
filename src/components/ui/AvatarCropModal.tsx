import React, { useCallback, useState } from 'react';
import Cropper, { type Area } from 'react-easy-crop';
import { Modal } from './Modal';

interface AvatarCropModalProps {
  open: boolean;
  imageSrc: string | null;
  onClose: () => void;
  onCropped: (dataUrl: string) => void;
}

async function createCroppedDataUrl(imageSrc: string, pixelCrop: Area): Promise<string> {
  const image = await new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.addEventListener('load', () => resolve(img));
    img.addEventListener('error', (err) => reject(err));
    img.src = imageSrc;
  });

  const canvas = document.createElement('canvas');
  const size = 400;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas context unavailable');

  ctx.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    size,
    size,
  );
  return canvas.toDataURL('image/webp', 0.9);
}

export const AvatarCropModal: React.FC<AvatarCropModalProps> = ({
  open,
  imageSrc,
  onClose,
  onCropped,
}) => {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [saving, setSaving] = useState(false);

  const onCropComplete = useCallback((_: Area, areaPixels: Area) => {
    setCroppedAreaPixels(areaPixels);
  }, []);

  const handleSave = async () => {
    if (!imageSrc || !croppedAreaPixels) return;
    setSaving(true);
    try {
      const dataUrl = await createCroppedDataUrl(imageSrc, croppedAreaPixels);
      onCropped(dataUrl);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Cắt ảnh đại diện" maxWidthClass="max-w-md">
      <div className="relative h-[300px] w-full overflow-hidden rounded-[14px] bg-ink">
        {imageSrc && (
          <Cropper
            image={imageSrc}
            crop={crop}
            zoom={zoom}
            aspect={1}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={onCropComplete}
          />
        )}
      </div>
      <div className="mt-4 flex items-center gap-3">
        <span className="text-[13px] font-medium text-ink-muted">Thu phóng</span>
        <input
          type="range"
          min={1}
          max={3}
          step={0.05}
          value={zoom}
          onChange={(e) => setZoom(Number(e.target.value))}
          className="flex-1 accent-brand-orange"
          aria-label="Mức thu phóng ảnh"
        />
      </div>
      <div className="mt-5 flex justify-end gap-3">
        <button type="button" onClick={onClose} className="btn-outline-ink px-4 py-2 text-[15px]">
          Hủy
        </button>
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="btn-primary px-5 py-2 text-[15px]"
        >
          {saving ? 'Đang cắt…' : 'Lưu ảnh'}
        </button>
      </div>
    </Modal>
  );
};
