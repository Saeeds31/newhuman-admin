<template>
  <div class="container-fluid mt-3 mt-md-4 px-3 px-md-4" dir="rtl" v-if="checkPermission(['product_view'])">
    <div class="card header-card shadow-sm border-0">
      <div class="card-header bg-white py-3">
        <div class="d-flex flex-column flex-sm-row justify-content-between align-items-stretch align-items-sm-center gap-2">
          <h3 class="mb-0 page-title">
            <i class="bi bi-broadcast text-primary"></i>
            <span>مدیریت وبینارها و سمینارها</span>
          </h3>
          <router-link
            to="/webinars/create"
            class="btn btn-success add-btn px-3 py-2"
            v-if="checkPermission(['product_store'])"
          >
            <i class="bi bi-plus-lg"></i>
            <span>افزودن وبینار / سمینار جدید</span>
          </router-link>
        </div>
      </div>

      <div class="card-body p-3">
        <!-- فیلترها -->
        <div class="row g-2 mb-3 align-items-center">
          <div class="col-12 col-sm-6 col-md-4">
            <input
              v-model="filters.search"
              @input="applyFilters"
              class="form-control"
              placeholder="جستجو در عنوان وبینار یا سمینار..."
            />
          </div>
          <div class="col-12 col-sm-6 col-md-3">
            <select v-model="filters.child_type" @change="applyFilters" class="form-select">
              <option value="">همه انواع برگزاری</option>
              <option value="online">وبینار آنلاین</option>
              <option value="in_person">سمینار حضوری</option>
            </select>
          </div>
          <div class="col-12 col-sm-6 col-md-3">
            <select v-model="filters.status" @change="applyFilters" class="form-select">
              <option value="">همه وضعیت‌ها</option>
              <option value="published">منتشر شده</option>
              <option value="draft">پیش‌نویس</option>
              <option value="unpublished">منتشر نشده</option>
            </select>
          </div>
          <div class="col-12 col-sm-6 col-md-2">
            <button class="btn btn-outline-secondary w-100" @click="resetFilters">
              <i class="bi bi-arrow-clockwise me-1"></i> بازنشانی
            </button>
          </div>
        </div>

        <div v-if="loading" class="text-center py-5">
          <div class="spinner-border text-primary"></div>
        </div>

        <div v-else>
          <!-- جدول دسکتاپ -->
          <div class="table-responsive d-none d-md-block">
            <table class="table table-hover align-middle border mb-0 webinars-table">
              <thead class="table-light">
                <tr>
                  <th class="text-center" style="width: 65px;">شناسه</th>
                  <th class="text-center" style="width: 82px;">پوستر</th>
                  <th style="min-width: 230px;">عنوان رویداد</th>
                  <th class="text-center" style="width: 145px;">نوع برگزاری</th>
                  <th style="min-width: 175px;">زمان برگزاری</th>
                  <th class="text-center" style="width: 120px;">ظرفیت / ثبت‌نام</th>
                  <th class="text-center" style="width: 135px;">قیمت</th>
                  <th class="text-center" style="width: 110px;">وضعیت</th>
                  <th class="text-center" style="width: 215px;">عملیات</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="!filteredItems || filteredItems.length === 0">
                  <td colspan="9" class="text-center py-4 text-muted">
                    هیچ وبینار یا سمیناری ثبت نشده است. روی «افزودن وبینار / سمینار جدید» کلیک کنید.
                  </td>
                </tr>
                <tr v-for="item in filteredItems" :key="item.id">
                  <td class="text-center fw-semibold text-muted">{{ item.id }}</td>

                  <td class="text-center">
                    <img
                      v-if="item.main_image"
                      :src="baseImageAddress + item.main_image"
                      width="56"
                      height="56"
                      style="object-fit: cover;"
                      class="rounded border"
                    />
                    <div v-else class="poster-placeholder mx-auto" title="بدون پوستر">
                      <i class="bi bi-image text-muted"></i>
                    </div>
                  </td>

                  <td>
                    <div class="fw-bold text-dark mb-1">{{ item.title }}</div>
                    <small class="text-muted d-block mb-1" v-if="item.book_meta?.subtitle">
                      {{ item.book_meta.subtitle }}
                    </small>
                    <small class="text-primary d-inline-flex align-items-center gap-1" v-if="item.book_meta?.instructor_name">
                      <i class="bi bi-person-badge"></i>
                      <span>{{ item.book_meta.instructor_name }}</span>
                    </small>
                  </td>

                  <td class="text-center">
                    <span
                      v-if="(item.child_type || item.book_meta?.event_format) === 'in_person'"
                      class="badge bg-warning text-dark px-2 py-1"
                    >
                      <i class="bi bi-geo-alt-fill me-1"></i>سمینار حضوری
                    </span>
                    <span v-else class="badge bg-info text-dark px-2 py-1">
                      <i class="bi bi-camera-video-fill me-1"></i>وبینار آنلاین
                    </span>
                    <small
                      class="d-block text-muted mt-1"
                      v-if="(item.child_type || item.book_meta?.event_format) === 'in_person' && item.book_meta?.city"
                    >
                      {{ item.book_meta.city }}
                    </small>
                    <small class="d-block text-muted mt-1" v-else-if="item.book_meta?.platform">
                      {{ item.book_meta.platform }}
                    </small>
                  </td>

                  <td>
                    <div class="small fw-semibold text-dark" v-if="item.book_meta?.event_time_text">
                      {{ item.book_meta.event_time_text }}
                    </div>
                    <div class="small fw-semibold text-dark" v-else>
                      {{ formatJalali(item.start_date) }}
                    </div>
                    <small class="text-muted d-block mt-1" v-if="item.book_meta?.event_time_text && item.start_date">
                      {{ formatJalaliDateOnly(item.start_date) }}
                    </small>
                  </td>

                  <td class="text-center">
                    <span v-if="item.max_attendees" class="badge bg-light text-dark border px-2 py-1">
                      {{ numberFormat(item.sold_count || 0) }} / {{ numberFormat(item.max_attendees) }} نفر
                    </span>
                    <span v-else class="badge bg-light text-secondary border px-2 py-1">
                      {{ numberFormat(item.sold_count || 0) }} ثبت‌نام
                    </span>
                  </td>

                  <td class="text-center">
                    <span v-if="isItemFree(item)" class="badge bg-success px-2 py-1">رایگان</span>
                    <div v-else class="d-flex flex-column align-items-center">
                      <small
                        v-if="getOriginalPrice(item) > getEffectivePrice(item)"
                        class="text-muted text-decoration-line-through"
                        style="font-size: 0.75rem;"
                      >
                        {{ numberFormat(getOriginalPrice(item)) }}
                      </small>
                      <span class="fw-bold text-dark">
                        {{ numberFormat(getEffectivePrice(item)) }} <small class="fw-normal">تومان</small>
                      </span>
                    </div>
                  </td>

                  <td class="text-center">
                    <span
                      class="badge px-2 py-1"
                      :class="{
                        'bg-secondary': item.status === 'draft',
                        'bg-success': item.status === 'published',
                        'bg-danger': item.status === 'unpublished',
                      }"
                    >
                      {{ item.status === 'draft' ? 'پیش‌نویس' : item.status === 'published' ? 'منتشر شده' : 'منتشر نشده' }}
                    </span>
                  </td>

                  <td class="text-center">
                    <div class="action-buttons">
                      <router-link
                        :to="`/webinars/${item.id}/edit`"
                        class="btn btn-sm btn-warning action-btn"
                        v-if="checkPermission(['product_update'])"
                      >
                        <i class="bi bi-pen"></i>
                        <span>ویرایش</span>
                      </router-link>
                      <button
                        type="button"
                        class="btn btn-sm btn-outline-info action-btn"
                        @click="toggleStatus(item.id)"
                        v-if="checkPermission(['product_update'])"
                        title="تغییر وضعیت انتشار"
                      >
                        <i class="bi bi-arrow-repeat"></i>
                        <span>وضعیت</span>
                      </button>
                      <button
                        type="button"
                        class="btn btn-sm btn-outline-danger action-btn"
                        @click="deleteItem(item.id)"
                        v-if="checkPermission(['product_delete'])"
                        title="حذف"
                      >
                        <i class="bi bi-trash3"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- نمایش کارتی موبایل -->
          <div class="d-md-none product-cards">
            <div v-for="item in filteredItems" :key="item.id" class="product-card">
              <div class="product-card-header">
                <div class="product-id-badge">#{{ item.id }}</div>
                <div class="product-title">{{ item.title }}</div>
              </div>
              <div class="product-card-body">
                <div class="product-info-row">
                  <span class="info-label">نوع:</span>
                  <span class="info-value">
                    {{ (item.child_type || item.book_meta?.event_format) === 'in_person' ? 'سمینار حضوری' : 'وبینار آنلاین' }}
                  </span>
                </div>
                <div class="product-info-row">
                  <span class="info-label">زمان:</span>
                  <span class="info-value">{{ item.book_meta?.event_time_text || formatJalali(item.start_date) }}</span>
                </div>
                <div class="product-info-row">
                  <span class="info-label">ظرفیت:</span>
                  <span class="info-value">
                    {{ item.max_attendees ? `${numberFormat(item.sold_count || 0)} از ${numberFormat(item.max_attendees)} نفر` : `${numberFormat(item.sold_count || 0)} نفر` }}
                  </span>
                </div>
                <div class="product-info-row">
                  <span class="info-label">قیمت:</span>
                  <span class="info-value">
                    <span v-if="isItemFree(item)" class="badge bg-success">رایگان</span>
                    <span v-else class="fw-bold">{{ numberFormat(getEffectivePrice(item)) }} تومان</span>
                  </span>
                </div>
              </div>
              <div class="product-card-actions">
                <router-link
                  :to="`/webinars/${item.id}/edit`"
                  class="btn btn-sm btn-warning flex-fill"
                  v-if="checkPermission(['product_update'])"
                >
                  <i class="bi bi-pen"></i> ویرایش
                </router-link>
                <button
                  class="btn btn-sm btn-danger flex-fill"
                  @click="deleteItem(item.id)"
                  v-if="checkPermission(['product_delete'])"
                >
                  <i class="bi bi-trash3"></i> حذف
                </button>
              </div>
            </div>
          </div>

          <!-- Pagination -->
          <b-pagination
            v-model="currentPage"
            :total-rows="items.total"
            v-if="items.last_page > 1"
            :per-page="items.per_page"
            @Update:modelValue="changePage"
            align="center"
            class="mt-3"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import axios from 'axios';
