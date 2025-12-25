export const hashPassword = (password) => {
  return btoa(password);
};

export const comparePassword = (plain, hashed) => {
  return btoa(plain) === hashed;
};
