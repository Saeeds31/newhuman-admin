<template>
  <div class="container mt-4" v-if="checkPermission(['shipping_update'])">
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h3>ویرایش روش ارسال</h3>
      <router-link to="/shop/shipping" class="btn btn-outline-secondary btn-sm">
        بازگشت به لیست
      </router-link>
    </div>

    <div v-if="initialLoading" class="card p-5 text-center">
      <div class="spinner-border text-primary mx-auto" role="status"></div>
    </div>

    <form v-else @submit.prevent="updateForm" class="card p-4">
      <div class="row g-3">
        <!-- عنوان روش ارسال -->
        <div class="col-md-6">
          <label class="form-label fw-bold">عنوان روش ارسال <span class="text-danger">*</span></label>
          <input
            v-model="form.title"
            type="text"
            class="form-control"
            placeholder="مثلاً: پست پیشتاز، تیپاکس، دکاپست"
            required
          />
          <small v-if="errors.title" class="text-danger">{{ errors.title[0] }}</small>
        </div>

        <!-- نوع محاسبه هزینه -->
        <div class="col-md-6">
          <label class="form-label fw-bold">نوع تعرفه پایه <span class="text-danger">*</span></label>
          <select v-model="form.pricing_type" class="form-select">
            <option value="fixed">مبلغ ثابت (افزودن به مبلغ سفارش)</option>
            <option value="cod">پس‌کرایه (پرداخت هزینه ارسال درب منزل به مامور)</option>
            <option value="free">رایگان در سراسر کشور</option>
          </select>
        </div>

        <!-- هزینه پایه در حالت مبلغ ثابت -->
        <div class="col-md-6" v-if="form.pricing_type === 'fixed'">
          <label class="form-label fw-bold">
            هزینه ارسال پایه (تومان)
            <span v-if="form.cost" class="text-primary small">
              ({{ Number(form.cost).toLocaleString('fa-IR') }} تومان)
            </span>
          </label>
          <input
            v-model="form.cost"
            type="number"
            min="0"
            class="form-control"
            placeholder="مثلاً: 65000"
            required
          />
          <small v-if="errors.cost" class="text-danger">{{ errors.cost[0] }}</small>
        </div>

        <!-- حداقل خرید برای ارسال رایگان خودکار -->
        <div class="col-md-6" v-if="form.pricing_type === 'fixed'">
          <label class="form-label">
            حداقل مبلغ سفارش برای ارسال رایگان خودکار (اختیاری - تومان)
            <span v-if="form.free_shipping_threshold" class="text-success small">
              ({{ Number(form.free_shipping_threshold).toLocaleString('fa-IR') }} تومان)
            </span>
          </label>
          <input
            v-model="form.free_shipping_threshold"
            type="number"
            min="0"
            class="form-control"
            placeholder="در صورت خالی بودن اعمال نمی‌شود"
          />
        </div>

        <!-- ترتیب نمایش و وضعیت -->
        <div class="col-md-3">
          <label class="form-label">ترتیب نمایش</label>
          <input v-model="form.sort_order" type="number" class="form-control" />
        </div>

        <div class="col-md-3 d-flex align-items-end">
          <div class="form-check form-switch mb-2">
            <input
              id="is_active"
              v-model="form.is_active"
              class="form-check-input"
              type="checkbox"
            />
            <label class="form-check-label fw-bold" for="is_active">
              {{ form.is_active ? 'فعال' : 'غیرفعال' }}
            </label>
          </div>
        </div>

        <!-- توضیحات -->
        <div class="col-12">
          <label class="form-label">توضیحات نمایشی برای خریدار</label>
          <textarea
            v-model="form.description"
            rows="2"
            class="form-control"
            placeholder="مثلاً: تحویل ۲ تا ۴ روز کاری توسط اداره پست"
          ></textarea>
        </div>

        <!-- بخش قوانین خاص استان و شهر -->
        <div class="col-12 mt-4">
          <div class="border rounded p-3 bg-light">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <div>
                <h5 class="mb-1">قوانین ویژه بر اساس استان و شهر (اختیاری)</h5>
                <small class="text-muted">
                  مثال: برای استان گلستان ← شهر گرگان، نوع تعرفه را «رایگان» انتخاب کنید تا ارسال در گرگان رایگان شود.
                </small>
              </div>
              <button type="button" class="btn btn-dark btn-sm" @click="addRule">
                <i class="bi bi-plus-circle me-1"></i>
                افزودن قانون شهر / استان
              </button>
            </div>

            <div v-if="!rules.length" class="text-muted small py-2">
              هیچ قانون استثنایی تعریف نشده است؛ تعرفه پایه برای همه شهرها اعمال می‌شود.
            </div>

            <div
              v-for="(rule, index) in rules"
              :key="index"
              class="row g-2 align-items-end border-top pt-3 mt-2"
            >
              <div class="col-md-3">
                <label class="form-label small">استان</label>
                <select
                  v-model="rule.province_id"
                  class="form-select form-select-sm"
                  @change="onProvinceChange(rule)"
                >
                  <option value="">انتخاب استان...</option>
                  <option v-for="prov in provinces" :key="prov.id" :value="prov.id">
                    {{ prov.name }}
                  </option>
                </select>
              </div>

              <div class="col-md-3">
                <label class="form-label small">شهر (خالی = کل استان)</label>
                <select
                  v-model="rule.city_id"
                  class="form-select form-select-sm"
                  :disabled="!rule.province_id || rule.loadingCities"
                >
                  <option value="">همه شهرهای این استان</option>
                  <option v-for="city in rule.cities" :key="city.id" :value="city.id">
                    {{ city.name }}
                  </option>
                </select>
              </div>

              <div class="col-md-3">
                <label class="form-label small">وضعیت / تعرفه این شهر یا استان</label>
                <select v-model="rule.pricing_type" class="form-select form-select-sm">
                  <option value="free">رایگان</option>
                  <option value="fixed">مبلغ ثابت خاص</option>
                  <option value="cod">پس‌کرایه (پرداخت در محل)</option>
                  <option value="unavailable">غیرفعال برای این شهر/استان</option>
                </select>
              </div>

              <div class="col-md-2" v-if="rule.pricing_type === 'fixed'">
                <label class="form-label small">مبلغ (تومان)</label>
                <input
                  v-model="rule.cost"
                  type="number"
                  min="0"
                  class="form-control form-control-sm"
                  placeholder="مبلغ"
                />
              </div>
              <div class="col-md-2" v-else></div>

              <div class="col-md-1 text-end">
                <button
                  type="button"
                  class="btn btn-danger btn-sm w-100"
                  title="حذف قانون"
                  @click="removeRule(index)"
                >
                  <i class="bi bi-trash3-fill"></i>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- دکمه ذخیره -->
        <div class="col-12 mt-4">
          <button type="submit" class="btn btn-primary px-4" :disabled="loading">
            {{ loading ? 'در حال ذخیره...' : 'ذخیره تغییرات' }}
          </button>
        </div>
      </div>
    </form>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import axios from "axios";
