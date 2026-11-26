<template>
  <div class="container mt-3 mt-md-4 px-2 px-md-3" v-if="checkPermission(['product_view'])">
    <div class="card header-card">
      <div class="card-header">
        <div class="d-flex flex-column flex-sm-row justify-content-between align-items-stretch align-items-sm-center gap-2">
          <h3 class="mb-0 page-title">
            <i class="bi bi-book"></i>
            <span>مدیریت کتاب‌های چاپی</span>
          </h3>
          <router-link to="/books/create" class="btn btn-success add-btn" v-if="checkPermission(['product_store'])">
            <i class="bi bi-plus"></i>
            <span>افزودن کتاب جدید</span>
          </router-link>
        </div>
      </div>
      <div class="card-body p-2 p-md-3">
        <!-- فیلترها -->
        <div class="row g-2 mb-3">
          <div class="col-12 col-sm-6 col-md-5">
            <input
              v-model="filters.search"
              @input="applyFilters"
              class="form-control search-input"
              placeholder="جستجو در عنوان کتاب..."
            />
          </div>
          <div class="col-12 col-sm-6 col-md-4">
            <select v-model="filters.status" @change="applyFilters" class="form-control">
              <option value="">همه وضعیت‌ها</option>
              <option value="published">منتشر شده</option>
              <option value="draft">پیش‌نویس</option>
              <option value="unpublished">منتشر نشده</option>
            </select>
          </div>
          <div class="col-12 col-sm-12 col-md-3">
            <button class="btn btn-outline-secondary w-100" @click="resetFilters">
              <i class="bi bi-arrow-clockwise"></i> بازنشانی فیلتر
            </button>
          </div>
        </div>

        <div v-if="loading" class="text-center py-5">
          <div class="spinner-border text-primary"></div>
        </div>

        <div v-else>
          <!-- جدول دسکتاپ -->
          <div class="table-responsive d-none d-md-block">
            <table class="table table-bordered table-striped mb-0">
              <thead>
                <tr>
                  <th>شناسه</th>
                  <th>جلد کتاب</th>
                  <th>عنوان کتاب</th>
                  <th>نویسنده / ناشر</th>
                  <th>مشخصات</th>
                  <th>موجودی</th>
                  <th>قیمت</th>
                  <th>وضعیت</th>
                  <th>عملیات</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="!items.data || items.data.length === 0">
                  <td colspan="9" class="text-center py-4 text-muted">
                    هیچ کتابی ثبت نشده است. روی «افزودن کتاب جدید» کلیک کنید.
                  </td>
                </tr>
                <tr v-for="item in items.data" :key="item.id">
                  <td>{{ item.id }}</td>
                  <td>
                    <img
                      v-if="item.main_image"
                      :src="baseImageAddress + item.main_image"
                      width="45"
                      height="62"
                      style="object-fit: cover;"
                      class="rounded border"
                    />
                    <span v-else class="badge bg-light text-dark">بدون جلد</span>
                  </td>
                  <td>
                    <div class="fw-bold">{{ item.title }}</div>
                    <small class="text-muted" v-if="item.book_meta?.subtitle">{{ item.book_meta.subtitle }}</small>
                  </td>
                  <td>
                    <div>{{ item.book_meta?.author || 'دکتر احسان امیریان' }}</div>
                    <small class="text-muted">{{ item.book_meta?.publisher || '-' }}</small>
                  </td>
                  <td>
                    <small class="d-block" v-if="item.book_meta?.pages">{{ item.book_meta.pages }} صفحه</small>
                    <small class="d-block text-muted" v-if="item.book_meta?.chapters">{{ item.book_meta.chapters }} فصل</small>
                  </td>
                  <td>
                    <span class="badge bg-light text-dark border">{{ item.stock ?? 0 }} عدد</span>
                  </td>
                  <td>
                    <span v-if="item.is_free" class="badge bg-success">رایگان</span>
                    <span v-else>{{ numberFormat(item.final_price) }} تومان</span>
                  </td>
                  <td>
                    <span
                      :class="{
                        'badge bg-secondary': item.status === 'draft',
                        'badge bg-success': item.status === 'published',
                        'badge bg-danger': item.status === 'unpublished',
                      }"
                    >
                      {{ item.status === 'draft' ? 'پیش‌نویس' : item.status === 'published' ? 'منتشر شده' : 'منتشر نشده' }}
                    </span>
                  </td>
                  <td>
                    <div class="d-flex flex-wrap gap-1">
                      <router-link
                        :to="`/books/${item.id}/edit`"
                        class="btn btn-sm btn-warning"
                        v-if="checkPermission(['product_update'])"
                      >
                        <i class="bi bi-pen"></i>
                        <span>ویرایش</span>
                      </router-link>
                      <button
                        class="btn btn-sm btn-info"
                        @click="toggleStatus(item.id)"
                        v-if="checkPermission(['product_update'])"
                      >
                        <i class="bi bi-arrow-repeat"></i>
                        <span>وضعیت</span>
                      </button>
                      <button
                        class="btn btn-sm btn-danger"
                        @click="deleteItem(item.id)"
                        v-if="checkPermission(['product_delete'])"
                      >
                        <i class="bi bi-trash3"></i>
                        <span>حذف</span>
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- نمایش کارتی موبایل -->
          <div class="d-md-none product-cards">
            <div v-for="item in items.data" :key="item.id" class="product-card">
              <div class="product-card-header">
                <div class="product-id-badge">#{{ item.id }}</div>
                <div class="product-title">{{ item.title }}</div>
              </div>
              <div class="product-card-body">
                <div class="product-info-row">
                  <span class="info-label">نویسنده:</span>
                  <span class="info-value">{{ item.book_meta?.author || '-' }}</span>
                </div>
                <div class="product-info-row">
                  <span class="info-label">قیمت:</span>
                  <span class="info-value">
                    <span v-if="item.is_free" class="badge bg-success">رایگان</span>
                    <span v-else>{{ numberFormat(item.final_price) }} تومان</span>
                  </span>
                </div>
              </div>
              <div class="product-card-actions">
                <router-link
                  :to="`/books/${item.id}/edit`"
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
import { ref, onMounted } from 'vue';
import axios from 'axios';
import Swal from 'sweetalert2';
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
  product_type_slug: 'printed-book',
});

