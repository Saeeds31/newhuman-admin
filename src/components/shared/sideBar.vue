<template>
  <div id="sidebar" dir="rtl">
    <!-- Overlay موبایل -->
    <b-collapse v-model="mobileOpen" class="d-lg-none">
      <div
        class="sidebar-backdrop position-fixed top-0 start-0 w-100 h-100"
        @click="mobileOpen = false"
      ></div>
    </b-collapse>

    <!-- Sidebar -->
    <aside
      class="sidebar d-flex flex-column"
      :class="{ 'sidebar-open': mobileOpen }"
      aria-label="منوی مدیریت پنل"
    >
      <!-- خط نور طلایی بالای سایدبار -->
      <div class="sidebar-top-glow" aria-hidden="true"></div>

      <!-- هدر لوگو و هویت برند -->
      <router-link
        to="/dashboard"
        class="logo-wrapper text-decoration-none"
        @click="windowWidth < 992 && (mobileOpen = false)"
      >
        <div class="logo-badge">
          <img src="../../assets/images/logo.png" alt="نیوهیومن" />
        </div>
        <div class="brand-meta">
          <span class="brand-title">نیوهیومن</span>
          <span class="brand-subtitle">پنل مدیریت و راهبری</span>
        </div>
        <span class="brand-dot" aria-hidden="true"></span>
      </router-link>

      <!-- فهرست منوها با دسته‌بندی بصری -->
      <div class="menu-items-wrapper flex-grow-1">
        <div v-for="item in menuItems" :key="item.name" class="w-100">
          <!-- تیتر دسته‌بندی اختیاری -->
          <div
            v-if="item.sectionLabel && canShowItem(item)"
            class="menu-section-label"
          >
            {{ item.sectionLabel }}
          </div>

          <!-- آیتم تکی -->
          <b-nav-item
            v-if="!item.children && checkPermission(item.permissions)"
            @click="windowWidth < 992 && (mobileOpen = false)"
            :to="item.link"
            class="menu-item"
            :class="{ active: isActiveRoute(item.link) }"
          >
            <span class="menu-icon-box">
              <i :class="item.icon"></i>
            </span>
            <span class="menu-label">{{ item.name }}</span>
          </b-nav-item>

          <!-- آیتم دارای زیرمنو -->
          <div
            v-else-if="item.children && checkPermission(item.permissions, 'or')"
            class="menu-group"
            :class="{ 'is-open': openSubmenuStates[item.name] }"
          >
            <button
              type="button"
              class="navItem btn w-100 menu-group-btn"
              :class="{
                'has-active-child': hasActiveChild(item),
                'is-expanded': openSubmenuStates[item.name],
              }"
              @click="toggleSubmenu(item)"
            >
              <span class="menu-icon-box">
                <i :class="item.icon"></i>
              </span>
              <span class="menu-label">{{ item.name }}</span>
              <i
                class="submenu-chevron bi"
                :class="
                  openSubmenuStates[item.name]
                    ? 'bi-chevron-up'
                    : 'bi-chevron-down'
                "
              ></i>
            </button>

            <b-collapse
              v-model="openSubmenuStates[item.name]"
              class="submenu-wrapper"
            >
              <b-nav vertical class="submenu-list">
                <template v-for="child in item.children" :key="child.name">
                  <b-nav-item
                    v-if="checkPermission(child.permissions)"
                    :to="child.link"
                    class="submenu-item"
                    :class="{ active: isActiveRoute(child.link) }"
                    @click="windowWidth < 992 && (mobileOpen = false)"
                  >
                    <span class="submenu-dot" aria-hidden="true"></span>
                    <i :class="child.icon" class="submenu-icon"></i>
                    <span class="submenu-label">{{ child.name }}</span>
                  </b-nav-item>
                </template>
              </b-nav>
            </b-collapse>
          </div>
        </div>
      </div>

      <!-- فوتر ظریف سایدبار -->
      <div class="sidebar-footer">
        <div class="status-pill">
          <span class="status-indicator"></span>
          <span>سیستم مدیریت فعال</span>
        </div>
      </div>
    </aside>

    <!-- Toggle Button موبایل -->
    <b-button
      class="d-lg-none mobile-toggle-btn"
      aria-label="باز و بسته کردن منو"
      @click="mobileOpen = !mobileOpen"
    >
      <i :class="mobileOpen ? 'bi-x-lg' : 'bi-list'"></i>
    </b-button>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from "vue";
