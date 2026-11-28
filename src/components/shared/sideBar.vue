<template>
  <div id="sidebar">
    <!-- Overlay موبایل -->
    <b-collapse v-model="mobileOpen" class="d-lg-none">
      <div class="position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-50" @click="mobileOpen = false"></div>
    </b-collapse>

    <!-- Sidebar -->
    <div class="sidebar d-flex flex-column" :class="{ 'sidebar-open': mobileOpen }">
      <!-- Logo -->
      <router-link to="/dashboard" class="p-3 d-flex justify-content-center border-bottom logo-wrapper">
        <img src="../../assets/images/logo.png" alt="Logo" class="img-fluid" />
      </router-link>

      <div class="menu-items-wrapper">
        <div v-for="item in menuItems" :key="item.name" class="w-100">
          <b-nav-item v-if="!item.children && checkPermission(item.permissions)" @click="mobileOpen = false"
            :to="item.link" class="menu-item" :class="{ 'active': isActiveRoute(item.link) }">
            <i :class="item.icon + ' me-2'"></i>
            <span>{{ item.name }}</span>
          </b-nav-item>

          <!-- آیتم با زیرمنو -->
          <div v-else-if="checkPermission(item.permissions, 'or')" class="menu-group">
            <button class="navItem btn w-100 text-start menu-group-btn"
              :class="{ 'has-active-child': hasActiveChild(item) }" @click="toggleSubmenu(item)">
              <i :class="item.icon + ' me-2'"></i>
              <span>{{ item.name }}</span>
              <i class="ms-auto bi" :class="openSubmenuStates[item.name] ? 'bi-chevron-up' : 'bi-chevron-down'"></i>
            </button>
            <b-collapse v-model="openSubmenuStates[item.name]" class="submenu-wrapper">
              <b-nav vertical>
                <template v-for="child in item.children" :key="child.name">
                  <b-nav-item @click="mobileOpen = false" v-if="checkPermission(child.permissions)" :to="child.link" class="submenu-item"
                    :class="{ 'active': isActiveRoute(child.link) }">
                    <i :class="child.icon + ' me-2'"></i>
                    <span>{{ child.name }}</span>
                  </b-nav-item>
                </template>
              </b-nav>
            </b-collapse>
          </div>
        </div>
      </div>
    </div>

    <!-- Toggle Button موبایل -->
    <b-button variant="primary" class="d-lg-none mobile-toggle-btn" @click="mobileOpen = !mobileOpen">
      <i class="bi-list"></i>
    </b-button>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from "vue";
import { BNav, BNavItem, BButton, BCollapse } from "bootstrap-vue-3";
import { useAdmin } from '@/stores/modules/admin';
import { useRoute } from "vue-router";

const store = useAdmin();
const checkPermission = store.checkPermission;
const route = useRoute();

const mobileOpen = ref(true);
const windowWidth = ref(window.innerWidth);
const openSubmenuStates = ref({});
const openSubmenu = ref(null);

const isActiveRoute = (link) => {
  if (!link) return false;
  return route.path === link;
};

const hasActiveChild = (item) => {
  if (!item.children) return false;
  return item.children.some(child =>
    child.link && (route.path === child.link || route.path.startsWith(child.link + '/'))
  );
};

const autoOpenSubmenu = () => {
  menuItems.value.forEach(item => {
    if (item.children) {
      const hasActive = item.children.some(child =>
        child.link && (route.path === child.link || route.path.startsWith(child.link + '/'))
      );
      if (hasActive) {
        openSubmenuStates.value[item.name] = true;
        openSubmenu.value = item.name;
      }
    }
  });
};

const toggleSubmenu = (item) => {
  openSubmenuStates.value[item.name] = !openSubmenuStates.value[item.name];
  openSubmenu.value = openSubmenuStates.value[item.name] ? item.name : null;
};

