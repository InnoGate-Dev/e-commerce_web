import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format a number as currency
 * @param value - The numeric value to format (can be undefined/null)
 * @param decimals - Number of decimal places (default: 2)
 * @param currency - Currency code (default: 'LKR')
 * @param locale - Locale for formatting (default: 'en-LK')
 * @returns Formatted currency string or 'N/A' if value is not provided
 */
export function formatCurrency(
  value?: number | null,
  decimals: number = 2,
  currency: string = 'LKR',
  locale: string = 'en-LK'
): string {
  if (value === undefined || value === null) {
    return 'N/A';
  }

  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}