import { BNav, BNavItem, BButton, BCollapse } from "bootstrap-vue-3";
import { useAdmin } from "@/stores/modules/admin";
import { useRoute } from "vue-router";

const store = useAdmin();
const checkPermission = store.checkPermission;
const route = useRoute();

const mobileOpen = ref(window.innerWidth >= 992);
const windowWidth = ref(window.innerWidth);
const openSubmenuStates = ref({});
const openSubmenu = ref(null);

const canShowItem = (item) => {
  if (!item.children) return checkPermission(item.permissions);
  return checkPermission(item.permissions, "or");
};

const isActiveRoute = (link) => {
  if (!link) return false;
  return route.path === link;
};

const hasActiveChild = (item) => {
  if (!item.children) return false;
  return item.children.some(
    (child) =>
      child.link &&
      (route.path === child.link || route.path.startsWith(child.link + "/")),
  );
};

const autoOpenSubmenu = () => {
  menuItems.value.forEach((item) => {
    if (item.children) {
      const hasActive = item.children.some(
        (child) =>
          child.link &&
          (route.path === child.link || route.path.startsWith(child.link + "/")),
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
    sectionLabel: "نمای کلی",
    name: "داشبورد",
    permissions: ["dashboard_view"],
    link: "/dashboard",
    icon: "bi-house-fill",
  },
  {
    name: "پایش دانشجویان",
    permissions: ["order_view"],
    icon: "bi-mortarboard",
    link: "/reports/students-progress",
  },
  {
    sectionLabel: "آموزش و رویدادها",
    name: "محصولات",
    permissions: [
      "wallet_view",
      "attributes_view",
      "category_view",
      "product_view",
      "product_store",
      "specifications_view",
    ],
    icon: "bi-box-seam",
    children: [
      {
        name: "انواع محصول",
        permissions: ["producttype_view"],
        link: "/products/product-types",
        icon: "bi-tags",
      },
      {
        name: "ویژگی‌ها",
        permissions: ["productattribute_view"],
        link: "/products/product-attributes",
        icon: "bi-sliders",
      },
      {
        name: "دسته‌بندی‌ها",
        permissions: ["category_view"],
        link: "/products/categories",
        icon: "bi-tags",
      },
      {
        name: "محصولات",
        permissions: ["product_view"],
        link: "/products",
        icon: "bi-bag",
      },
      {
        name: "افزودن محصول",
        permissions: ["product_store"],
        link: "/products/create",
        icon: "bi-plus-square",
      },
      {
        name: "مشخصات",
        permissions: ["specifications_view"],
        link: "/products/specification",
        icon: "bi-table",
      },
    ],
  },
  {
    name: "وبینار و سمینار",
    permissions: ["product_view", "product_store"],
    icon: "bi-broadcast",
    children: [
      {
        name: "لیست رویدادها",
        permissions: ["product_view"],
        link: "/webinars",
        icon: "bi-calendar2-event",
      },
      {
        name: "افزودن وبینار / سمینار",
        permissions: ["product_store"],
        link: "/webinars/create",
        icon: "bi-plus-square",
      },
    ],
  },
  {
    name: "کتاب‌های چاپی",
    permissions: ["product_view", "product_store"],
    icon: "bi-book",
    children: [
      {
        name: "لیست کتاب‌ها",
        permissions: ["product_view"],
        link: "/books",
        icon: "bi-journal-text",
      },
      {
        name: "افزودن کتاب",
        permissions: ["product_store"],
        link: "/books/create",
        icon: "bi-plus-square",
      },
    ],
  },
  {
    name: "گواهینامه ها",
    permissions: ["certificate_view"],
    icon: "bi-patch-check",
    link: "/certificates",
  },
  {
    name: "فایل ها",
    permissions: ["file_view", "filecategory_view"],
    icon: "bi-folder2-open",
    children: [
      {
        name: "دسته‌بندی‌ها",
        permissions: ["filecategory_view"],
        link: "/files/categories",
        icon: "bi-tags",
      },
      {
        name: "فایل ها",
        permissions: ["file_view"],
        link: "/files",
        icon: "bi-files",
      },
    ],
  },
  {
    sectionLabel: "فروش و کاربران",
    name: "سفارشات",
    permissions: ["order_view", "order_today", "order_store"],
    icon: "bi-basket3",
    children: [
      {
        name: "لیست",
        permissions: ["order_view"],
        link: "/orders",
        icon: "bi-list-check",
      },
      {
        name: "افزودن دستی",
        permissions: ["order_store"],
        link: "/orders/create",
        icon: "bi-plus-square",
      },
    ],
  },
  {
    name: "کاربران",
    permissions: ["user_view", "role_view", "manager_view"],
    icon: "bi-people-fill",
    children: [
      {
        name: "لیست کاربران",
        permissions: ["user_view"],
        link: "/users",
        icon: "bi-list-ul",
      },
      {
        name: "نقش ها",
        permissions: ["role_view"],
        link: "/users/roles",
        icon: "bi-person-badge",
      },
      {
        name: "مدیران",
        permissions: ["manager_view"],
        link: "/users/managers",
        icon: "bi-person-check",
      },
    ],
  },
  {
    name: "کیف پول",
    icon: "bi-wallet2",
    permissions: ["wallet_view"],
    children: [
      {
        name: "کیف پول",
        permissions: ["wallet_view"],
        link: "/wallets",
        icon: "bi-list-ul",
      },
    ],
  },
  {
    name: "فروشگاه",
    icon: "bi-shop",
    permissions: ["coupon_view", "shipping_view"],
    children: [
      {
        name: "تخفیفات",
        permissions: ["coupon_view"],
        link: "/shop/coupons",
        icon: "bi-percent",
      },
      {
        name: "حمل و نقل",
        permissions: ["shipping_view"],
        link: "/shop/shipping",
        icon: "bi-truck",
      },
    ],
  },
  {
    sectionLabel: "محتوا و تعامل",
    name: "مقالات",
    permissions: ["articlecategory_view", "article_view"],
    icon: "bi-journal-richtext",
    children: [
      {
        name: "دسته‌بندی‌ها",
        permissions: ["articlecategory_view"],
        link: "/articles/categories",
        icon: "bi-tags",
      },
      {
        name: "لیست مقالات",
        permissions: ["article_view"],
        link: "/articles/list",
        icon: "bi-file-text",
      },
    ],
  },
  {
    name: "نیوتاک",
    permissions: ["discourse_view"],
    icon: "bi-chat-square-quote",
    children: [
      {
        name: "دسته‌بندی‌ها",
        permissions: ["discourse_view"],
        link: "/discourse/categories",
        icon: "bi-tags",
      },
      {
        name: "مهمان ها",
        permissions: ["discourse_view"],
        link: "/discourse/guest/list",
        icon: "bi-person-video2",
      },
      {
        name: "لیست گفت‌وگو",
        permissions: ["discourse_view"],
        link: "/discourse/list",
        icon: "bi-file-text",
      },
    ],
  },
  {
    name: "دیدگاه‌ها",
    permissions: ["comment_products", "comment_blogs"],
    icon: "bi-chat-dots",
    children: [
      {
        name: "کامنت",
        permissions: ["comment_blogs"],
        link: "/comments",
        icon: "bi-journal",
      },
    ],
  },
  {
    sectionLabel: "سیستم و مشاوره",
    name: "جلسات مشاوره (نیومیت)",
    permissions: ["setting_view"],
    icon: "bi-calendar2-check",
    link: "/consultations",
  },
  {
    name: "تنظیمات",
    permissions: ["setting_view"],
    icon: "bi-gear",
    link: "/settings",
  },
]);

const updateWidth = () => {
  windowWidth.value = window.innerWidth;
  if (windowWidth.value >= 992) {
    mobileOpen.value = true;
  }
};

watch(
  () => route.path,
  () => {
    autoOpenSubmenu();
  },
  { immediate: true },
);

onMounted(() => {
  window.addEventListener("resize", updateWidth);
  autoOpenSubmenu();
});
onBeforeUnmount(() => window.removeEventListener("resize", updateWidth));
</script>

<style scoped>
.sidebar-backdrop {
  z-index: 1040;
  background: rgba(12, 11, 10, 0.62);
  backdrop-filter: blur(4px);
}

.sidebar {
  width: 268px;
  height: 100vh;
  overflow-y: auto;
  overflow-x: hidden;
  position: fixed;
  right: 0;
  top: 0;
  z-index: 1050;
  background: linear-gradient(180deg, #181715 0%, #121110 100%);
  color: #e6e3dc;
  border-left: 1px solid rgba(255, 199, 60, 0.14);
  box-shadow: -10px 0 34px rgba(0, 0, 0, 0.34);
  transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);
}

.sidebar-top-glow {
  position: sticky;
  top: 0;
  z-index: 5;
  height: 2px;
  width: 100%;
  background: linear-gradient(
    90deg,
    transparent 0%,
    rgba(255, 199, 60, 0.75) 50%,
    transparent 100%
  );
}

.sidebar::-webkit-scrollbar {
  width: 4px;
}

.sidebar::-webkit-scrollbar-track {
  background: transparent;
}

.sidebar::-webkit-scrollbar-thumb {
  background: rgba(255, 199, 60, 0.2);
  border-radius: 99px;
}

.sidebar::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 199, 60, 0.42);
}