const menuItems = ref([
  {
    name: "داشبورد",
    permissions: ['dashboard_view'],
    link: "/dashboard",
    icon: "bi-house-fill"
  },
  {
    name: "کاربران",
    permissions: ['user_view', 'role_view', 'manager_view'],
    icon: "bi-people-fill",
    children: [
      {
        name: "لیست کاربران",
        permissions: ['user_view'],
        link: "/users",
        icon: "bi-list-ul"
      },
      {
        name: "نقش ها",
        permissions: ['role_view'],
        link: "/users/roles",
        icon: "bi-person-badge"
      },
      {
        name: "مدیران",
        permissions: ['manager_view'],
        link: "/users/managers",
        icon: "bi-person-check"
      },
    ],
  },
  {
    name: "کیف پول",
    icon: "bi-wallet2",
    permissions: ['wallet_view'],
    children: [
      {
        name: "کیف پول",
        permissions: ['wallet_view'],
        link: "/wallets",
        icon: "bi-list-ul"
      },
    ],
  },
  {
    name: "محصولات",
    permissions: ['wallet_view', 'attributes_view', 'category_view', 'product_view', 'product_store', 'specifications_view'],
    icon: "bi-box-seam",
    children: [
      {
        name: "انواع محصول",
        permissions: ['producttype_view'],
        link: "/products/product-types",
        icon: "bi-tags"
      },
      {
        name: "ویژگی‌ها",
        permissions: ['productattribute_view'],
        link: "/products/product-attributes",
        icon: "bi-sliders"
      },
      {
        name: "دسته‌بندی‌ها",
        permissions: ['category_view'],
        link: "/products/categories",
        icon: "bi-tags"
      },
      {
        name: "محصولات",
        permissions: ['product_view'],
        link: "/products",
        icon: "bi-bag"
      },
      {
        name: "افزودن محصول",
        permissions: ['product_store'],
        link: "/products/create",
        icon: "bi-plus-square"
      },
      {
        name: "مشخصات",
        permissions: ['specifications_view'],
        link: "/products/specification",
        icon: "bi-table"
      },
    ],
  },
  {
    name: "کتاب‌های چاپی",
    permissions: ['product_view', 'product_store'],
    icon: "bi-book",
    children: [
      {
        name: "لیست کتاب‌ها",
        permissions: ['product_view'],
        link: "/books",
        icon: "bi-journal-text"
      },
      {
        name: "افزودن کتاب",
        permissions: ['product_store'],
        link: "/books/create",
        icon: "bi-plus-square"
      },
    ],
  },
  {
    name: "فایل ها",
    permissions: ['file_view', 'filecategory_view'],
    icon: "bi-files",
    children: [
      {
        name: "دسته‌بندی‌ها",
        permissions: ['filecategory_view'],
        link: "/files/categories",
        icon: "bi-tags"
      },
      {
        name: "فایل ها",
        permissions: ['file_view'],
        link: "/files",
        icon: "bi-files"
      },
    ],
  },
  {
    name: "گواهینامه ها",
    permissions: ['certificate_view'],
    icon: "bi-files",
    link: "/certificates",
  },
  {
    name: "فروشگاه",
    icon: "bi-shop",
    permissions: ['coupon_view', 'shipping_view'],
    children: [
      {
        name: "تخفیفات",
        permissions: ['coupon_view'],
        link: "/shop/coupons",
        icon: "bi-percent"
      },
      {
        name: "حمل و نقل",
        permissions: ['shipping_view'],
        link: "/shop/shipping",
        icon: "bi-truck"
      },
    ],
  },
  {
    name: "دیدگاه‌ها",
    permissions: ['comment_products', 'comment_blogs'],
    icon: "bi-chat-dots",
    children: [
      {
        name: "کامنت",
        permissions: ['comment_blogs'],
        link: "/comments",
        icon: "bi-journal"
      },
    ],
  },
  {
    name: "سفارشات",
    permissions: ['order_view', 'order_today', 'order_store'],
    icon: "bi-basket3",
    children: [
      {
        name: "لیست",
        permissions: ['order_view'],
        link: "/orders",
        icon: "bi-list-check"
      },
      {
        name: "افزودن دستی",
        permissions: ['order_store'],
        link: "/orders/create",
        icon: "bi-plus-square"
      },
    ],
  },
  {
    name: "پایش دانشجویان",
    permissions: ['order_view'],
    icon: "bi-mortarboard",
    link: "/reports/students-progress",
  },
  {
    name: "نیوتاک",
    permissions: ['discourse_view'],
    icon: "bi-chat",
    children: [
      {
        name: "دسته‌بندی‌ها",
        permissions: ['discourse_view'],
        link: "/discourse/categories",
        icon: "bi-tags"
      },
      {
        name: "مهمان ها",
        permissions: ['discourse_view'],
        link: "/discourse/guest/list",
        icon: "bi-tags"
      },
      {
        name: "لیست گفت‌وگو",
        permissions: ['discourse_view'],
        link: "/discourse/list",
        icon: "bi-file-text"
      },
    ],
  },
  {
    name: "مقالات",
    permissions: ['articlecategory_view', 'article_view'],
    icon: "bi-journal",
    children: [
      {
        name: "دسته‌بندی‌ها",
        permissions: ['articlecategory_view'],
        link: "/articles/categories",
        icon: "bi-tags"
      },
      {
        name: "لیست مقالات",
        permissions: ['article_view'],
        link: "/articles/list",
        icon: "bi-file-text"
      },
    ],
  },
  {
    name: "تنظیمات",
    permissions: ['setting_view'],
    icon: "bi-gear",
    link: "/settings",
  },
  {
    name: "جلسات مشاوره (نیومیت)",
    permissions: ['setting_view'],
    icon: "bi-calendar2-check",
    link: "/consultations",
  },
]);

