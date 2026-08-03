/**
 * Global configuration for Chess NYC frontend.
 * Load this script BEFORE api.js and auth.js on every page.
 */

// Set this per environment. For local dev against your cloudflare tunnel / localhost backend,
// swap this value. Never hardcode prod + dev URLs in the same commit long-term —
// consider generating this file per-environment during your build/deploy step later.
// const API_BASE_URL = "https://rojgarshine.cloud";
const API_BASE_URL = "https://convinced-forbes-alex-naturally.trycloudflare.com";


// Central place for endpoint paths so nothing is hand-typed/typo'd across pages.
const ENDPOINTS = {
  AUTH: {
    REGISTER: "/api/auth/register",
    LOGIN: "/api/auth/login",
    OTP_SEND: "/api/auth/otp/send",
    OTP_LOGIN: "/api/auth/otp/login",
    REFRESH: "/api/auth/refresh",
    LOGOUT: "/api/auth/logout"
  },

  ADMIN_DASHBOARD: "/api/admin/dashboard",
  ADMIN_CONTACT: "/api/admin/contact",
  NEWSLETTER: {
    SUBSCRIBE: "/api/newsletter/subscribe" // POST { email, firstName? }
  },
  CONTACT: "/api/contact",


  BILLING_ADDRESSES: "/api/billing-addresses", // GET (list), POST
  BILLING_ADDRESS_BY_ID: (id) => `/api/billing-addresses/${id}`, // PUT, DELETE


  USERS: "/api/users", // GET (list), POST | /api/users/{id} GET/PUT/DELETE
  USERS_ME: "/api/users/me", // GET, PUT

  STUDENTS: "/api/students", // GET (my students), POST
  STUDENT_BY_USER: (userId) => `/api/students/user/${userId}`, // GET

  PRODUCTS: "/api/products", // GET (search/filter/paginate), POST
  PRODUCT_STATS: "/api/products/stats", // GET
  PRODUCT_BY_ID: (id) => `/api/products/${id}`, // GET, PUT, DELETE
  PRODUCT_STATUS: (id) => `/api/products/${id}/status`, // PATCH ?status=ACTIVE|INACTIVE|DRAFT|OUT_OF_STOCK
  PRODUCT_DEACTIVATE: (id) => `/api/products/${id}/deactivate`, // PATCH
  PRODUCT_ACTIVATE: (id) => `/api/products/${id}/activate`, // PATCH

  PRODUCT_ATTRIBUTES: "/api/product-attributes", // GET, POST
  PRODUCT_ATTRIBUTE_BY_ID: (id) => `/api/product-attributes/${id}`, // GET, PUT, DELETE

  PRODUCT_BY_SLUG: (slug) => `/api/products/${slug}`,
  MEMBERSHIP_REDIRECT: "/api/redirects/membership",

  ATTRIBUTE_DEFINITIONS: "/api/attribute-definitions", // GET, POST
  ATTRIBUTE_DEFINITION_BY_ID: (id) => `/api/attribute-definitions/${id}`, // GET, PUT, DELETE
  ATTRIBUTE_DEFINITION_FIELD_TYPES: "/api/attribute-definitions/field-types", // GET

  ATTRIBUTE_OPTIONS: "/api/attribute-options", // GET, POST
  ATTRIBUTE_OPTION_BY_ID: (id) => `/api/attribute-options/${id}`, // GET, PUT, DELETE

  ADDONS: "/api/addons", // GET, POST
  ADDON_BY_ID: (id) => `/api/addons/${id}`, // GET, PUT, DELETE

  ADDON_OPTIONS: "/api/addon-options", // GET, POST
  ADDON_OPTION_BY_ID: (id) => `/api/addon-options/${id}`, // GET, PUT, DELETE

  UPLOAD_MULTIPLE: "/api/upload/multiple",

  CATEGORIES: "/api/categories", // GET, POST
  CATEGORIES_TREE: "/api/categories/tree", // GET (optimized mega menu)
  CATEGORY_BY_ID: (id) => `/api/categories/${id}`, // GET, PUT, DELETE
  CATEGORY_DEACTIVATE: (id) => `/api/categories/${id}/deactivate`, // PATCH
  CATEGORY_ACTIVATE: (id) => `/api/categories/${id}/activate`, // PATCH

  COACHES: "/api/coaches", // GET, POST
  COACH_BY_ID: (id) => `/api/coaches/${id}`, // GET, PUT, DELETE

  LOCATIONS: "/api/locations", // GET, POST
  LOCATION_BY_ID: (id) => `/api/locations/${id}`, // GET, PUT, DELETE

  ORDERS: "/api/orders", // GET (list), POST
  ORDER_BY_ID: (id) => `/api/orders/${id}`, // GET, PUT, DELETE
  ORDER_APPLY_COUPON: (id) => `/api/orders/${id}/apply-coupon`, // POST ?code=
  ORDER_REMOVE_COUPON: (id) => `/api/orders/${id}/remove-coupon`, // POST

  ORDER_ITEMS: "/api/order-items", // GET, POST
  ORDER_ITEM_BY_ID: (id) => `/api/order-items/${id}`, // GET, PUT, DELETE

  ORDER_ITEM_SELECTIONS: "/api/order-item-selections", // GET, POST
  ORDER_ITEM_SELECTION_BY_ID: (id) => `/api/order-item-selections/${id}`, // GET, PUT, DELETE

  ORDER_ITEM_ADDONS: "/api/order-item-addons", // GET, POST
  ORDER_ITEM_ADDON_BY_ID: (id) => `/api/order-item-addons/${id}`, // GET, PUT, DELETE

  BOOKINGS: "/api/bookings", // GET, POST
  BOOKING_BY_ID: (id) => `/api/bookings/${id}`, // GET, PUT, DELETE

  COUPONS: "/api/coupons", // GET (list), POST
  COUPON_BY_ID: (id) => `/api/coupons/${id}`, // GET, PUT, DELETE
  COUPON_BY_CODE: (code) => `/api/coupons/code/${code}`, // GET
  COUPON_DEACTIVATE: (id) => `/api/coupons/${id}/deactivate`, // PATCH
  COUPON_ACTIVATE: (id) => `/api/coupons/${id}/activate`, // PATCH


  DEALS_CHECKOUT: "/api/deals/checkout",

  DONATIONS: "/api/donations", // GET (list), POST

  EVALUATIONS: "/api/evaluations", // POST (public booking)
  ADMIN_EVALUATIONS: "/api/admin/evaluations", // GET, PATCH, DELETE (admin)



  PAYMENTS: {
    BY_ID: (id) => `/api/payments/${id}`, // GET
    BY_ORDER: (orderId) => `/api/payments/order/${orderId}`, // GET
    CHECKOUT: (orderId) => `/api/payments/checkout/${orderId}`, // POST
    CHECKOUT_SESSION: (orderId) => `/api/payments/checkout-session/${orderId}`, // POST
    WEBHOOK: "/api/payments/webhook" // POST (Stripe-Signature header required)
  },

  CHECKOUT: {
    PREVIEW: "/api/checkout/preview", // POST
    PLACE_ORDER: "/api/checkout/place-order" // POST
  },

  CART: "/api/cart", // GET, DELETE
  CART_ITEMS: "/api/cart/items", // POST

  EVENTS: "/api/events",

  SPECIAL_EVENTS: "/api/special-events", // POST
  ADMIN_SPECIAL_EVENTS: "/api/admin/special-events", // GET, PUT, DELETE
  SPECIAL_EVENT_DEACTIVATE: (id) => `/api/admin/special-events/${id}/deactivate`, // PATCH
  SPECIAL_EVENT_ACTIVATE: (id) => `/api/admin/special-events/${id}/activate`, // PATCH
  ADMIN_DEALS: "/api/deals", // GET (admin list)
  TESTIMONIALS: "/api/testimonials", // GET (public, paginated), POST
  ADMIN_TESTIMONIALS: "/api/testimonials/admin", // GET (all), PUT /{id}/status

  COACHES_CORNER: "/api/coaches-corner", // POST (public registration)
  ADMIN_COACHES_CORNER: "/api/admin/coaches-corner", // GET, PUT /{id}/verify, /{id}/status, /{id}/invoice
  ADMIN_CONTACT: "/api/admin/contact", // GET, PUT
  ADMIN_VOUCHERS: "/api/admin/vouchers", // GET, POST, PUT, DELETE
  VOUCHER_DEACTIVATE: (id) => `/api/admin/vouchers/${id}/deactivate`, // PATCH
  VOUCHER_ACTIVATE: (id) => `/api/admin/vouchers/${id}/activate`, // PATCH
  VOUCHERS: "/api/vouchers", // GET
  VOUCHERS_BUY: "/api/vouchers/buy", // POST
  FEATURED_EVENTS: "/api/featured-events", // GET (public, active)
  ADMIN_FEATURED_EVENTS: "/api/featured-events/admin", // GET, POST, PUT, DELETE
  POLICY: (slug) => `/api/policy/${slug}`, // GET (public)
  ADMIN_POLICY_SECTIONS: (slug) => `/api/admin/policy/${slug}/sections`, // GET, POST
  ADMIN_POLICY_SECTION_BY_ID: (id) => `/api/admin/policy/sections/${id}`, // PUT, DELETE
  ADMIN_POLICY_REORDER: (slug) => `/api/admin/policy/${slug}/reorder`, // PATCH
  DISCOVER_ITEMS: "/api/discover-items", // GET (public active)
  ADMIN_DISCOVER_ITEMS: "/api/admin/discover-items", // GET, POST
  ADMIN_DISCOVER_ITEM_BY_ID: (id) => `/api/admin/discover-items/${id}`, // PUT, DELETE
  ADMIN_DISCOVER_REORDER: "/api/admin/discover-items/reorder", // PATCH
  ADMIN_DISCOVER_TOGGLE: (id) => `/api/admin/discover-items/${id}/toggle-active`, // PATCH
};

window.API_BASE_URL = API_BASE_URL;
window.ENDPOINTS = ENDPOINTS;