import Swal from 'sweetalert2';
import moment from 'moment-jalaali';
import { toast } from 'vue3-toastify';
import { useAdmin } from '@/stores/modules/admin';

const store = useAdmin();
const checkPermission = store.checkPermission;
const baseImageAddress = window.baseImageAddress;

const loading = ref(false);
const items = ref({ data: [], total: 0, last_page: 1, per_page: 20 });
const currentPage = ref(1);
const filters = ref({
  search: '',
  status: '',
  child_type: '',
  product_type_slug: 'webinar',
});

const filteredItems = computed(() => {
  const list = items.value.data || [];
  if (!filters.value.child_type) return list;
  return list.filter((item) => (item.child_type || item.book_meta?.event_format || 'online') === filters.value.child_type);
});

function getOriginalPrice(item) {
  return Number(item?.price || item?.base_price || 0);
}

function getEffectivePrice(item) {
  const orig = getOriginalPrice(item);
  const finalVal = Number(item?.final_price ?? 0);
  const discVal = Number(item?.discount_price ?? 0);
  if (discVal > 0 && discVal < orig) return discVal;
  if (finalVal > 0) return finalVal;
  return orig;
}

function isItemFree(item) {
  return Boolean(item?.is_free) || getEffectivePrice(item) === 0;
}

