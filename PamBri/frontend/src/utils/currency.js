const EUR_TO_FCFA_RATE = 656;

/**
 * Converts a price from Euros to FCFA and formats it as a string.
 * @param {number} priceInEur - The price in Euros.
 * @returns {string} - The formatted price string in FCFA (e.g., "13 120 FCFA").
 */
export const formatPrice = (priceInEur) => {
  if (typeof priceInEur !== 'number') {
    priceInEur = parseFloat(priceInEur);
  }

  if (isNaN(priceInEur)) {
    return 'Prix non disponible';
  }

  const priceInFcfa = priceInEur * EUR_TO_FCFA_RATE;
  
  // Use toLocaleString to get thousand separators
  const formattedPrice = Math.round(priceInFcfa).toLocaleString('fr-FR');
  
  return `${formattedPrice} FCFA`;
};