async function getItems(url = '/products') {
  loading.value = true;
  try {
    const { data } = await axios.get(url, { params: filters.value });
    items.value = data.data;
    currentPage.value = data.data.current_page;
  } catch (err) {
    console.error(err);
    toast.error('خطا در دریافت لیست کتاب‌ها');
  } finally {
    loading.value = false;
  }
}

function applyFilters() {
  getItems('/products');
}

function resetFilters() {
  filters.value = { search: '', status: '', product_type_slug: 'printed-book' };
  getItems('/products');
}

function changePage(selectedPage) {
  getItems(`/products?page=${selectedPage}`);
}

function toggleStatus(id) {
  axios
    .patch(`/products/${id}/toggle-status`)
    .then(() => {
      toast.success('وضعیت کتاب تغییر کرد');
      getItems();
    })
    .catch(() => toast.error('خطا در تغییر وضعیت'));
}

function numberFormat(num) {
  return new Intl.NumberFormat('fa-IR').format(num || 0);
}

const deleteItem = (id) => {
  Swal.fire({
    title: 'حذف کتاب',
    text: 'آیا از حذف این کتاب مطمئن هستید؟',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'بله، حذف شود',
    cancelButtonText: 'انصراف',
  }).then(async (result) => {
    if (result.isConfirmed) {
      try {
        await axios.delete(`/products/${id}`);
        Swal.fire('موفق', 'کتاب با موفقیت حذف شد', 'success');
        getItems();
      } catch (err) {
        Swal.fire('خطا', 'مشکلی در حذف کتاب پیش آمد', 'error');
      }
    }
  });
};

onMounted(() => {
  getItems();
});
</script>

<style scoped>
.header-card .card-header {
  padding: 16px 20px;
  background: transparent;
  border-bottom: 2px solid #f8f9fa;
}
.page-title {
  font-weight: 700;
  color: #2d3436;
  font-size: 1.4rem;
  display: flex;
  align-items: center;
  gap: 8px;
}
.add-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.table thead th {
  background: #f8f9fa;
  font-weight: 600;
  white-space: nowrap;
}
.table tbody td {
  vertical-align: middle;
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