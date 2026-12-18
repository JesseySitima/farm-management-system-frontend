export const EGGS_PER_TRAY = 30;

/**
 * Checks whether a product is an egg product.
 */
export const isEggProduct = (
  productName?: string,
  unit?: string
): boolean => {
  return (
    /\beggs?\b/i.test(productName || "") ||
    /\beggs?\b/i.test(unit || "")
  );
};

/**
 * Converts an egg quantity into trays and loose eggs.
 */
export const getEggTrayEquivalent = (quantity: number) => {
  const safeQuantity = Math.max(0, Number(quantity) || 0);

  const trays = Math.floor(safeQuantity / EGGS_PER_TRAY);
  const looseEggs = safeQuantity % EGGS_PER_TRAY;

  return {
    trays,
    looseEggs,
    formatted:
      looseEggs === 0
        ? `${trays} ${trays === 1 ? "tray" : "trays"}`
        : `${trays} ${trays === 1 ? "tray" : "trays"} + ${looseEggs} loose eggs`,
  };
};