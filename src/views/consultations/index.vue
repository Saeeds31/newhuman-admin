<template>
  <div class="consultations-admin p-3 p-md-4" dir="rtl">
    <!-- هدر صفحه و دکمه‌های اقدام سریع -->
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
      <div>
        <h4 class="fw-bold mb-1">مدیریت رزرو جلسات مشاوره (نیومیت)</h4>
        <p class="text-muted small mb-0">
          کنترل برنامه هفتگی، مبلغ بیعانه (تومان)، مسدودسازی نوبت‌های حضوری/تلفنی و لیست رزروها
        </p>
      </div>
      <div class="d-flex flex-wrap gap-2">
        <b-button variant="warning" class="fw-semibold" @click="openManualModal">
          <i class="bi-calendar-plus ms-1"></i>
          مسدودسازی / ثبت نوبت دستی
        </b-button>
        <b-button variant="primary" :disabled="savingSettings" @click="saveSettings">
          <span v-if="savingSettings" class="spinner-border spinner-border-sm ms-1"></span>
          ذخیره تنظیمات و برنامه هفتگی
        </b-button>
      </div>
    </div>

    <b-alert v-if="alertMessage" :variant="alertType" dismissible @dismissed="alertMessage = ''">
      {{ alertMessage }}
    </b-alert>

    <!-- کارت تنظیمات مبلغ بیعانه و قوانین تقویم -->
    <b-card class="shadow-sm border-0 mb-4">
      <template #header>
        <div class="fw-bold">تنظیم مبلغ بیعانه و قوانین زمان‌بندی</div>
      </template>

      <div class="row g-3">
        <div class="col-md-4">
          <label class="form-label fw-semibold">مبلغ بیعانه (تومان)</label>
          <input
            v-model.number="settings.deposit_amount"
            type="number"
            min="0"
            step="10000"
            class="form-control"
            placeholder="مثلاً 500000"
          />
          <small class="text-muted d-block mt-1">
            مبلغ نمایشی: <strong>{{ formatToman(settings.deposit_amount) }} تومان</strong>
          </small>
        </div>

        <div class="col-md-4">
          <label class="form-label fw-semibold">مدت زمان هر جلسه (دقیقه)</label>
          <select v-model.number="settings.slot_duration_minutes" class="form-select">
            <option :value="15">۱۵ دقیقه</option>
            <option :value="20">۲۰ دقیقه</option>
            <option :value="30">۳۰ دقیقه</option>
            <option :value="45">۴۵ دقیقه</option>
            <option :value="60">۶۰ دقیقه</option>
          </select>
        </div>

        <div class="col-md-4">
          <label class="form-label fw-semibold">بازه نمایش تقویم در سایت (روز آینده)</label>
          <input
            v-model.number="settings.advance_days"
            type="number"
            min="1"
            max="60"
            class="form-control"
          />
        </div>
      </div>
    </b-card>

    <!-- برنامه هفتگی دکتر احسان امیریان -->
    <b-card class="shadow-sm border-0 mb-4">
      <template #header>
        <div class="fw-bold">برنامه هفتگی جلسات (شنبه تا جمعه)</div>
      </template>

      <div class="table-responsive">
        <table class="table table-hover align-middle mb-0">
          <thead class="table-light">
            <tr>
              <th>روز هفته</th>
              <th>شیفت</th>
              <th>ساعت شروع</th>
              <th>ساعت پایان</th>
              <th>نوع جلسه</th>
              <th>وضعیت</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(sch, idx) in schedules" :key="idx">
              <td class="fw-semibold">{{ dayNames[sch.day_of_week] }}</td>
              <td>
                <span class="badge" :class="sch.shift === 'morning' ? 'bg-info text-dark' : 'bg-dark'">
                  {{ sch.shift === 'morning' ? 'صبح' : 'عصر' }}
                </span>
              </td>
              <td style="max-width: 120px">
                <input v-model="sch.start_time" type="time" class="form-control form-control-sm" />
              </td>
              <td style="max-width: 120px">
                <input v-model="sch.end_time" type="time" class="form-control form-control-sm" />
              </td>
              <td style="max-width: 150px">
                <select v-model="sch.session_type" class="form-select form-select-sm">
                  <option value="both">آنلاین و حضوری</option>
                  <option value="online">فقط آنلاین</option>
                  <option value="offline">فقط حضوری</option>
                </select>
              </td>
              <td>
                <div class="form-check form-switch">
                  <input
                    v-model="sch.is_active"
                    class="form-check-input"
                    type="checkbox"
                    role="switch"
                  />
                  <label class="form-check-label small">
                    {{ sch.is_active ? 'فعال' : 'غیرفعال' }}
                  </label>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </b-card>

    <!-- لیست رزروها، نوبت‌های دستی و مسدودسازی‌ها -->
    <b-card class="shadow-sm border-0">
      <template #header>
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2">
          <span class="fw-bold">لیست درخواست‌ها، رزروها و بیعانه‌ها</span>
          <div class="d-flex flex-wrap gap-2">
            <input
              v-model="filters.search"
              type="text"
              class="form-control form-control-sm"
              style="width: 200px"
              placeholder="جستجو نام، موبایل، کد..."
              @keyup.enter="loadBookings"
            />
            <select v-model="filters.status" class="form-select form-select-sm" style="width: 165px" @change="loadBookings">
              <option value="">همه وضعیت‌ها</option>
              <option value="confirmed">تأییدشده (پرداخت‌شده)</option>
              <option value="pending_payment">در انتظار پرداخت بیعانه</option>
              <option value="manual_booked">رزرو دستی / حضوری</option>
              <option value="blocked">مسدودشده توسط ادمین</option>
              <option value="cancelled">لغوشده</option>
            </select>
            <b-button size="sm" variant="outline-secondary" @click="loadBookings">بروزرسانی</b-button>
          </div>
        </div>
      </template>

      <div class="table-responsive">
        <table class="table table-bordered table-hover align-middle mb-0">
          <thead class="table-light">
            <tr>
              <th>کد پیگیری</th>
              <th>نام مراجع / توضیح</th>
              <th>شماره تماس</th>
              <th>موضوع جلسه</th>
              <th>نوع</th>
              <th>تاریخ شمسی و ساعت</th>
              <th>بیعانه (تومان)</th>
              <th>وضعیت</th>
              <th>عملیات</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loadingBookings">
              <td colspan="9" class="text-center py-4 text-muted">در حال دریافت اطلاعات...</td>
            </tr>
            <tr v-else-if="bookings.length === 0">
              <td colspan="9" class="text-center py-4 text-muted">هیچ موردی ثبت نشده است.</td>
            </tr>
            <tr v-for="item in bookings" :key="item.id">
              <td class="fw-semibold text-nowrap">{{ item.tracking_code }}</td>
              <td>
                <div class="fw-semibold">{{ item.full_name }}</div>
                <small v-if="item.description" class="text-muted d-block">{{ item.description }}</small>
              </td>
              <td dir="ltr" class="text-end">{{ item.phone }}</td>
              <td>{{ item.topic }}</td>
              <td>
                <span class="badge" :class="item.session_type === 'online' ? 'bg-primary' : 'bg-success'">
                  {{ item.session_type === 'online' ? 'آنلاین' : 'حضوری' }}
                </span>
              </td>
              <td class="text-nowrap">
                <div>{{ item.booking_date_jalali }}</div>
                <small class="text-muted">ساعت {{ item.booking_time }}</small>
              </td>
              <td class="fw-bold text-nowrap">{{ formatToman(item.deposit_amount) }}</td>
              <td>
                <span class="badge" :class="statusBadgeClass(item.status)">
                  {{ statusLabel(item.status) }}
                </span>
              </td>
              <td class="text-nowrap">
                <b-button
                  v-if="item.status !== 'confirmed'"
                  size="sm"
                  variant="outline-success"
                  class="ms-1"
                  @click="updateStatus(item.id, 'confirmed')"
                >
                  تأیید
                </b-button>
                <b-button
                  v-if="item.status !== 'cancelled'"
                  size="sm"
                  variant="outline-danger"
                  @click="updateStatus(item.id, 'cancelled')"
                >
                  لغو / آزادسازی
                </b-button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </b-card>

    <!-- مودال ثبت نوبت دستی یا مسدودسازی ساعت خاص -->
    <b-modal v-model="showManualModal" title="مسدودسازی ساعت یا ثبت نوبت حضوری/تلفنی" ok-title="ثبت در تقویم" cancel-title="انصراف" @ok.prevent="submitManualSlot">
      <div class="row g-3" dir="rtl">
        <div class="col-md-6">
          <label class="form-label fw-semibold">نوع اقدام</label>
          <select v-model="manualForm.status" class="form-select">
            <option value="manual_booked">ثبت نوبت حضوری / تلفنی</option>
            <option value="blocked">مسدود کردن بازه زمانی</option>
          </select>
        </div>

        <div class="col-md-6">
          <label class="form-label fw-semibold">نوع جلسه</label>
          <select v-model="manualForm.session_type" class="form-select">
            <option value="offline">حضوری</option>
            <option value="online">آنلاین</option>
          </select>
        </div>

        <div class="col-md-6">
          <label class="form-label fw-semibold">تاریخ شمسی (YYYY-MM-DD)</label>
          <input
            v-model="manualForm.booking_date_jalali"
            type="text"
            dir="ltr"
            class="form-control"
            placeholder="1405-09-10"
            @change="syncGregorianFromJalali"
          />
        </div>

        <div class="col-md-6">
          <label class="form-label fw-semibold">تاریخ میلادی مرتبط</label>
          <input v-model="manualForm.booking_date_gregorian" type="date" class="form-control" />
        </div>

        <div class="col-md-6">
          <label class="form-label fw-semibold">ساعت نوبت</label>
          <input v-model="manualForm.booking_time" type="time" class="form-control" />
        </div>

        <div class="col-md-6">
          <label class="form-label fw-semibold">مبلغ بیعانه دریافتی (تومان)</label>
          <input v-model.number="manualForm.deposit_amount" type="number" min="0" step="10000" class="form-control" />
        </div>

        <div class="col-md-6">
          <label class="form-label fw-semibold">نام مراجع (اختیاری)</label>
          <input v-model="manualForm.full_name" type="text" class="form-control" placeholder="مثلاً علی رضایی" />
        </div>

        <div class="col-md-6">
          <label class="form-label fw-semibold">شماره تماس (اختیاری)</label>
          <input v-model="manualForm.phone" type="text" dir="ltr" class="form-control" placeholder="0912..." />
        </div>

        <div class="col-12">
          <label class="form-label fw-semibold">موضوع / توضیح</label>
          <input v-model="manualForm.topic" type="text" class="form-control" placeholder="مثلاً هماهنگی حضوری روز سه‌شنبه" />
        </div>
      </div>
    </b-modal>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from "vue";