/* هدر لوگو */
.logo-wrapper {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1.15rem 1.15rem 1rem;
  margin: 0.5rem 0.75rem 0.25rem;
  border-radius: 16px;
  background: linear-gradient(
    135deg,
    rgba(255, 199, 60, 0.09) 0%,
    rgba(255, 255, 255, 0.02) 100%
  );
  border: 1px solid rgba(255, 199, 60, 0.18);
  transition:
    border-color 0.2s ease,
    background 0.2s ease;
}

.logo-wrapper:hover {
  border-color: rgba(255, 199, 60, 0.4);
  background: linear-gradient(
    135deg,
    rgba(255, 199, 60, 0.14) 0%,
    rgba(255, 255, 255, 0.03) 100%
  );
}

.logo-badge {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: #ffffff;
  padding: 5px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.35);
}

.logo-badge img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.brand-meta {
  display: flex;
  flex-direction: column;
  text-align: right;
  min-width: 0;
  flex: 1;
}

.brand-title {
  font-size: 0.92rem;
  font-weight: 800;
  color: #ffffff;
  line-height: 1.3;
  letter-spacing: -0.01em;
}

.brand-subtitle {
  font-size: 0.7rem;
  font-weight: 500;
  color: rgba(255, 199, 60, 0.85);
  line-height: 1.35;
}

