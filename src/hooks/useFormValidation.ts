import { useCallback, useState } from 'react';
import { SupportedLanguage } from '../context/LanguageContext';

export type FieldValidator<TValues> = (
  value: string,
  values: TValues,
  language: SupportedLanguage
) => string | undefined;

export type ValidationSchema<TValues extends Record<string, string>> = {
  [K in keyof TValues]?: FieldValidator<TValues>;
};

/**
 * Shared form validation hook following:
 * - Validate on blur or submit (never on initial keystrokes)
 * - Re-check on change ONLY once a field has shown an error (or after submit)
 */
export function useFormValidation<TValues extends Record<string, string>>(
  schema: ValidationSchema<TValues>,
  language: SupportedLanguage
) {
  const [errors, setErrors] = useState<Partial<Record<keyof TValues, string>>>({});
  const [touched, setTouched] = useState<Partial<Record<keyof TValues, boolean>>>({});
  const [hasSubmitted, setHasSubmitted] = useState(false);

  const validateSingleField = useCallback(
    (field: keyof TValues, value: string, allValues: TValues): string | undefined => {
      const validator = schema[field];
      if (!validator) return undefined;
      return validator(value, allValues, language);
    },
    [schema, language]
  );

  const handleFieldBlur = useCallback(
    (field: keyof TValues, value: string, allValues: TValues) => {
      setTouched((prev) => ({ ...prev, [field]: true }));
      const errorMsg = validateSingleField(field, value, allValues);
      setErrors((prev) => {
        if (!errorMsg) {
          if (!prev[field]) return prev;
          const next = { ...prev };
          delete next[field];
          return next;
        }
        return { ...prev, [field]: errorMsg };
      });
    },
    [validateSingleField]
  );

  const handleFieldChange = useCallback(
    (field: keyof TValues, nextValue: string, nextValues: TValues) => {
      // Only re-check as user types if this field has already shown an error (or form was submitted with error)
      if (!errors[field] && !(hasSubmitted && touched[field])) {
        return;
      }
      const errorMsg = validateSingleField(field, nextValue, nextValues);
      setErrors((prev) => {
        if (!errorMsg) {
          if (!prev[field]) return prev;
          const next = { ...prev };
          delete next[field];
          return next;
        }
        return { ...prev, [field]: errorMsg };
      });
    },
    [errors, hasSubmitted, touched, validateSingleField]
  );

  const validateAll = useCallback(
    (allValues: TValues): Partial<Record<keyof TValues, string>> => {
      setHasSubmitted(true);
      const nextErrors: Partial<Record<keyof TValues, string>> = {};
      const nextTouched: Partial<Record<keyof TValues, boolean>> = {};
      (Object.keys(schema) as Array<keyof TValues>).forEach((field) => {
        nextTouched[field] = true;
        const msg = validateSingleField(field, allValues[field] ?? '', allValues);
        if (msg) {
          nextErrors[field] = msg;
        }
      });
      setTouched((prev) => ({ ...prev, ...nextTouched }));
      setErrors(nextErrors);
      return nextErrors;
    },
    [schema, validateSingleField]
  );

  const resetValidation = useCallback(() => {
    setErrors({});
    setTouched({});
    setHasSubmitted(false);
  }, []);

  const setFieldError = useCallback((field: keyof TValues, message?: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors((prev) => {
      if (!message) {
        const next = { ...prev };
        delete next[field];
        return next;
      }
      return { ...prev, [field]: message };
    });
  }, []);

  return {
    errors,
    touched,
    hasSubmitted,
    handleFieldBlur,
    handleFieldChange,
    validateAll,
    resetValidation,
    setFieldError,
  };
}

export const bilingualRules = {
  required:
    (msLabel: string, enLabel: string) =>
    (value: string, _values: Record<string, string>, lang: SupportedLanguage) => {
      if (!value.trim()) {
        return lang === 'en' ? `Please enter ${enLabel}.` : `Sila masukkan ${msLabel}.`;
      }
      return undefined;
    },
  email:
    () =>
    (value: string, _values: Record<string, string>, lang: SupportedLanguage) => {
      const trimmed = value.trim();
      if (!trimmed) {
        return lang === 'en' ? 'Please enter your email address.' : 'Sila masukkan alamat emel anda.';
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
        return lang === 'en'
          ? 'Please enter a valid email address (e.g. name@example.com).'
          : 'Sila masukkan alamat emel yang sah (cth: nama@contoh.com).';
      }
      return undefined;
    },
  password:
    (minLen = 6) =>
    (value: string, _values: Record<string, string>, lang: SupportedLanguage) => {
      if (!value.trim()) {
        return lang === 'en' ? 'Please enter your password.' : 'Sila masukkan kata laluan anda.';
      }
      if (value.trim().length < minLen) {
        return lang === 'en'
          ? `Password must be at least ${minLen} characters.`
          : `Kata laluan mestilah sekurang-kurangnya ${minLen} aksara.`;
      }
      return undefined;
    },
  bankAccount:
    () =>
    (value: string, _values: Record<string, string>, lang: SupportedLanguage) => {
      const cleaned = value.replace(/[\s-]/g, '');
      if (!cleaned) {
        return lang === 'en'
          ? 'Please enter your bank account number.'
          : 'Sila masukkan nombor akaun bank.';
      }
      if (!/^\d{6,20}$/.test(cleaned)) {
        return lang === 'en'
          ? 'Please enter a valid bank account number (6–20 digits).'
          : 'Sila masukkan nombor akaun bank yang sah (6–20 digit sahaja).';
      }
      return undefined;
    },
};
