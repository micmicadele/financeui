export const convertToPHP = (num: number | string) => {
  const formatCurrency = (
    amount: unknown,
    currency = 'PHP',
    locale = 'en-PH'
  ): string => {
    if (typeof amount !== 'number' || isNaN(amount)) {
      throw new Error('Invalid amount. Please provide a valid number.');
    }

    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currency,
    }).format(amount);
  };

  return formatCurrency(num);
};