.brand-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #ffc73c;
  box-shadow: 0 0 10px rgba(255, 199, 60, 0.85);
  flex-shrink: 0;
}

/* تیتر دسته‌بندی منوها */
.menu-items-wrapper {
  padding: 0.35rem 0 1.25rem;
}

.menu-section-label {
  padding: 0.85rem 1.2rem 0.3rem;
  font-size: 0.68rem;
  font-weight: 700;
  color: rgba(230, 227, 220, 0.42);
  text-align: right;
  letter-spacing: 0.01em;
  user-select: none;
}

/* آیتم اصلی منو */
.menu-item,
:deep(.menu-item .nav-link) {
  display: flex !important;
  align-items: center !important;
  gap: 0.65rem !important;
  padding: 0.56rem 0.85rem !important;
  margin: 0.18rem 0.75rem !important;
  border-radius: 12px !important;
  color: #d7d3c8 !important;
  background: transparent !important;
  border: 1px solid transparent !important;
  transition: all 0.18s ease !important;
  cursor: pointer !important;
  font-size: 0.84rem !important;
  font-weight: 500 !important;
  text-align: right !important;
}

:deep(.menu-item) {
  padding: 0 !important;
  margin: 0 !important;
}

.menu-icon-box {
  width: 30px;
  height: 30px;
  border-radius: 9px;
  background: rgba(255, 255, 255, 0.045);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: all 0.18s ease;
}

