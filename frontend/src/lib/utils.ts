import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Format a number as Sri Lankan Rupees (LKR)
 * @param amount - The amount to format
 * @param decimals - Number of decimal places (default: 2)
 * @returns Formatted currency string (e.g., "Rs 1,234.56")
 */
export function formatCurrency(amount?: number, decimals: number = 2): string {
  if (amount === undefined || amount === null) {
    return "N/A";
  }
  
  return `Rs ${amount.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  })}`;
}
