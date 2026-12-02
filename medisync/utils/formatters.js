export const formatPhoneNumber = (value) => {
  // Remove all non-numeric characters
  const number = value.replace(/[^\d]/g, "");

  // Format the number as (xxx) xxx-xxxx
  if (number.length <= 3) {
    return number;
  }
  if (number.length <= 6) {
    return `(${number.slice(0, 3)}) ${number.slice(3)}`;
  }
  return `(${number.slice(0, 3)}) ${number.slice(3, 6)}-${number.slice(6, 10)}`;
};
