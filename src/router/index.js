import { createRouter, createWebHistory } from "vue-router";
import login from "../views/login.vue";
import dashboard from "../views/dashboard/dashboard.vue";

const routes = [
  { path: "/login", name: "login", component: login },
  { path: "/dashboard", name: "dashboard", component: dashboard },
  {
    path: "/users",
    name: "users-list",
    component: () => import("@/views/users/User/list.vue"),
  },
  {
    path: "/users/create",
    name: "users-create",
    component: () => import("@/views/users/User/create.vue"),
  },

  {
    path: "/users/:id/edit",
    name: "users-edit",
    component: () => import("@/views/users/User/edit.vue"),
  },
  {
    path: "/users/:id/addresses",
    name: "users-addresses",
    component: () => import("@/views/users/Address/list.vue"),
  },
  {
    path: "/users/:id/addresses/create",
    name: "users-addresses-create",
    component: () => import("@/views/users/Address/create.vue"),
  },
  {
    path: "/users/:id/addresses/:address/edit",
    name: "users-addresses-edit",
    component: () => import("@/views/users/Address/edit.vue"),
  },
  {
    path: "/users/managers",
    name: "users-managers",
    component: () => import("@/views/users/Manager/list.vue"),
  },
  {
    path: "/users/managers/create",
    name: "users-managers-create",
    component: () => import("@/views/users/Manager/create.vue"),
  },
  {
    path: "/users/managers/:id/edit",
    name: "users-managers-edit",
    component: () => import("@/views/users/Manager/edit.vue"),
  },

  {
    path: "/users/roles",
    name: "users-roles",
    component: () => import("@/views/users/Role/list.vue"),
  },
  {
    path: "/users/roles/create",
    name: "users-roles-create",
    component: () => import("@/views/users/Role/create.vue"),
  },
  {
    path: "/users/roles/:id/edit",
    name: "users-roles-edit",
    component: () => import("@/views/users/Role/edit.vue"),
  },
  {
    path: "/wallets",
    name: "wallets",
    component: () => import("@/views/wallet/Wallet/list.vue"),
  },
  {
    path: "/files/categories",
    name: "files-categories",
    component: () => import("@/views/files/Category/list.vue"),
  },
  {
    path: "/files/categories/create",
    name: "files-categories-create",
    component: () => import("@/views/files/Category/create.vue"),
  },
  {
    path: "/files/categories/:id/edit",
    name: "files-categories-edit",
    component: () => import("@/views/files/Category/edit.vue"),
  },

  {
    path: "/files",
    name: "files-list",
    component: () => import("@/views/files/File/list.vue"),
  },
  {
    path: "/files/create",
    name: "files-create",
    component: () => import("@/views/files/File/create.vue"),
  },
  {
    path: "/files/:id/edit",
    name: "files-edit",
    component: () => import("@/views/files/File/edit.vue"),
  },

  {
    path: "/products/product-types/create",
    name: "products-product-types-create",
    component: () => import("@/views/products/ProductType/create.vue"),
  },
  {
    path: "/products/product-types/:id/edit",
    name: "products-product-types-edit",
    component: () => import("@/views/products/ProductType/edit.vue"),
  },

  {
    path: "/products/product-types",
    name: "products-product-types",
    component: () => import("@/views/products/ProductType/list.vue"),
  },
  {
    path: "/products/attributes/create",
    name: "products-attributes-create",
    component: () => import("@/views/products/Attribute/create.vue"),
  },
  {
    path: "/products/attributes/:id/edit",
    name: "products-attributes-edit",
    component: () => import("@/views/products/Attribute/edit.vue"),
  },

  {
    path: "/products/attributes",
    name: "products-attributes",
    component: () => import("@/views/products/Attribute/list.vue"),
  },
  {
    path: "/products/attributes/:id/values",
    name: "products-attribute-values",
    component: () => import("@/views/products/Attribute/AttributeValues.vue"),
  },
  {
    path: "/products/categories",
    name: "products-categories",
    component: () => import("@/views/products/Category/list.vue"),
  },
  {
    path: "/products/categories/create",
    name: "products-categories-create",
    component: () => import("@/views/products/Category/create.vue"),
  },
  {
    path: "/products/categories/:id/edit",
    name: "products-categories-edit",
    component: () => import("@/views/products/Category/edit.vue"),
  },

  {
    path: "/products/product-attributes",
    name: "products-attributes",
    component: () => import("@/views/products/ProductAttributes/list.vue"),
  },

  {
    path: "/products",
    name: "products-list",
    component: () => import("@/views/products/Product/list.vue"),
  },
  {
    path: "/products/create",
    name: "products-create",
    component: () => import("@/views/products/Product/create.vue"),
  },
  {
    path: "/products/:id/edit",
    name: "products-edit",
    component: () => import("@/views/products/Product/edit.vue"),
  },
  {
    path: "/books",
    name: "books-list",
    component: () => import("@/views/books/list.vue"),
  },
  {
    path: "/books/create",
    name: "books-create",
    component: () => import("@/views/books/create.vue"),
  },
  {
    path: "/books/:id/edit",
    name: "books-edit",
    component: () => import("@/views/books/edit.vue"),
  },
  {
    path: "/webinars",
    name: "webinars-list",
    component: () => import("@/views/webinars/list.vue"),
  },
  {
    path: "/webinars/create",
    name: "webinars-create",
    component: () => import("@/views/webinars/create.vue"),
  },
  {
    path: "/webinars/:id/edit",
    name: "webinars-edit",
    component: () => import("@/views/webinars/edit.vue"),
  },
  {
    path: "/settings",
    name: "settings",
    component: () => import("@/views/settings/index.vue"),
  },

  {
    path: "/content/stories",
    name: "content-stories",
    component: () => import("@/views/content/Story/list.vue"),
  },

  {
    path: "/content/stories/create",
    name: "content-stories-create",
    component: () => import("@/views/content/Story/create.vue"),
  },
  {
    path: "/content/stories/:id/edit",
    name: "content-stories-edit",
    component: () => import("@/views/content/Story/edit.vue"),
  },
  {
    path: "/content/sliders",
    name: "content-sliders",
    component: () => import("@/views/content/Slider/list.vue"),
  },

  {
    path: "/content/sliders/create",
    name: "content-sliders-create",
    component: () => import("@/views/content/Slider/create.vue"),
  },
  {
    path: "/content/sliders/:id/edit",
    name: "content-sliders-edit",
    component: () => import("@/views/content/Slider/edit.vue"),
  },

  {
    path: "/content/menus",
    name: "content-menus",
    component: () => import("@/views/content/Menu/list.vue"),
  },

  {
    path: "/content/menus/create",
    name: "content-menus-create",
    component: () => import("@/views/content/Menu/create.vue"),
  },

  {
    path: "/content/menus/:id/edit",
    name: "content-menus-edit",
    component: () => import("@/views/content/Menu/edit.vue"),
  },
  {
    path: "/content/banners",
    name: "content-banners",
    component: () => import("@/views/content/Banner/list.vue"),
  },

  {
    path: "/content/banners/create",
    name: "content-banners-create",
    component: () => import("@/views/content/Banner/create.vue"),
  },

  {
    path: "/content/banners/:id/edit",
    name: "content-banners-edit",
    component: () => import("@/views/content/Banner/edit.vue"),
  },

  {
    path: "/articles/list",
    name: "articles-list",
    component: () => import("@/views/articles/Article/list.vue"),
  },
  {
    path: "/articles/create",
    name: "articles-create",
    component: () => import("@/views/articles/Article/create.vue"),
  },
  {
    path: "/articles/:id/edit",
    name: "articles-edit",
    component: () => import("@/views/articles/Article/edit.vue"),
  },
  {
    path: "/articles/categories",
    name: "articles-categories",
    component: () => import("@/views/articles/Category/list.vue"),
  },
  {
    path: "/articles/categories/create",
    name: "articles-categories-create",
    component: () => import("@/views/articles/Category/create.vue"),
  },
  {
    path: "/articles/categories/:id/edit",
    name: "articles-categories-edit",
    component: () => import("@/views/articles/Category/edit.vue"),
  },
  // discourse

  {
    path: "/discourse/list",
    name: "discourse-list",
    component: () => import("@/views/discourse/discourse/list.vue"),
  },
  {
    path: "/discourse/create",
    name: "discourse-create",
    component: () => import("@/views/discourse/discourse/create.vue"),
  },
  {
    path: "/discourse/:id/edit",
    name: "discourse-edit",
    component: () => import("@/views/discourse/discourse/edit.vue"),
  },
  {
    path: "/discourse/guest/list",
    name: "discourse-guest-list",
    component: () => import("@/views/discourse/guest/list.vue"),
  },
  {
    path: "/discourse/guest/create",
    name: "discourse-guest-create",
    component: () => import("@/views/discourse/guest/create.vue"),
  },
  {
    path: "/discourse/guest/:id/edit",
    name: "discourse-guest-edit",
    component: () => import("@/views/discourse/guest/edit.vue"),
  },
  {
    path: "/discourse/categories",
    name: "discourse-categories",
    component: () => import("@/views/discourse/category/list.vue"),
  },
  {
    path: "/discourse/categories/create",
    name: "discourse-categories-create",
    component: () => import("@/views/discourse/category/create.vue"),
  },
  {
    path: "/discourse/categories/:id/edit",
    name: "discourse-categories-edit",
    component: () => import("@/views/discourse/category/edit.vue"),
  },

  {
    path: "/reports/users",
    name: "reports-users",
    component: () => import("@/views/reports/Users.vue"),
  },
  {
    path: "/reports/orders",
    name: "reports-orders",
    component: () => import("@/views/reports/Orders.vue"),
  },
  {
    path: "/reports/products",
    name: "reports-products",
    component: () => import("@/views/reports/Products.vue"),
  },

  {
    path: "/reports/students-progress",
    name: "reports-students-progress",
    component: () => import("@/views/reports/StudentsProgress.vue"),
  },

  {
    path: "/shop/coupons",
    name: "shop-coupons",
    component: () => import("@/views/shop/Coupons/list.vue"),
  },
  {
    path: "/shop/coupons/create",
    name: "shop-coupons-create",
    component: () => import("@/views/shop/Coupons/create.vue"),
  },
  {
    path: "/shop/coupons/:id/edit",
    name: "shop-coupons-edit",
    component: () => import("@/views/shop/Coupons/edit.vue"),
  },
  {
    path: "/shop/shipping",
    name: "shop-shipping",
    component: () => import("@/views/shop/Shipping/list.vue"),
  },

  {
    path: "/shop/shipping/create",
    name: "shop-shipping-create",
    component: () => import("@/views/shop/Shipping/create.vue"),
  },

  {
    path: "/shop/shipping/:id/edit",
    name: "shop-shipping-edit",
    component: () => import("@/views/shop/Shipping/edit.vue"),
  },
  //
  {
    path: "/certificates",
    name: "certificates-list",
    component: () => import("@/views/certificates/list.vue"),
  },

  {
    path: "/certificates/create",
    name: "certificates-create",
    component: () => import("@/views/certificates/create.vue"),
  },

  {
    path: "/comments",
    name: "comments",
    component: () => import("@/views/comments/list.vue"),
  },
  {
    path: "/location/provinces/list",
    name: "location-province-list",
    component: () => import("@/views/location/Province/list.vue"),
  },

  {
    path: "/location/provinces/create",
    name: "location-province-create",
    component: () => import("@/views/location/Province/create.vue"),
  },

  {
    path: "/location/provinces/:id/edit",
    name: "location-province-edit",
    component: () => import("@/views/location/Province/edit.vue"),
  },
  {
    path: "/location/cities/list",
    name: "location-cities-list",
    component: () => import("@/views/location/City/list.vue"),
  },

  {
    path: "/location/cities/create",
    name: "location-cities-create",
    component: () => import("@/views/location/City/create.vue"),
  },

  {
    path: "/location/cities/:id/edit",
    name: "location-cities-edit",
    component: () => import("@/views/location/City/edit.vue"),
  },

  {
    path: "/orders/today",
    name: "orders-today",
    component: () => import("@/views/orders/today.vue"),
  },
  {
    path: "/orders",
    name: "orders-list",
    component: () => import("@/views/orders/list.vue"),
  },
  {
    path: "/orders/create",
    name: "orders-create",
    component: () => import("@/views/orders/create.vue"),
  },
  {
    path: "/orders/:id",
    name: "orders-show",
    component: () => import("@/views/orders/show.vue"),
  },
  {
    path: "/consultations",
    name: "consultations-admin",
    component: () => import("@/views/consultations/index.vue"),
  },
  { path: "/:pathMatch(.*)*", redirect: "/dashboard" },
];
const router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;