.menu-icon-box i {
  font-size: 0.98rem;
  color: #b9b3a4 !important;
  transition: color 0.18s ease;
}

.menu-label {
  flex: 1;
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  text-align: right;
}

:deep(.menu-item .nav-link:hover) {
  background: rgba(255, 255, 255, 0.055) !important;
  border-color: rgba(255, 199, 60, 0.14) !important;
  color: #ffffff !important;
}

:deep(.menu-item .nav-link:hover) .menu-icon-box {
  background: rgba(255, 199, 60, 0.14);
}

:deep(.menu-item .nav-link:hover) .menu-icon-box i {
  color: #ffc73c !important;
}

/* حالت فعال آیتم منو */
:deep(.menu-item.active .nav-link),
:deep(.menu-item .nav-link.router-link-exact-active) {
  background: linear-gradient(135deg, #ffc73c 0%, #e0ab24 100%) !important;
  border-color: rgba(255, 224, 130, 0.55) !important;
  color: #161513 !important;
  font-weight: 800 !important;
  box-shadow:
    0 10px 22px -10px rgba(255, 199, 60, 0.7),
    inset 0 1px 0 rgba(255, 255, 255, 0.45) !important;
}

:deep(.menu-item.active .nav-link) .menu-icon-box,
:deep(.menu-item .nav-link.router-link-exact-active) .menu-icon-box {
  background: rgba(22, 21, 19, 0.14);
}

:deep(.menu-item.active .nav-link) .menu-icon-box i,
:deep(.menu-item .nav-link.router-link-exact-active) .menu-icon-box i {
  color: #161513 !important;
}

/* دکمه گروه دارای زیرمنو */
.menu-group {
  margin: 0.12rem 0;
}

.menu-group-btn {
  display: flex !important;
  align-items: center !important;
  gap: 0.65rem !important;
  width: calc(100% - 1.5rem) !important;
  padding: 0.56rem 0.85rem !important;
  margin: 0.18rem 0.75rem !important;
  border-radius: 12px !important;
  background: transparent !important;
  color: #d7d3c8 !important;
  border: 1px solid transparent !important;
  transition: all 0.18s ease !important;
  cursor: pointer !important;
  font-size: 0.84rem !important;
  font-weight: 500 !important;
  text-align: right !important;
  box-shadow: none !important;
}

.menu-group-btn:hover {
  background: rgba(255, 255, 255, 0.055) !important;
  border-color: rgba(255, 199, 60, 0.14) !important;
  color: #ffffff !important;
}

.menu-group-btn:hover .menu-icon-box {
  background: rgba(255, 199, 60, 0.14);
}

.menu-group-btn:hover .menu-icon-box i {
  color: #ffc73c !important;
}

.menu-group-btn.is-expanded {
  background: rgba(255, 255, 255, 0.04) !important;
  color: #ffffff !important;
}

.menu-group-btn.has-active-child {
  background: rgba(255, 199, 60, 0.12) !important;
  border-color: rgba(255, 199, 60, 0.28) !important;
  color: #ffc73c !important;
  font-weight: 700 !important;
}

.menu-group-btn.has-active-child .menu-icon-box {
  background: rgba(255, 199, 60, 0.18);
}

.menu-group-btn.has-active-child .menu-icon-box i {
  color: #ffc73c !important;
}

.submenu-chevron {
  font-size: 0.72rem;
  color: rgba(215, 211, 200, 0.55);
  margin-right: auto;
  flex-shrink: 0;
  transition: color 0.18s ease;
}

.menu-group-btn:hover .submenu-chevron,
.menu-group-btn.has-active-child .submenu-chevron {
  color: #ffc73c;
}

/* زیرمنوها با خط راهنمای عمودی */
.submenu-wrapper {
  margin: 0.15rem 1.35rem 0.35rem 0.75rem;
  padding-right: 0.65rem;
  border-right: 1px solid rgba(255, 199, 60, 0.2);
}

:deep(.submenu-item) {
  padding: 0 !important;
  margin: 0 !important;
}

:deep(.submenu-item .nav-link) {
  display: flex !important;
  align-items: center !important;
  gap: 0.5rem !important;
  padding: 0.45rem 0.7rem !important;
  margin: 0.14rem 0 !important;
  border-radius: 9px !important;
  color: #9e998d !important;
  font-size: 0.79rem !important;
  font-weight: 500 !important;
  transition: all 0.16s ease !important;
  cursor: pointer !important;
  text-align: right !important;
}

.submenu-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: rgba(215, 211, 200, 0.28);
  flex-shrink: 0;
  transition: all 0.16s ease;
}

