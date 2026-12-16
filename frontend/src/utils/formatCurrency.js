import { CURRENCY_LOCALES } from "../constants";

export function formatCurrency(amount, currency = 'INR') {

    if (typeof amount !== 'number' || Number.isNaN(amount)) return "";

    const locale = CURRENCY_LOCALES[currency] || "en-IN";

    return new Intl.NumberFormat(locale, {
        style: 'currency',
        currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(amount);
};