const updateWidth = () => (windowWidth.value = window.innerWidth);

watch(() => route.path, () => {
  autoOpenSubmenu();
}, { immediate: true });

onMounted(() => {
  window.addEventListener("resize", updateWidth);
  autoOpenSubmenu();
});
onBeforeUnmount(() => window.removeEventListener("resize", updateWidth));
</script>

<style scoped>
.sidebar {
  width: 260px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  height: 100vh;
  overflow-y: auto;
  overflow-x: hidden;
  position: fixed;
  right: 0;
  top: 0;
  z-index: 1000;
  background: #1a1f2e;
  color: #e4e6eb;
  box-shadow: -2px 0 8px rgba(0, 0, 0, 0.05);
}

.sidebar::-webkit-scrollbar {
  width: 4px;
}

.sidebar::-webkit-scrollbar-track {
  background: #2d3348;
}

.sidebar::-webkit-scrollbar-thumb {
  background: #4a5568;
  border-radius: 4px;
}

.sidebar::-webkit-scrollbar-thumb:hover {
  background: #5a6578;
}

.logo-wrapper {
  border-bottom: 1px solid #2d3348 !important;
  padding: 1.25rem !important;
  background: #1a1f2e;
}

.logo-wrapper img {
  max-height: 40px;
}

.menu-items-wrapper {
  padding: 0.75rem 0;
}

.menu-item {
  display: flex !important;
  align-items: center !important;
  padding: 0.625rem 1.25rem !important;
  margin: 0.25rem 0.75rem !important;
  border-radius: 10px !important;
  color: #cfd8e3 !important;
  transition: all 0.2s ease !important;
  cursor: pointer !important;
  font-size: 0.875rem !important;
  font-weight: 500 !important;
}

.menu-item:hover {
  background: #2d3348 !important;
  color: #ffffff !important;
}

