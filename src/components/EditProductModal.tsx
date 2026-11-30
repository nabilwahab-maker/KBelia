import React, { useEffect, useState } from 'react';
import { X, Save, CheckCircle2, XCircle, Loader2, Edit3 } from 'lucide-react';
import { ProductItem } from '../types';
import { ImageDropzone } from './ImageDropzone';
import { saveProduct } from '../services/dataService';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { getDashboardRole, getRoleTheme } from '../utils/roleTheme';
import { useFormValidation } from '../hooks/useFormValidation';
import { ErrorRetryPanel } from './ErrorRetryPanel';

const DEFAULT_PRODUCT_IMAGE = '/assets/generated/product_kelantan_delights_1793924253401.jpg';

interface EditProductModalProps {
  isOpen: boolean;
  product: ProductItem | null;
  onClose: () => void;
  onSaved: (updated: ProductItem) => void;
}

export const EditProductModal: React.FC<EditProductModalProps> = ({
  isOpen,
  product,
  onClose,
  onSaved
}) => {
  const { isAdmin, isMentor } = useAuth();
  const { language } = useLanguage();
  const isEn = language === 'en';
  const roleTheme = getRoleTheme(getDashboardRole(isAdmin, isMentor));
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState(DEFAULT_PRODUCT_IMAGE);
  const [inStock, setInStock] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const productValidation = useFormValidation(
    {
      name: (val, _values, lang) => {
        const t = val.trim();
        if (!t) return lang === 'en' ? 'Please enter a product name.' : 'Sila masukkan nama produk.';
        if (t.length > 150) {
          return lang === 'en'
            ? 'Product name cannot exceed 150 characters.'
            : 'Nama produk tidak boleh melebihi 150 aksara.';
        }
        return undefined;
      },
      price: (val, _values, lang) => {
        const parsed = parseFloat(val);
        if (val.trim() === '' || isNaN(parsed) || parsed < 0) {
          return lang === 'en'
            ? 'Please enter a valid selling price (RM0.00 or more).'
            : 'Sila masukkan harga jualan yang sah (RM0.00 atau lebih).';
        }
        return undefined;
      }
    },
    language
  );

  useEffect(() => {
    if (isOpen && product) {
      setName(product.name || '');
      setPrice(product.price !== undefined && product.price !== null ? String(product.price) : '0');
      setCategory(product.category || 'Menu Utama');
      setDescription(product.description || '');
      setImageUrl(product.imageUrl || DEFAULT_PRODUCT_IMAGE);
      setInStock(product.inStock !== false);
      setError(null);
      setIsSaving(false);
      productValidation.resetValidation();
    }
  }, [isOpen, product]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSaving) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isSaving, onClose]);

  if (!isOpen || !product) return null;

  const executeSave = async () => {
    setError(null);

    if (Object.keys(productValidation.validateAll({ name, price })).length > 0) {
      setError(
        isEn
          ? 'Please check the product name and selling price.'
          : 'Sila semak nama produk dan harga jualan.'
      );
      return;
    }

    const trimmedName = name.trim();
    const trimmedCategory = category.trim() || 'Umum';
    const trimmedDesc = description.trim();
    const parsedPrice = parseFloat(price);

    if (trimmedCategory.length > 60) {
      setError(
        isEn
          ? 'Product category cannot exceed 60 characters.'
          : 'Kategori produk tidak boleh melebihi 60 aksara.'
      );
      return;
    }
    if (trimmedDesc.length > 1000) {
      setError(
        isEn
          ? 'Product description cannot exceed 1000 characters.'
          : 'Penerangan produk tidak boleh melebihi 1000 aksara.'
      );
      return;
    }

    const finalImageUrl = imageUrl.trim() || DEFAULT_PRODUCT_IMAGE;
    if (finalImageUrl.length > 900000) {
      setError(
        isEn
          ? 'Image size is too large to save. Please choose a smaller image.'
          : 'Saiz imej terlalu besar untuk disimpan. Sila pilih imej yang lebih kecil.'
      );
      return;
    }

    try {
      setIsSaving(true);
      const updated = await saveProduct({
        id: product.id,
        businessId: product.businessId,
        ownerId: product.ownerId,
        createdAt: product.createdAt,
        name: trimmedName,
        price: parsedPrice,
        category: trimmedCategory,
        description: trimmedDesc,
        imageUrl: finalImageUrl,
        inStock
      });
      onSaved(updated);
    } catch (err) {
      console.error('Gagal mengemaskini produk:', err);
      setError(
        isEn
          ? 'Failed to update product. Please check your connection and try again.'
          : 'Gagal mengemaskini produk. Sila semak sambungan anda dan cuba lagi.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await executeSave();
  };

  return (
    <div
      className="fixed inset-0 z-[9990] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-product-modal-title"
      onClick={() => {
        if (!isSaving) onClose();
      }}
    >
      <div
        className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto bg-white dark:bg-slate-800 rounded-2xl border border-slate-300 dark:border-slate-600 shadow-2xl transition-colors"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className={`${roleTheme.surfaceMutedClass} sticky top-0 z-10 border-b ${roleTheme.dividerClass} px-6 py-4 flex items-center justify-between`}>
          <div className="flex items-center gap-2.5 min-w-0">
            <div className={`w-9 h-9 rounded-xl ${roleTheme.activeMiniBtnClass} border flex items-center justify-center shrink-0`}>
              <Edit3 className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3
                id="edit-product-modal-title"
                className="text-sm sm:text-base font-bold text-black dark:text-white truncate"
              >
                {isEn ? 'Edit Product' : 'Edit Produk'}
              </h3>
              <p className="text-[0.875rem] text-black/70 dark:text-white/75 truncate">
                {isEn
                  ? 'Update price, photo, details, and stock status for your product.'
                  : 'Ubah harga, gambar, info dan status stok produk anda.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isSaving}
            onClick={onClose}
            aria-label={isEn ? 'Close edit dialog' : 'Tutup tetingkap edit'}
            className={`${roleTheme.iconButtonClass} disabled:opacity-40`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form noValidate onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <ErrorRetryPanel
              compact
              message={error}
              onRetry={() => {
                void executeSave();
              }}
              isRetrying={isSaving}
            />
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-sm sm:text-[0.9375rem] font-medium text-black dark:text-white mb-1.5">
                {isEn ? 'Product Name *' : 'Nama Produk *'}
              </label>
              <input
                type="text"
                maxLength={150}
                value={name}
                onChange={(e) => {
                  const val = e.target.value;
                  setName(val);
                  productValidation.handleFieldChange('name', val, { name: val, price });
                }}
                onBlur={() => productValidation.handleFieldBlur('name', name, { name, price })}
                aria-invalid={Boolean(productValidation.errors.name)}
                placeholder={isEn ? 'Enter product name' : 'Masukkan nama produk'}
                className={`w-full px-4 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] focus:outline-none transition-all font-medium ${roleTheme.inputClass}`}
              />
              {productValidation.errors.name && (
                <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">{productValidation.errors.name}</p>
              )}
            </div>

            <div>
              <label className="block text-sm sm:text-[0.9375rem] font-medium text-black dark:text-white mb-1.5">
                {isEn ? 'Selling Price *' : 'Harga Jualan *'}
              </label>
              <input
                type="number"
                min="0"
                step="0.10"
                value={price}
                onChange={(e) => {
                  const val = e.target.value;
                  setPrice(val);
                  productValidation.handleFieldChange('price', val, { name, price: val });
                }}
                onBlur={() => productValidation.handleFieldBlur('price', price, { name, price })}
                aria-invalid={Boolean(productValidation.errors.price)}
                placeholder={isEn ? 'Enter selling price' : 'Masukkan harga jualan'}
                className={`w-full px-4 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] font-mono tabular-nums focus:outline-none transition-all ${roleTheme.inputClass}`}
              />
              {productValidation.errors.price && (
                <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">{productValidation.errors.price}</p>
              )}
            </div>

            <div>
              <label className="block text-sm sm:text-[0.9375rem] font-medium text-black dark:text-white mb-1.5">
                {isEn ? 'Product Category' : 'Kategori Produk'}
              </label>
              <input
                type="text"
                maxLength={60}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder={isEn ? 'Enter product category' : 'Masukkan kategori produk'}
                className={`w-full px-4 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] focus:outline-none transition-all ${roleTheme.inputClass}`}
              />
            </div>
          </div>

          {/* Stock Availability Toggle */}
          <div>
            <label className="block text-sm sm:text-[0.9375rem] font-medium text-black dark:text-white mb-1.5">
              {isEn ? 'Stock Status' : 'Status Stok'}
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                aria-pressed={inStock}
                onClick={() => setInStock(true)}
                className={`min-h-[42px] px-4 py-2.5 rounded-xl border text-sm sm:text-[0.9375rem] font-semibold flex items-center justify-center gap-2 whitespace-nowrap transition-all cursor-pointer ${
                  inStock
                    ? 'bg-emerald-100 dark:bg-emerald-900/70 border-emerald-500 dark:border-emerald-500 text-black dark:text-white shadow-2xs'
                    : 'bg-slate-50 dark:bg-slate-900 border-slate-300 dark:border-slate-600 text-black/70 dark:text-white/70 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{isEn ? 'In Stock' : 'Stok Tersedia'}</span>
              </button>
              <button
                type="button"
                aria-pressed={!inStock}
                onClick={() => setInStock(false)}
                className={`min-h-[42px] px-4 py-2.5 rounded-xl border text-sm sm:text-[0.9375rem] font-semibold flex items-center justify-center gap-2 whitespace-nowrap transition-all cursor-pointer ${
                  !inStock
                    ? 'bg-rose-100 dark:bg-rose-900/70 border-rose-500 dark:border-rose-500 text-black dark:text-white shadow-2xs'
                    : 'bg-slate-50 dark:bg-slate-900 border-slate-300 dark:border-slate-600 text-black/70 dark:text-white/70 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <XCircle className="w-4 h-4 shrink-0" />
                <span>{isEn ? 'Out of Stock' : 'Kehabisan Stok'}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm sm:text-[0.9375rem] font-medium text-black dark:text-white mb-1.5">
                {isEn ? 'Product Description' : 'Penerangan Produk'}
              </label>
              <textarea
                rows={5}
                maxLength={1000}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={isEn ? 'Enter product description' : 'Masukkan penerangan produk'}
                className={`w-full px-4 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] focus:outline-none transition-all ${roleTheme.inputClass}`}
              />
              <div className="mt-1 text-[0.8125rem] text-black/60 dark:text-white/60 text-right tabular-nums">
                {isEn
                  ? `${description.length} characters (max 1000)`
                  : `${description.length} aksara (maksimum 1000)`}
              </div>
            </div>

            <div>
              <ImageDropzone
                label={isEn ? 'Product Image' : 'Gambar Produk'}
                value={imageUrl}
                onChange={(val) => setImageUrl(val)}
                aspectRatio="1:1"
              />
            </div>
          </div>

          {/* Modal Footer */}
          <div className="flex flex-col-reverse sm:flex-row justify-end items-center gap-3 pt-4 border-t border-slate-300 dark:border-slate-600">
            <button
              type="button"
              disabled={isSaving}
              onClick={onClose}
              className={`w-full sm:w-auto min-h-[42px] px-5 py-2.5 text-sm sm:text-[0.9375rem] disabled:opacity-50 ${roleTheme.secondaryButtonClass}`}
            >
              {isEn ? 'Cancel' : 'Batal'}
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className={`w-full sm:w-auto min-h-[42px] px-6 py-2.5 text-sm sm:text-[0.9375rem] shadow-sm inline-flex items-center justify-center gap-2 disabled:opacity-60 ${roleTheme.primaryButtonClass}`}
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                  <span>{isEn ? 'Saving product...' : 'Menyimpan produk...'}</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 shrink-0" />
                  <span>{isEn ? 'Save' : 'Simpan'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