import axios from "axios";
import { BCard, BButton, BAlert, BModal } from "bootstrap-vue-3";

const dayNames = ["شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنج‌شنبه", "جمعه"];

const settings = reactive({
  deposit_amount: 500000,
  slot_duration_minutes: 30,
  advance_days: 14,
});

const createDefaultSchedules = () => {
  const list = [];
  for (let d = 0; d <= 4; d++) {
    list.push({ day_of_week: d, shift: "morning", start_time: "08:30", end_time: "12:00", session_type: "both", is_active: true });
    list.push({ day_of_week: d, shift: "afternoon", start_time: "16:00", end_time: "19:30", session_type: "both", is_active: true });
  }
  list.push({ day_of_week: 5, shift: "morning", start_time: "08:30", end_time: "12:00", session_type: "both", is_active: true });
  return list;
};

const schedules = ref(createDefaultSchedules());
const bookings = ref([]);
const loadingBookings = ref(false);
const savingSettings = ref(false);
const alertMessage = ref("");
const alertType = ref("success");
const showManualModal = ref(false);

const filters = reactive({
  search: "",
  status: "",
});

const getTodayJalaliTehran = () => {
  const parts = new Intl.DateTimeFormat("en-US-u-ca-persian", {
    timeZone: "Asia/Tehran",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const y = parts.find((p) => p.type === "year")?.value || "1405";
  const m = parts.find((p) => p.type === "month")?.value || "09";
  const d = parts.find((p) => p.type === "day")?.value || "01";
  return `${y}-${m}-${d}`;
};

const manualForm = reactive({
  status: "manual_booked",
  session_type: "offline",
  booking_date_jalali: getTodayJalaliTehran(),
  booking_date_gregorian: new Date().toISOString().slice(0, 10),
  booking_time: "14:00",
  deposit_amount: 500000,
  full_name: "",
  phone: "",
  topic: "",
});

const formatToman = (val) => Number(val || 0).toLocaleString("fa-IR");

const statusLabel = (st) => {
  const map = {
    confirmed: "تأییدشده",
    pending_payment: "در انتظار پرداخت",
    manual_booked: "رزرو دستی/حضوری",
    blocked: "مسدودشده",
    cancelled: "لغوشده",
  };
  return map[st] || st;
};

const statusBadgeClass = (st) => {
  const map = {
    confirmed: "bg-success",
    pending_payment: "bg-warning text-dark",
    manual_booked: "bg-info text-dark",
    blocked: "bg-secondary",
    cancelled: "bg-danger",
  };
  return map[st] || "bg-secondary";
};

const syncGregorianFromJalali = () => {
  // تبدیل ساده جلالی به میلادی برای همگام‌سازی تاریخ پیش‌فرض
  const parts = String(manualForm.booking_date_jalali || "").split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return;
  let [jy, jm, jd] = parts;
  jy += 1595;
  let days = -355668 + 365 * jy + Math.floor(jy / 33) * 8 + Math.floor(((jy % 33) + 3) / 4) + jd + (jm < 7 ? (jm - 1) * 31 : (jm - 7) * 30 + 186);
  let gy = 400 * Math.floor(days / 146097);
  days %= 146097;
  let leap = true;
  if (days >= 36525) {
    days--;
    gy += 100 * Math.floor(days / 36524);
    days %= 36524;
    if (days >= 365) days++;
    else leap = false;
  }
  gy += 4 * Math.floor(days / 1461);
  days %= 1461;
  if (days >= 366) {
    leap = false;
    days--;
    gy += Math.floor(days / 365);
    days %= 365;
  }
  const gdMonths = [0, 31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  let gm = 1;
  while (gm <= 12 && days >= gdMonths[gm]) {
    days -= gdMonths[gm];
    gm++;
  }
  const gd = days + 1;
  manualForm.booking_date_gregorian = `${gy}-${String(gm).padStart(2, "0")}-${String(gd).padStart(2, "0")}`;
};

const loadSettings = async () => {
  try {
    const { data } = await axios.get("/v1/admin/consultations/settings");
    if (data?.data?.settings) {
      settings.deposit_amount = Number(data.data.settings.deposit_amount ?? 500000);
      settings.slot_duration_minutes = Number(data.data.settings.slot_duration_minutes ?? 30);
      settings.advance_days = Number(data.data.settings.advance_days ?? 14);
    }
    if (Array.isArray(data?.data?.schedules) && data.data.schedules.length) {
      schedules.value = data.data.schedules;
    }
  } catch {
    // در صورت عدم اتصال مستقیم به API از مقادیر پیش‌فرض استفاده می‌شود
  }
};

const saveSettings = async () => {
  savingSettings.value = true;
  try {
    await axios.put("/v1/admin/consultations/settings", {
      ...settings,
      schedules: schedules.value,
    });
    alertType.value = "success";
    alertMessage.value = "مبلغ بیعانه و برنامه هفتگی با موفقیت ذخیره شد.";
  } catch (e) {
    alertType.value = "danger";
    alertMessage.value = e?.response?.data?.message || "خطا در ذخیره تنظیمات.";
  } finally {
    savingSettings.value = false;
  }
};

const loadBookings = async () => {
  loadingBookings.value = true;
  try {
    const { data } = await axios.get("/v1/admin/consultations/bookings", {
      params: {
        search: filters.search || undefined,
        status: filters.status || undefined,
      },
    });
    const list = data?.data?.data || data?.data || [];
    bookings.value = Array.isArray(list) ? list : [];
  } catch {
    bookings.value = [];
  } finally {
    loadingBookings.value = false;
  }
};

const openManualModal = () => {
  manualForm.deposit_amount = settings.deposit_amount;
  showManualModal.value = true;
};

const submitManualSlot = async () => {
  try {
    await axios.post("/v1/admin/consultations/manual-slot", { ...manualForm });
    showManualModal.value = false;
    alertType.value = "success";
    alertMessage.value = "نوبت دستی / مسدودسازی ساعت در تقویم ثبت شد و در سایت به‌روز می‌شود.";
    await loadBookings();
  } catch (e) {
    alertType.value = "danger";
    alertMessage.value = e?.response?.data?.message || "خطا در ثبت اسلات دستی.";
  }
};

const updateStatus = async (id, status) => {
  try {
    await axios.patch(`/v1/admin/consultations/bookings/${id}/status`, { status });
    alertType.value = "success";
    alertMessage.value = "وضعیت نوبت به‌روزرسانی شد.";
    await loadBookings();
  } catch (e) {
    alertType.value = "danger";
    alertMessage.value = e?.response?.data?.message || "خطا در تغییر وضعیت.";
  }
};

onMounted(() => {
  loadSettings();
  loadBookings();
});
</script>