.menu-item.active {
  background: linear-gradient(135deg, #3b82f6, #2563eb) !important;
  color: white !important;
  box-shadow: 0 2px 6px rgba(59, 130, 246, 0.3);
}

.menu-item i {
  font-size: 1.125rem;
  width: 1.5rem;
}

.menu-group {
  margin: 0.25rem 0;
}

.menu-group-btn {
  display: flex !important;
  align-items: center !important;
  padding: 0.625rem 1.25rem !important;
  margin: 0.25rem 0.75rem !important;
  border-radius: 10px !important;
  background: transparent !important;
  color: #cfd8e3 !important;
  border: none !important;
  transition: all 0.2s ease !important;
  cursor: pointer !important;
  font-size: 0.875rem !important;
  font-weight: 500 !important;
}

.menu-group-btn:hover {
  background: #2d3348 !important;
  color: #ffffff !important;
}

.menu-group-btn.has-active-child {
  background: rgba(59, 130, 246, 0.15) !important;
  color: #3b82f6 !important;
}

.menu-group-btn i:first-child {
  font-size: 1.125rem;
  width: 1.5rem;
}

.menu-group-btn .bi-chevron-up,
.menu-group-btn .bi-chevron-down {
  font-size: 0.75rem;
  transition: transform 0.2s ease;
}

.submenu-wrapper {
  margin-right: 0.5rem;
}

.submenu-item {
  display: flex !important;
  align-items: center !important;
  padding: 0.5rem 1.25rem 0.5rem 1rem !important;
  margin: 0.125rem 0.75rem !important;
  border-radius: 8px !important;
  color: #858d9d !important;
  font-size: 0.8125rem !important;
  transition: all 0.2s ease !important;
  cursor: pointer !important;
}

.submenu-item:hover {
  background: #2d3348 !important;
  color: #e4e6eb !important;
}

.submenu-item.active {
  background: rgba(59, 130, 246, 0.2) !important;
  color: #3b82f6 !important;
  border-right: 2px solid #3b82f6;
}

.submenu-item i {
  font-size: 0.875rem;
  width: 1.25rem;
}

.mobile-toggle-btn {
  position: fixed;
  top: 1rem;
  right: 1rem;
  z-index: 1100;
  border-radius: 8px;
  padding: 0.5rem 0.75rem;
  background: #1a1f2e;
  border: none;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

.mobile-toggle-btn:hover {
  background: #2d3348;
}

@media (max-width: 991px) {
  .sidebar {
    position: fixed;
    top: 0;
    right: 0;
    width: 280px;
    z-index: 1050;
    transform: translateX(100%);
    transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  }

  .sidebar-open {
    transform: translateX(0);
    box-shadow: -4px 0 20px rgba(0, 0, 0, 0.3);
  }
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

a.nav-link i,
a.nav-link span {
  color: #cfd8e3 !important;
}

a.nav-link {
  color: #cfd8e3 !important;
}

@media (max-width: 991.98px) {
  .menu-items-wrapper {
    padding: 0.5rem 0;
  }

  .menu-item,
  .menu-group-btn {
    padding: 0.75rem 1rem !important;
    margin: 0.25rem 0.5rem !important;
    font-size: 0.9375rem !important;
  }

  .submenu-item {
    padding: 0.625rem 1rem 0.625rem 0.75rem !important;
    margin: 0.125rem 0.5rem !important;
    font-size: 0.875rem !important;
  }

  .mobile-toggle-btn {
    padding: 0.625rem 0.875rem;
    font-size: 1.125rem;
  }
}

@media (max-width: 400px) {
  .sidebar {
    width: 240px;
  }

  .menu-item,
  .menu-group-btn {
    padding: 0.625rem 0.875rem !important;
    font-size: 0.875rem !important;
  }

  .submenu-item {
    padding: 0.5rem 0.875rem 0.5rem 0.625rem !important;
    font-size: 0.8125rem !important;
  }

  .logo-wrapper img {
    max-height: 32px;
  }
}

@media (min-width: 992px) {
  .mobile-toggle-btn {
    display: none !important;
  }
}
</style>