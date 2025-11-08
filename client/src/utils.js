// utils.js
export const getImage = (imageName) => {
  try {
    const images = require.context('../assets', false, /\.(png|jpe?g|svg)$/);
    return images(`./${imageName}`);
  } catch (err) {
    // fallback if image not found
    return require('../assets/placeholder-product.jpg');
  }
};
