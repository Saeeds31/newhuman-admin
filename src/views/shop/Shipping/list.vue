<template>
  <div class="container shipping-methods" v-if="checkPermission(['shipping_view'])">
    <!-- فیلتر جستجو -->
    <div class="card mb-3">
      <div class="card-body">
        <div class="row g-2 align-items-center">
          <div class="col-md-4">
            <input
              v-model="filters.search"
              @keyup.enter="fetchData"
              type="text"
              class="form-control"
              placeholder="جستجو بر اساس عنوان روش ارسال..."
            />
          </div>
          <div class="col-md-2">
            <button @click="fetchData" class="btn btn-primary w-100">
              جستجو
            </button>
          </div>
          <div class="col-md-6 text-md-end mt-2 mt-md-0">
            <router-link
              v-if="checkPermission(['shipping_store'])"
              to="/shop/shipping/create"
              class="btn btn-success"
            >
              <i class="bi bi-plus-lg me-1"></i>
              افزودن روش ارسال
            </router-link>
          </div>
        </div>
      </div>
    </div>

    <!-- جدول روش‌های ارسال -->
    <div class="card">
      <div class="card-body table-responsive">
        <div v-if="loading" class="text-center p-4">
          <div class="spinner-border text-primary" role="status"></div>
        </div>

        <table v-else class="table table-bordered table-hover align-middle">
          <thead>
            <tr>
              <th>عنوان روش</th>
              <th>نوع تعرفه</th>
              <th>هزینه پایه</th>
              <th>قوانین شهر / استان</th>
              <th>وضعیت</th>
              <th>عملیات</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="!shippingMethods.length">
              <td colspan="6" class="text-center text-muted py-4">
                هنوز هیچ روش ارسالی ثبت نشده است.
              </td>
            </tr>
            <tr v-for="method in shippingMethods" :key="method.id">
              <td>
                <div class="fw-bold">{{ method.title }}</div>
                <small v-if="method.description" class="text-muted">{{ method.description }}</small>
              </td>
              <td>
                <span v-if="method.pricing_type === 'cod'" class="badge bg-warning text-dark">
                  پس‌کرایه (پرداخت در محل)
                </span>
                <span v-else-if="method.pricing_type === 'free'" class="badge bg-info text-dark">
                  رایگان
                </span>
                <span v-else class="badge bg-primary">
                  مبلغ ثابت
                </span>
              </td>
              <td>
                <span v-if="method.pricing_type === 'fixed'">
                  {{ Number(method.cost || 0).toLocaleString('fa-IR') }} تومان
                </span>
                <span v-else-if="method.pricing_type === 'cod'" class="text-muted">
                  پرداخت به مامور در محل
                </span>
                <span v-else class="text-success fw-bold">رایگان</span>
              </td>
              <td>
                <span v-if="method.rules && method.rules.length" class="badge bg-secondary">
                  {{ method.rules.length.toLocaleString('fa-IR') }} قانون خاص
                </span>
                <span v-else class="text-muted small">سراسر کشور (پیش‌فرض)</span>
              </td>
              <td>
                <span :class="method.is_active ? 'badge bg-success' : 'badge bg-danger'">
                  {{ method.is_active ? 'فعال' : 'غیرفعال' }}
                </span>
              </td>
              <td>
                <router-link
                  v-if="checkPermission(['shipping_update'])"
                  :to="`/shop/shipping/${method.id}/edit`"
                  class="btn btn-sm btn-primary me-2"
                >
                  <i class="bi bi-pen"></i>
                  <span> ویرایش</span>
                </router-link>
                <button
                  v-if="checkPermission(['shipping_delete'])"
                  @click="deleteMethod(method.id)"
                  class="btn btn-sm btn-danger"
                >
                  <i class="bi bi-trash3-fill"></i>
                  <span> حذف</span>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import Swal from "sweetalert2";
import axios from "axios";
import { useAdmin } from "@/stores/modules/admin";

const store = useAdmin();
const checkPermission = store.checkPermission;
const shippingMethods = ref([]);
const loading = ref(false);
const filters = ref({ search: "" });

const fetchData = async () => {
  loading.value = true;
  try {
    const { data } = await axios.get("/shipping-methods", { params: filters.value });
    shippingMethods.value = Array.isArray(data?.data) ? data.data : (data?.data?.data || []);
  } finally {
    loading.value = false;
  }
};

const deleteMethod = async (id) => {
  const result = await Swal.fire({
    title: "آیا مطمئن هستید؟",
    text: "این روش ارسال و قوانین شهر/استان آن حذف خواهند شد.",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "بله، حذف شود",
    cancelButtonText: "انصراف",
  });

  if (result.isConfirmed) {
    await axios.delete(`/shipping-methods/${id}`);
    Swal.fire("حذف شد!", "روش ارسال با موفقیت حذف شد.", "success");
    fetchData();
  }
};

onMounted(() => {
  fetchData();
});
</script>