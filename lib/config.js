export const BRAND = {
  name: "SAWY WEAR",
  tagline: "Sportswear for training and everyday",
  whatsapp: "201041750787",
  currency: "EGP",
  announcement: "Cash on delivery across Egypt  |  Delivery in 1-3 working days",
};
// Product categories. id is saved on the product, label is shown on the site. Edit labels freely.
export const CATEGORIES = [
  { id: "tops", label: "T-Shirts & Tops" },
  { id: "compression", label: "Compression" },
  { id: "tanks", label: "Tank Tops" },
  { id: "hoodies", label: "Hoodies & Sweatshirts" },
  { id: "jackets", label: "Jackets" },
  { id: "bottoms", label: "Sweatpants & Joggers" },
  { id: "shorts", label: "Shorts" },
];
// The 4 big tiles on the home page
export const HOME_TILES = [
  { id: "tops", label: "Tops" },
  { id: "compression", label: "Compression" },
  { id: "tanks", label: "Tanks" },
  { id: "bottoms", label: "Bottoms" },
];
export const catLabel = (id) => CATEGORIES.find((c) => c.id === id)?.label || id;