function formatJalali(dateStr) {
  if (!dateStr) return 'تعیین نشده';
  const m = moment(dateStr);
  return m.isValid() ? m.format('jYYYY/jMM/jDD - HH:mm') : dateStr;
}

function formatJalaliDateOnly(dateStr) {
  if (!dateStr) return '';
  const m = moment(dateStr);
  return m.isValid() ? m.format('jYYYY/jMM/jDD') : '';
}

async function getItems(url = '/products') {
  loading.value = true;
  try {
    const params = {
      search: filters.value.search,
      status: filters.value.status,
      product_type_slug: 'webinar',
    };
    const { data } = await axios.get(url, { params });
    items.value = data.data;
    currentPage.value = data.data.current_page;
  } catch (err) {
    console.error(err);
    toast.error('خطا در دریافت لیست وبینارها و سمینارها');
  } finally {
    loading.value = false;
  }
}

function applyFilters() {
  getItems('/products');
}

function resetFilters() {
  filters.value = { search: '', status: '', child_type: '', product_type_slug: 'webinar' };
  getItems('/products');
}

function changePage(selectedPage) {
  getItems(`/products?page=${selectedPage}`);
}

function toggleStatus(id) {
  axios
    .patch(`/products/${id}/toggle-status`)
    .then(() => {
      toast.success('وضعیت رویداد تغییر کرد');
      getItems();
    })
    .catch(() => toast.error('خطا در تغییر وضعیت'));
}

