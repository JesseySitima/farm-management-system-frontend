/**
 * Formats a number with comma separators.
 * Example: 150000 → 150,000
 */
export const formatNumberWithCommas = (
  value: string | number | null | undefined
): string => {
  if (value === null || value === undefined || value === "") {
    return "";
  }

  const cleanedValue = String(value).replace(/,/g, "");

  if (!/^\d*\.?\d*$/.test(cleanedValue)) {
    return "";
  }

  const [integerPart, decimalPart] = cleanedValue.split(".");

  const formattedInteger = integerPart.replace(
    /\B(?=(\d{3})+(?!\d))/g,
    ","
  );

  return decimalPart !== undefined
    ? `${formattedInteger}.${decimalPart}`
    : formattedInteger;
};