import { toast } from "vue3-toastify";
import "vue3-toastify/dist/index.css";
import { useAdmin } from "@/stores/modules/admin";

const route = useRoute();
const router = useRouter();
const store = useAdmin();
const checkPermission = store.checkPermission;

const initialLoading = ref(true);
const loading = ref(false);
const errors = reactive({});
const provinces = ref([]);
const citiesCache = reactive({});

const form = reactive({
  title: "",
  description: "",
  pricing_type: "fixed",
  cost: 0,
  free_shipping_threshold: "",
  sort_order: 0,
  is_active: true,
});

const rules = ref([]);

const fetchProvinces = async () => {
  try {
    const { data } = await axios.get("/provinces");
    provinces.value = Array.isArray(data?.data) ? data.data : (data?.data?.data || []);
  } catch (e) {
    toast.error("خطا در دریافت لیست استان‌ها");
  }
};

const loadCitiesForProvince = async (provinceId) => {
  if (!provinceId) return [];
  if (citiesCache[provinceId]) return citiesCache[provinceId];

  try {
    const { data } = await axios.get("/cities", {
      params: { province_id: provinceId, per_page: 500 },
    });
    const list = Array.isArray(data?.data?.data)
      ? data.data.data
      : Array.isArray(data?.data)
        ? data.data
        : [];
    citiesCache[provinceId] = list;
    return list;
  } catch (e) {
    toast.error("خطا در دریافت شهرهای استان");
    return [];
  }
};