function numberFormat(num) {
  return new Intl.NumberFormat('fa-IR').format(num || 0);
}

const deleteItem = (id) => {
  Swal.fire({
    title: 'حذف وبینار / سمینار',
    text: 'آیا از حذف این رویداد مطمئن هستید؟',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'بله، حذف شود',
    cancelButtonText: 'انصراف',
  }).then(async (result) => {
    if (result.isConfirmed) {
      try {
        await axios.delete(`/products/${id}`);
        Swal.fire('موفق', 'رویداد با موفقیت حذف شد', 'success');
        getItems();
      } catch (err) {
        Swal.fire('خطا', 'مشکلی در حذف رویداد پیش آمد', 'error');
      }
    }
  });
};

onMounted(() => {
  getItems();
});
</script>

<style scoped>
.page-title {
  font-weight: 700;
  color: #2d3436;
  font-size: 1.25rem;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.add-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  font-weight: 600;
}
.webinars-table thead th {
  font-weight: 600;
  font-size: 0.875rem;
  white-space: nowrap;
  padding: 12px 10px;
}
.webinars-table tbody td {
  padding: 12px 10px;
  font-size: 0.9rem;
}
.poster-placeholder {
  width: 52px;
  height: 52px;
  border-radius: 8px;
  border: 1px dashed #ced4da;
  background-color: #f8f9fa;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
}
.action-buttons {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  flex-wrap: nowrap;
}
.action-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  white-space: nowrap;
  padding: 4px 8px;
  font-size: 0.8rem;
}
.product-card {
  background: #fff;
  border: 1px solid #e9ecef;
  border-radius: 12px;
  padding: 14px;
  margin-bottom: 12px;
}
.product-card-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}
.product-id-badge {
  background: #0d6efd;
  color: #fff;
  font-size: 0.75rem;
  padding: 3px 9px;
  border-radius: 20px;
}
.product-title {
  font-weight: 700;
}
.product-info-row {
  display: flex;
  justify-content: space-between;
  font-size: 0.85rem;
  margin-bottom: 6px;
}
.product-card-actions {
  display: flex;
  gap: 8px;
  margin-top: 10px;
}
</style>