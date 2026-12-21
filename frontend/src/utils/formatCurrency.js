
const formatCurrency = (amount = 0) => {
  const value = Number(amount);

  if (!Number.isFinite(value)) return '₹0';

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(value);
};

export default formatCurrency;