.submenu-icon {
  font-size: 0.82rem;
  color: inherit !important;
  opacity: 0.8;
}

.submenu-label {
  flex: 1;
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

:deep(.submenu-item .nav-link:hover) {
  background: rgba(255, 255, 255, 0.05) !important;
  color: #f3efe6 !important;
}

:deep(.submenu-item .nav-link:hover) .submenu-dot {
  background: #ffc73c;
  transform: scale(1.2);
}

:deep(.submenu-item.active .nav-link),
:deep(.submenu-item .nav-link.router-link-exact-active) {
  background: rgba(255, 199, 60, 0.16) !important;
  color: #ffc73c !important;
  font-weight: 700 !important;
}

:deep(.submenu-item.active .nav-link) .submenu-dot,
:deep(.submenu-item .nav-link.router-link-exact-active) .submenu-dot {
  background: #ffc73c;
  box-shadow: 0 0 8px rgba(255, 199, 60, 0.85);
}

/* فوتر سایدبار */
.sidebar-footer {
  padding: 0.75rem 0.95rem 1rem;
  border-top: 1px solid rgba(255, 255, 255, 0.06);
}

.status-pill {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  padding: 0.45rem 0.75rem;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.035);
  border: 1px solid rgba(255, 255, 255, 0.06);
  font-size: 0.72rem;
  font-weight: 600;
  color: rgba(230, 227, 220, 0.68);
}

.status-indicator {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #34d399;
  box-shadow: 0 0 8px rgba(52, 211, 153, 0.75);
}

/* دکمه موبایل */
.mobile-toggle-btn {
  position: fixed;
  top: 0.9rem;
  right: 0.9rem;
  z-index: 1100;
  width: 42px;
  height: 42px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 12px;
  background: #181715 !important;
  color: #ffc73c !important;
  border: 1px solid rgba(255, 199, 60, 0.35) !important;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.28);
}

.mobile-toggle-btn:hover {
  background: #23211e !important;
}

@media (max-width: 991.98px) {
  .sidebar {
    width: 280px;
    transform: translateX(100%);
  }

  .sidebar.sidebar-open {
    transform: translateX(0);
  }
}

@media (min-width: 992px) {
  .mobile-toggle-btn {
    display: none !important;
  }
}
</style>