/*
    index.ts

    Public barrel for LANZAR's centralized Product Registry.
*/

export type {
  ProductEntry,
  ProductStatus,
  ProductVisibility,
  ProductCategory,
  InteriorExperienceType,
  ProductJsonLdType,
  ProductPricingInfo,
  ProductPricingTier,
  ProductRoutingInfo,
  ProductBrandingInfo,
  ProductLink,
  ProductSeoInfo,
  ProductLaunchControls
} from './schema';

export { validateProductRegistry, type ValidationIssue } from './validator';

export {
  PRODUCT_REGISTRY,
  isProductFeatureEnabled,
  isProductPublic,
  isProductInDirectory,
  isProductIndexable,
  getPublicProducts,
  getDirectoryProducts,
  getIndexableRoutedProducts,
  getProductsByBuilding,
  getProductById,
  getProductByRoute,
  getRetiredProducts
} from './registry';
