
export const isValidEmail = (email = '') => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
};

export const isValidPhone = (phone = '') => {
  return /^[6-9]\d{9}$/.test(phone.trim());
};

export const isStrongPassword = (password = '') => {
  return (
    password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /\d/.test(password)
  );
};

export const isRequired = (value) => {
  return String(value ?? '').trim().length > 0;
};

export const isValidPincode = (pincode = '') => {
  return /^[1-9][0-9]{5}$/.test(pincode.trim());
};

export const isValidPrice = (price) => {
  return Number.isFinite(Number(price)) && Number(price) >= 0;
};

const validators = {
  isValidEmail,
  isValidPhone,
  isStrongPassword,
  isRequired,
  isValidPincode,
  isValidPrice,
};

export default validators;