const onProvinceChange = async (rule) => {
  rule.city_id = "";
  rule.cities = [];
  if (!rule.province_id) return;
  rule.loadingCities = true;
  rule.cities = await loadCitiesForProvince(rule.province_id);
  rule.loadingCities = false;
};

const addRule = () => {
  rules.value.push({
    province_id: "",
    city_id: "",
    pricing_type: "free",
    cost: 0,
    cities: [],
    loadingCities: false,
  });
};

const removeRule = (index) => {
  rules.value.splice(index, 1);
};

const fetchData = async () => {
  initialLoading.value = true;
  try {
    const { data } = await axios.get(`/shipping-methods/${route.params.id}`);
    const item = data?.data || {};
    form.title = item.title || "";
    form.description = item.description || "";
    form.pricing_type = item.pricing_type || "fixed";
    form.cost = Number(item.cost || 0);
    form.free_shipping_threshold = item.free_shipping_threshold || "";
    form.sort_order = Number(item.sort_order || 0);
    form.is_active = Boolean(item.is_active);

    const loadedRules = [];
    for (const r of item.rules || []) {
      const provId = r.province_id || r.city?.province_id || "";
      const cities = provId ? await loadCitiesForProvince(provId) : [];
      loadedRules.push({
        province_id: provId,
        city_id: r.city_id || "",
        pricing_type: r.pricing_type || "free",
        cost: Number(r.cost || 0),
        cities,
        loadingCities: false,
      });
    }
    rules.value = loadedRules;
  } catch (e) {
    toast.error("خطا در بارگذاری اطلاعات روش ارسال");
  } finally {
    initialLoading.value = false;
  }
};

const updateForm = async () => {
  Object.keys(errors).forEach((k) => delete errors[k]);
  loading.value = true;

  try {
    const validRules = rules.value
      .filter((r) => r.province_id || r.city_id)
      .map((r) => ({
        province_id: r.province_id ? Number(r.province_id) : null,
        city_id: r.city_id ? Number(r.city_id) : null,
        pricing_type: r.pricing_type,
        cost: r.pricing_type === "fixed" ? Number(r.cost || 0) : 0,
      }));

    const payload = {
      title: form.title,
      description: form.description || null,
      pricing_type: form.pricing_type,
      cost: form.pricing_type === "fixed" ? Number(form.cost || 0) : 0,
      free_shipping_threshold:
        form.pricing_type === "fixed" && form.free_shipping_threshold
          ? Number(form.free_shipping_threshold)
          : null,
      sort_order: Number(form.sort_order || 0),
      is_active: form.is_active ? 1 : 0,
      rules: validRules,
      clear_rules: validRules.length ? 0 : 1,
    };

    await axios.put(`/shipping-methods/${route.params.id}`, payload);
    toast.success("روش ارسال با موفقیت ویرایش شد");
    router.push("/shop/shipping");
  } catch (err) {
    if (err.response?.status === 422 && err.response?.data?.errors) {
      Object.assign(errors, err.response.data.errors);
    }
    toast.error(err.response?.data?.message || "خطا در ویرایش روش ارسال");
  } finally {
    loading.value = false;
  }
};

onMounted(async () => {
  await fetchProvinces();
  await fetchData();
});
</script>