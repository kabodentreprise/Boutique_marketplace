const EUR_TO_FCFA_RATE = 656;

/**
 * Converts a price from Euros to FCFA and formats it as a string.
 * @param {number} priceInEur - The price in Euros.
 * @returns {string} - The formatted price string in FCFA (e.g., "13 120 FCFA").
 */
export const formatPrice = (price) => {
  if (typeof price !== 'number') {
    price = parseFloat(price);
  }

  if (isNaN(price)) {
    return 'Prix non disponible';
  }

  // The price is now directly in FCFA, no conversion needed.
  // Use toLocaleString to get thousand separators.
  const formattedPrice = Math.round(price).toLocaleString('fr-FR');
  
  return `${formattedPrice} FCFA`;
};
