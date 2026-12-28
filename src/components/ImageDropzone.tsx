import React, { useState, useRef } from 'react';
import { Upload, Image as ImageIcon, X, CheckCircle2 } from 'lucide-react';
import { useConfirmDelete } from '../context/ConfirmDeleteContext';
import { useLanguage } from '../context/LanguageContext';

interface ImageDropzoneProps {
  label: string;
  sublabel?: string;
  value?: string;
  onChange: (base64OrUrl: string) => void;
  aspectRatio?: 'landscape' | 'square' | 'banner' | '16:9' | '1:1' | '21:9';
}

export const ImageDropzone: React.FC<ImageDropzoneProps> = ({
  label,
  sublabel,
  value,
  onChange,
  aspectRatio = 'landscape'
}) => {
  const { language } = useLanguage();
  const isEn = language === 'en';
  const resolvedSublabel =
    sublabel ||
    (isEn
      ? 'Drag & drop an image here or click to choose from your gallery or device files (JPG, PNG, WebP)'
      : 'Seret & lepas gambar di sini atau klik untuk pilih dari galeri atau fail peranti (JPG, PNG, WebP)');
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { confirmDelete } = useConfirmDelete();

  const MAX_DATA_URL_LENGTH = 780000;

  const compressDataUrlIfNeeded = (dataUrl: string, onDone: (compressed: string) => void) => {
    if (dataUrl.length <= MAX_DATA_URL_LENGTH) {
      onDone(dataUrl);
      return;
    }

    const img = new Image();
    img.onload = () => {
      const maxDim = 1200;
      let width = img.naturalWidth || 1200;
      let height = img.naturalHeight || 900;
      if (width > maxDim || height > maxDim) {
        const ratio = Math.min(maxDim / width, maxDim / height);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        onDone(dataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);

      let quality = 0.82;
      let output = canvas.toDataURL('image/jpeg', quality);
      while (output.length > MAX_DATA_URL_LENGTH && quality > 0.45) {
        quality -= 0.1;
        output = canvas.toDataURL('image/jpeg', quality);
      }

      if (output.length > MAX_DATA_URL_LENGTH) {
        setError(isEn ? 'Image is too complex. Please choose a smaller image file.' : 'Imej terlalu kompleks. Sila pilih fail imej bersaiz lebih kecil.');
        return;
      }
      onDone(output);
    };
    img.onerror = () => {
      setError(isEn ? 'Failed to process image file.' : 'Gagal memproses fail imej.');
    };
    img.src = dataUrl;
  };

  const processFile = (file: File) => {
    setError(null);
    if (!file.type.startsWith('image/')) {
      setError(isEn ? 'Please select a valid image file (JPG, PNG, WebP).' : 'Sila pilih fail imej yang sah (JPG, PNG, WebP).');
      return;
    }
    // Limit to 5MB raw upload
    if (file.size > 5 * 1024 * 1024) {
      setError(isEn ? 'Image size is too large. Maximum 5MB.' : 'Saiz imej terlalu besar. Maksimum 5MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      if (result) {
        compressDataUrlIfNeeded(result, onChange);
      }
    };
    reader.onerror = () => {
      setError(isEn ? 'Failed to read image file.' : 'Gagal membaca fail imej.');
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFile(e.target.files[0]);
    }
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    confirmDelete({
      itemName: label || (isEn ? 'Uploaded Image' : 'Imej Muat Naik'),
      itemType: isEn ? 'Image' : 'Imej',
      onConfirm: () => {
        onChange('');
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      }
    });
  };

  const aspectClass = 
    aspectRatio === 'square' || aspectRatio === '1:1'
      ? 'aspect-square max-h-48' 
      : aspectRatio === 'banner' || aspectRatio === '21:9'
        ? 'aspect-21/9 max-h-52' 
        : 'aspect-16/9 max-h-52';

  return (
    <div className="space-y-1.5 w-full">
      <div className="flex items-center justify-between">
        <label className="block text-sm font-bold text-black dark:text-white">
          {label}
        </label>
        {value && (
          <span className="text-[0.8125rem] font-semibold text-black dark:text-white/75 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{isEn ? 'Image selected' : 'Imej dipilih'}</span>
          </span>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/png, image/jpeg, image/jpg, image/webp"
        onChange={handleFileChange}
        className="hidden"
      />

      {value ? (
        <div className={`relative w-full ${aspectClass} rounded-2xl overflow-hidden border border-slate-300 dark:border-slate-600 bg-slate-100 dark:bg-slate-900 group shadow-xs`}>
          <img
            src={value}
            alt={isEn ? 'Image preview' : 'Pratonton Imej'}
            width={640}
            height={360}
            loading="eager" decoding="sync"
            className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
          />
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-3 py-1.5 bg-white text-black rounded-xl text-sm font-bold shadow-md hover:bg-slate-100 transition-colors cursor-pointer"
            >
              {isEn ? 'Change Image' : 'Tukar Imej'}
            </button>
            <button
              type="button"
              onClick={handleRemove}
              className="kbelia-hit-target p-1.5 bg-rose-600 text-white rounded-xl text-sm font-bold shadow-md hover:bg-rose-700 transition-colors cursor-pointer"
              title={isEn ? 'Remove Image' : 'Padam Imej'}
              aria-label={isEn ? 'Remove Image' : 'Padam Imej'}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <div
          onClick={() => fileInputRef.current?.click()}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`w-full p-6 rounded-2xl border-2 border-dashed transition-all flex flex-col items-center justify-center text-center cursor-pointer select-none ${
            isDragging
              ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/60 text-black dark:text-white scale-[0.99]'
              : 'border-slate-300 dark:border-slate-600 hover:border-blue-600 dark:hover:border-blue-400/70 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 dark:hover:bg-slate-800 text-black dark:text-white/75'
          }`}
        >
          <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-800 shadow-2xs border border-slate-300 dark:border-slate-600 flex items-center justify-center mb-2.5 text-black dark:text-white/75">
            <Upload className="w-5 h-5" />
          </div>
          <div className="text-sm font-bold text-black dark:text-white">
            {isEn ? 'Click to upload or drag image here' : 'Tekan untuk muat naik atau heret fail ke sini'}
          </div>
          <p className="text-[0.875rem] text-black/70 dark:text-white/75 mt-0.5 max-w-sm">
            {resolvedSublabel}
          </p>
        </div>
      )}

      {error && (
        <p className="text-[0.9375rem] font-semibold text-black dark:text-white/75 mt-1">
          {error}
        </p>
      )}
    </div>
  );
};
