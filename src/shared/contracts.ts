import { z } from 'zod';

export type UserRole = 'customer' | 'admin';
export type PaymentStatus = 'pending' | 'paid' | 'failed';
export type FulfillmentStatus = 'awaiting_payment' | 'processing' | 'dispatched' | 'delivered';

export const SignupSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().email('Enter a valid email address').toLowerCase(),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
});

export const LoginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address').toLowerCase(),
  password: z.string().min(1, 'Password is required').max(128),
});

export const ClaimAdminSchema = z.object({
  email: z.string().trim().email('Enter a valid admin email').toLowerCase(),
  password: z.string().min(8, 'Admin password must be at least 8 characters').max(128),
  name: z.string().trim().min(2).max(80).default('Store Admin'),
});

export const ShippingAddressSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter your full name').max(100),
  phone: z
    .string()
    .trim()
    .regex(/^(\+91[\s-]?)?[6-9]\d{9}$/, 'Enter a valid 10-digit Indian phone number'),
  address: z.string().trim().min(6, 'Enter your complete street address').max(250),
  city: z.string().trim().min(2, 'Enter city').max(80),
  state: z.string().trim().min(2, 'Enter state').max(80),
  pincode: z.string().trim().regex(/^\d{6}$/, 'Enter a valid 6-digit pincode'),
  saveAddress: z.boolean().optional(),
});

export const CartItemInputSchema = z.object({
  productId: z.string().trim().min(1).max(64),
  variantName: z.string().trim().min(1).max(80),
  quantity: z.number().int().min(0).max(99),
});

export const CartMergeSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().trim().min(1).max(64),
        variantName: z.string().trim().min(1).max(80),
        quantity: z.number().int().min(1).max(99),
      })
    )
    .max(50),
});

export const PromoValidationSchema = z.object({
  code: z.string().trim().min(1, 'Enter a promo code').max(32),
  subtotalPaise: z.number().int().nonnegative().optional(),
});

export const CreateCheckoutOrderSchema = z.object({
  shippingAddress: ShippingAddressSchema,
  items: z
    .array(
      z.object({
        productId: z.string().trim().min(1),
        variantName: z.string().trim().min(1),
        quantity: z.number().int().min(1).max(99),
      })
    )
    .min(1, 'Cart cannot be empty')
    .max(50),
  promoCode: z.string().trim().max(32).nullable().optional(),
  paymentMethod: z.enum(['upi', 'card', 'netbanking']).default('upi'),
});

export const ReviewInputSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(5, 'Review must be at least 5 characters').max(800),
});

export const ProductInputSchema = z.object({
  title: z.string().trim().min(2).max(120),
  subtitle: z.string().trim().min(2).max(160),
  categorySlug: z.string().trim().min(1),
  subcategory: z.string().trim().min(1).max(60),
  brand: z.string().trim().min(1).max(60),
  pricePaise: z.number().int().positive(),
  mrpPaise: z.number().int().positive(),
  inStock: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  isBestSeller: z.boolean().default(false),
  isNewArrival: z.boolean().default(false),
  isTrending: z.boolean().default(false),
  description: z.string().trim().min(10).max(2000),
  features: z.array(z.string().trim().min(1)).max(10).default([]),
  variants: z
    .array(
      z.object({
        id: z.string().trim().min(1),
        name: z.string().trim().min(1),
        colorHex: z.string().trim().min(4),
      })
    )
    .min(1),
});

export const CategoryInputSchema = z.object({
  name: z.string().trim().min(2).max(60),
  slug: z.string().trim().min(2).max(60).regex(/^[a-z0-9-]+$/),
  descriptor: z.string().trim().min(2).max(120),
});

export const OrderFulfillmentSchema = z.object({
  fulfillmentStatus: z.enum(['awaiting_payment', 'processing', 'dispatched', 'delivered']),
  supplierReference: z.string().trim().max(100).optional(),
  trackingNumber: z.string().trim().max(100).optional(),
  carrierName: z.string().trim().max(80).optional(),
});

export const PromoCreateSchema = z.object({
  code: z.string().trim().min(3).max(24).toUpperCase(),
  discountType: z.enum(['percent', 'flat']),
  discountValue: z.number().int().positive(),
  minOrderPaise: z.number().int().nonnegative().default(0),
  active: z.boolean().default(true),
});

export interface PromoRecord {
  id: string;
  code: string;
  discountType: 'percent' | 'flat';
  discountValue: number;
  minOrderPaise: number;
  active: boolean;
}

export interface OrderTotalsBreakdown {
  subtotalPaise: number;
  discountPaise: number;
  shippingPaise: number;
  taxPaise: number;
  totalPaise: number;
  appliedPromoCode: string | null;
}

/**
 * Authoritative integer-paise calculation for subtotal, promo discount, shipping, and total.
 * Tax is GST-inclusive in catalog prices; shipping is free across India above ₹999 (99900 paise)
 * or ₹79 (7900 paise) below threshold, unless promo offers free shipping.
 */
export const FREE_SHIPPING_THRESHOLD_PAISE = 99900;
export const STANDARD_SHIPPING_PAISE = 0; // Temporarily 0 for product testing (was 7900)

export function calculateAuthoritativeOrderTotals(
  lineItems: Array<{ unitPricePaise: number; quantity: number }>,
  promo: PromoRecord | null | undefined
): OrderTotalsBreakdown {
  const subtotalPaise = lineItems.reduce(
    (sum, item) => sum + Math.round(item.unitPricePaise) * Math.max(0, Math.round(item.quantity)),
    0
  );

  let discountPaise = 0;
  let appliedPromoCode: string | null = null;

  if (promo && promo.active && subtotalPaise >= promo.minOrderPaise) {
    appliedPromoCode = promo.code;
    if (promo.discountType === 'percent') {
      discountPaise = Math.round((subtotalPaise * promo.discountValue) / 100);
    } else {
      discountPaise = Math.min(subtotalPaise, promo.discountValue);
    }
  }

  const discountedSubtotal = Math.max(0, subtotalPaise - discountPaise);
  const shippingPaise =
    subtotalPaise === 0 || discountedSubtotal >= FREE_SHIPPING_THRESHOLD_PAISE
      ? 0
      : STANDARD_SHIPPING_PAISE;

  const totalPaise = discountedSubtotal + shippingPaise;

  return {
    subtotalPaise,
    discountPaise,
    shippingPaise,
    taxPaise: 0, // Prices are GST-inclusive
    totalPaise,
    appliedPromoCode,
  };
}
