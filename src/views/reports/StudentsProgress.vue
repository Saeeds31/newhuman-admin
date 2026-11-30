<template>
  <div class="container-fluid py-4 px-3 px-md-4" dir="rtl">
    <!-- هدر تمیز و مینیمال صفحه -->
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
      <div>
        <h4 class="fw-bold text-dark mb-1 d-flex align-items-center gap-2">
          <span class="header-icon-box">
            <i class="bi bi-people-fill"></i>
          </span>
          <span>پایش ۳۶۰ درجه رشد دانشجویان</span>
        </h4>
        <p class="text-muted small mb-0">
          نمای یکپارچه مسیر یادگیری، حضور در بوت‌کمپ‌ها، پادکست‌های نیوپاد و وضعیت کوچینگ هر دانشجو
        </p>
      </div>

      <div class="d-flex align-items-center gap-2">
        <button
          type="button"
          class="btn btn-sm rounded-pill px-3 border bg-white text-dark shadow-xs sp-pressable"
          @click="showMacroPanel = !showMacroPanel"
        >
          <i class="bi me-1" :class="showMacroPanel ? 'bi-chevron-up' : 'bi-bar-chart-line'"></i>
          {{ showMacroPanel ? "بستن نمودار کلان" : "نمودار تحلیل کلان آکادمی" }}
        </button>

        <button
          type="button"
          class="btn btn-sm rounded-pill px-3 text-white shadow-xs sp-pressable"
          style="background-color: #1c1395;"
          :disabled="loading"
          @click="refreshAll"
        >
          <span v-if="loading" class="spinner-border spinner-border-sm me-1"></span>
          <i v-else class="bi bi-arrow-clockwise me-1"></i>
          بروزرسانی
        </button>
      </div>
    </div>

    <!-- ۴ کارت KPI خلوت -->
    <div class="row g-3 mb-4">
      <div class="col-sm-6 col-xl-3">
        <div class="kpi-card bg-white rounded-4 p-3 border h-100" @click="resetFilters" style="cursor: pointer;">
          <div class="d-flex justify-content-between align-items-start gap-2">
            <div class="min-w-0">
              <div class="text-muted small mb-1">کل دانشجویان پایش‌شده</div>
              <div class="h3 fw-bold text-dark mb-1 sp-num">{{ summary.total_students || 0 }}</div>
              <div class="text-muted sp-num" style="font-size: 11px;">
                مجموع {{ summary.total_enrollments || 0 }} ثبت‌نام در برنامه‌ها
              </div>
            </div>
            <div class="kpi-icon bg-indigo-soft text-indigo">
              <i class="bi bi-person-badge"></i>
            </div>
          </div>
        </div>
      </div>

      <div class="col-sm-6 col-xl-3">
        <div class="kpi-card bg-white rounded-4 p-3 border h-100">
          <div class="d-flex justify-content-between align-items-start gap-2">
            <div class="min-w-0">
              <div class="text-muted small mb-1">میانگین سلامت رشد</div>
              <div class="h3 fw-bold text-indigo mb-1 sp-num">
                {{ summary.average_growth_score || 0 }} <small class="fs-6 text-muted fw-normal">/ 100</small>
              </div>
              <div class="text-muted sp-num" style="font-size: 11px;">
                میانگین پیشرفت دوره‌های ضبط‌شده: {{ summary.average_progress || 0 }}%
              </div>
            </div>
            <div class="kpi-icon bg-amber-soft text-amber">
              <i class="bi bi-speedometer2"></i>
            </div>
          </div>
        </div>
      </div>

      <div class="col-sm-6 col-xl-3">
        <div class="kpi-card bg-white rounded-4 p-3 border h-100" @click="quickFilter('active')" style="cursor: pointer;">
          <div class="d-flex justify-content-between align-items-start gap-2">
            <div class="min-w-0">
              <div class="text-muted small mb-1">در مسیر رشد فعال</div>
              <div class="h3 fw-bold text-success mb-1 sp-num">{{ summary.active_count || 0 }}</div>
              <div class="text-muted sp-num" style="font-size: 11px;">
                {{ summary.completed_count || 0 }} نفر تکمیل / حضور ثبت‌شده
              </div>
            </div>
            <div class="kpi-icon bg-success bg-opacity-10 text-success">
              <i class="bi bi-graph-up-arrow"></i>
            </div>
          </div>
        </div>
      </div>

      <div class="col-sm-6 col-xl-3">
        <div class="kpi-card bg-white rounded-4 p-3 border h-100" @click="quickFilter('high_risk')" style="cursor: pointer;">
          <div class="d-flex justify-content-between align-items-start gap-2">
            <div class="min-w-0">
              <div class="text-muted small mb-1">نیازمند توجه و پیگیری</div>
              <div class="h3 fw-bold text-danger mb-1 sp-num">{{ summary.high_risk_count || 0 }}</div>
              <div class="text-danger" style="font-size: 11px;">
                کلیک برای فیلتر دانشجویان پرریسک
              </div>
            </div>
            <div class="kpi-icon bg-danger bg-opacity-10 text-danger">
              <i class="bi bi-exclamation-triangle"></i>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- پنل تاشو نمودار تحلیل کلان ۱۴ روزه -->
    <div v-if="showMacroPanel" class="row g-3 mb-4">
      <div class="col-lg-8">
        <div class="bg-white rounded-4 p-4 border shadow-xs h-100">
          <div class="d-flex justify-content-between align-items-center mb-2">
            <h6 class="fw-bold mb-0 text-dark">ضربان مطالعه و تعامل کل آکادمی (۱۴ روز اخیر)</h6>
            <span class="badge bg-light text-muted border">دقایق مطالعه و تکمیل</span>
          </div>
          <apexchart
            type="area"
            height="210"
            :options="macroTrendOptions"
            :series="macroTrendSeries"
          />
        </div>
      </div>

      <div class="col-lg-4">
        <div class="bg-white rounded-4 p-4 border shadow-xs h-100">
          <h6 class="fw-bold mb-2 text-dark">جلسات پرتکرار (گلوگاه‌های آموزشی)</h6>
          <p class="text-muted small mb-3">جلساتی که بیشترین بازبینی را داشته‌اند:</p>
          <div v-if="topRewatched.length === 0" class="text-center text-muted small py-4 bg-light rounded-3">
            هنوز داده بازبینی ثبت نشده است.
          </div>
          <div v-else class="d-flex flex-column gap-2">
            <div
              v-for="(item, idx) in topRewatched"
              :key="idx"
              class="p-2 px-3 rounded-3 border bg-light d-flex justify-content-between align-items-center"
            >
              <div class="text-truncate pe-2 min-w-0">
                <div class="fw-semibold small text-truncate">{{ item.product_title }}</div>
                <div class="text-muted sp-num" style="font-size: 11px;">جلسه #{{ item.episode_id }}</div>
              </div>
              <span class="badge bg-warning text-dark sp-num">{{ item.rewatch_total }}×</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- نوار فیلتر یک‌خطی و مرتب -->
    <div class="bg-white rounded-4 p-3 border shadow-xs mb-4">
      <form @submit.prevent="fetchStudents" class="row g-2 align-items-center">
        <div class="col-md-3">
          <div class="input-group input-group-sm">
            <span class="input-group-text bg-light border-end-0 text-muted">
              <i class="bi bi-search"></i>
            </span>
            <input
              v-model="filters.q"
              type="text"
              class="form-control border-start-0"
              placeholder="جستجوی نام یا موبایل دانشجو..."
            />
          </div>
        </div>

        <div class="col-md-2">
          <select v-model="filters.program_type" class="form-select form-select-sm">
            <option value="">همه مدل‌های آموزشی</option>
            <option value="recorded">دوره ضبط‌شده</option>
            <option value="in_person">بوت‌کمپ حضوری</option>
            <option value="webinar">وبینار آنلاین</option>
            <option value="online">دوره آنلاین</option>
            <option value="book">کتاب</option>
          </select>
        </div>

        <div class="col-md-3">
          <select v-model="filters.product_id" class="form-select form-select-sm">
            <option value="">همه دوره‌ها و بوت‌کمپ‌ها</option>
            <option v-for="c in courseOptions" :key="c.value" :value="c.value">
              {{ c.text }}
            </option>
          </select>
        </div>

        <div class="col-md-2">
          <select v-model="filters.status" class="form-select form-select-sm">
            <option value="">همه وضعیت‌ها</option>
            <option value="high_risk">نیازمند توجه فوری (پرریسک)</option>
            <option value="active">فعال و در مسیر رشد</option>
            <option value="slow">کاهش ریتم فعالیت</option>
            <option value="inactive">متوقف / بدون شروع</option>
            <option value="completed">تکمیل / حضور ثبت‌شده</option>
          </select>
        </div>

        <div class="col-md-2 d-flex gap-2">
          <button
            type="submit"
            class="btn btn-sm text-white w-100 rounded-3 sp-pressable"
            style="background-color: #1c1395;"
          >
            اعمال فیلتر
          </button>
          <button
            v-if="hasActiveFilters"
            type="button"
            class="btn btn-sm btn-outline-secondary rounded-3 sp-pressable"
            @click="resetFilters"
            title="پاک کردن فیلترها"
          >
            <i class="bi bi-x-lg"></i>
          </button>
        </div>
      </form>
    </div>

    <!-- جدول دانشجومحور -->
    <div class="bg-white rounded-4 border shadow-xs overflow-hidden">
      <div v-if="loading && students.length === 0" class="text-center py-5">
        <div class="spinner-border text-primary"></div>
        <p class="text-muted small mt-2 mb-0">در حال دریافت لیست دانشجویان...</p>
      </div>

      <div v-else-if="students.length === 0" class="text-center py-5 text-muted">
        <i class="bi bi-inbox fs-2 d-block mb-2"></i>
        دانشجویی با فیلترهای انتخاب‌شده یافت نشد.
      </div>

      <div v-else class="table-responsive">
        <table class="table table-hover align-middle mb-0">
          <thead class="table-light">
            <tr class="small text-muted">
              <th class="ps-4 py-3">دانشجو</th>
              <th class="py-3">برنامه‌های ثبت‌نامی ({{ summary.total_enrollments || 0 }})</th>
              <th class="py-3">امتیاز سلامت رشد</th>
              <th class="py-3">تعامل ۳۶۰ درجه و نیوپاد</th>
              <th class="py-3">آخرین فعالیت (روز و ساعت)</th>
              <th class="pe-4 py-3 text-end">پرونده و کوچینگ</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="student in students" :key="student.user_id">
              <!-- ستون ۱: آواتار عکس پروفایل + اطلاعات دانشجو -->
              <td class="ps-4 py-3">
                <div class="d-flex align-items-center gap-3">
                  <div class="student-avatar-sm">
                    <img
                      v-if="resolveAvatarUrl(student) && !brokenAvatars[student.user_id]"
                      :src="resolveAvatarUrl(student)"
                      :alt="student.full_name"
                      class="student-avatar-img"
                      @error="brokenAvatars[student.user_id] = true"
                    />
                    <span v-else>{{ getInitials(student.full_name) }}</span>
                  </div>
                  <div class="min-w-0">
                    <div class="fw-bold text-dark text-truncate">{{ student.full_name }}</div>
                    <div class="small text-muted sp-ltr" dir="ltr">{{ student.mobile }}</div>
                  </div>
                </div>
              </td>

              <!-- ستون ۲: برنامه‌های ثبت‌نامی (درصد فقط برای دوره ضبط‌شده) -->
              <td class="py-3" style="min-width: 280px; max-width: 380px;">
                <div class="d-flex flex-column gap-2">
                  <div
                    v-for="prog in (student.programs || []).slice(0, 2)"
                    :key="prog.product_id"
                    class="program-item-card"
                    :class="programChipClass(prog.program_type)"
                  >
                    <div class="d-flex justify-content-between align-items-center gap-2 min-w-0">
                      <span class="fw-semibold text-truncate" :title="prog.product_title">
                        {{ prog.product_title }}
                      </span>
                      <span
                        v-if="isRecordedCourse(prog.program_type)"
                        class="program-progress-pill sp-num"
                      >
                        {{ prog.progress_percentage ?? 0 }}%
                      </span>
                      <span
                        v-else
                        class="program-type-tag"
                      >
                        {{ prog.program_type_label || typeLabelFallback(prog.program_type) }}
                      </span>
                    </div>
                    <div v-if="isRecordedCourse(prog.program_type)" class="program-meta-label">
                      {{ prog.program_type_label || "دوره ضبط‌شده" }}
                    </div>
                  </div>

                  <div
                    v-if="(student.programs || []).length > 2"
                    class="program-more-badge sp-num"
                  >
                    +{{ student.programs.length - 2 }} برنامه دیگر در پرونده
                  </div>
                </div>
              </td>

              <!-- ستون ۳: امتیاز سلامت رشد و وضعیت -->
              <td class="py-3" style="min-width: 175px;">
                <div class="d-flex justify-content-between align-items-center small mb-1">
                  <span class="fw-bold sp-num" :class="growthTextClass(student.growth_score)">
                    {{ student.growth_score }} / 100
                  </span>
                  <span class="badge rounded-pill" :class="riskBadgeClass(student.risk_level)" style="font-size: 10px;">
                    {{ student.risk_label }}
                  </span>
                </div>
                <div class="progress rounded-pill" style="height: 6px; background-color: #eef0f4;">
                  <div
                    class="progress-bar rounded-pill"
                    :class="growthBarClass(student.growth_score)"
                    :style="{ width: (student.growth_score || 0) + '%' }"
                  ></div>
                </div>
              </td>

              <!-- ستون ۴: خلاصه تعاملات ۳۶۰ درجه (پادکست / نیوپاد، مشاوره، کوچ) -->
              <td class="py-3">
                <div class="d-flex flex-wrap gap-1.5">
                  <span
                    v-if="student.podcast_count > 0"
                    class="badge bg-indigo-soft text-indigo rounded-pill sp-num"
                    title="اپیزودهای نیوپاد/پادکست گوش‌داده‌شده یا دانلودشده"
                  >
                    <i class="bi bi-headphones me-1"></i>{{ student.podcast_count }} نیوپاد/پادکست
                  </span>
                  <span
                    v-if="student.consultations_count > 0"
                    class="badge bg-amber-soft text-amber rounded-pill sp-num"
                    title="جلسات مشاوره رزروشده"
                  >
                    <i class="bi bi-calendar-check me-1"></i>{{ student.consultations_count }} مشاوره
                  </span>
                  <span
                    v-if="student.coach_notes_count > 0"
                    class="badge bg-success bg-opacity-10 text-success rounded-pill sp-num"
                    title="اقدامات کوچینگ ثبت‌شده"
                  >
                    <i class="bi bi-check2-circle me-1"></i>{{ student.coach_notes_count }} اقدام کوچ
                  </span>
                  <span
                    v-if="!student.podcast_count && !student.consultations_count && !student.coach_notes_count"
                    class="text-muted small"
                  >
                    بدون تعامل ثبت‌شده
                  </span>
                </div>
              </td>

              <!-- ستون ۵: آخرین فعالیت با روز و ساعت دقیق -->
              <td class="py-3">
                <div v-if="student.last_activity_at">
                  <div class="small fw-semibold text-dark sp-num">
                    {{ formatPersianDateTime(student.last_activity_at) }}
                  </div>
                  <div class="text-muted sp-num" style="font-size: 11px;">
                    {{ student.days_since_activity === 0 ? "امروز" : `${student.days_since_activity} روز پیش` }}
                    <span v-if="student.watched_minutes > 0"> • {{ student.watched_minutes }} دقیقه مشاهده/شنیدن</span>
                  </div>
                </div>
                <span v-else class="badge bg-light text-muted border fw-normal">فعالیتی ثبت نشده</span>
              </td>

              <!-- ستون ۶: دکمه ورود به پرونده ۳۶۰ درجه -->
              <td class="pe-4 py-3 text-end">
                <button
                  type="button"
                  class="btn btn-sm rounded-pill px-3 text-white sp-pressable"
                  style="background-color: #1c1395;"
                  @click="openStudentDetail(student)"
                >
                  <i class="bi bi-person-lines-fill me-1"></i>
                  پرونده ۳۶۰°
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- مودال تب‌بندی‌شده پرونده ۳۶۰ درجه دانشجو -->
    <Student360Modal
      v-model:model-value="detailModalOpen"
      :student="selectedStudent"
      :report="studentReport"
      :loading="detailLoading"
      @refresh-student="openStudentDetail"
    />
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from "vue";
import axios from "axios";
import VueApexCharts from "vue3-apexcharts";
import { toast } from "vue3-toastify";
import Student360Modal from "@/components/reports/Student360Modal.vue";

const apexchart = VueApexCharts;

const loading = ref(false);
const showMacroPanel = ref(false);
const students = ref([]);
const courseOptions = ref([]);
const dailyTrend = ref([]);
const topRewatched = ref([]);
const brokenAvatars = reactive({});
const localBridgeAvatars = reactive({});

async function syncBridgeAvatarForStudent(student) {
  const uid = student?.user_id ?? student?.id;
  if (!uid || localBridgeAvatars[uid]) return;
  try {
    const res = await fetch(`http://localhost:3001/api/user/avatar?userId=${encodeURIComponent(uid)}&phone=${encodeURIComponent(student?.mobile || "")}`);
    if (!res.ok) return;
    const data = await res.json();
    if (data?.avatar) {
      localBridgeAvatars[uid] = data.avatar;
      brokenAvatars[uid] = false;
    }
  } catch {
    // ignore if frontend dev server is offline
  }
}

const summary = reactive({
  total_students: 0,
  total_enrollments: 0,
  active_count: 0,
  slow_count: 0,
  inactive_count: 0,
  completed_count: 0,
  not_started_count: 0,
  high_risk_count: 0,
  average_progress: 0,
  average_growth_score: 0,
});

const filters = reactive({
  q: "",
  program_type: "",
  product_id: "",
  status: "",
});

const hasActiveFilters = computed(() =>
  Boolean(filters.q || filters.program_type || filters.product_id || filters.status)
);

const detailModalOpen = ref(false);
const detailLoading = ref(false);
const selectedStudent = ref(null);
const studentReport = ref(null);

const isRecordedCourse = (type) => {
  return String(type || "").toLowerCase() === "recorded";
};

const typeLabelFallback = (type) => {
  const map = {
    recorded: "دوره ضبط‌شده",
    in_person: "بوت‌کمپ حضوری",
    webinar: "وبینار آنلاین",
    online: "دوره آنلاین",
    book: "کتاب",
  };
  return map[type] || "برنامه آموزشی";
};

const normalizeAdminAvatarUrl = (raw) => {
  if (!raw || typeof raw !== "string") return "";
  const val = raw.trim();
  if (!val) return "";
  if (/^(https?:\/\/|data:image\/|blob:)/i.test(val)) return val;
  const clean = val.replace(/^\/+/, "");
  if (clean.startsWith("storage_public/")) {
    return `https://api.ehsanamirian.com/${clean}`;
  }
  return `https://api.ehsanamirian.com/storage_public/${clean}`;
};

const readLocalStoreAvatar = (student) => {
  try {
    const targetId = String(student?.user_id ?? student?.id ?? "");
    const targetMobile = String(student?.mobile ?? "").trim();
    const keys = ["auth_user", "user", "profileData", "profile"];

    for (const k of keys) {
      const cookieVal = document.cookie
        .split("; ")
        .find((row) => row.startsWith(`${k}=`))
        ?.split("=")
        .slice(1)
        .join("=");
      if (cookieVal) {
        const parsed = JSON.parse(decodeURIComponent(cookieVal));
        const av = parsed?.avatar || parsed?.avatar_url || "";
        if (av) {
          const sameId = targetId && String(parsed?.id ?? "") === targetId;
          const samePhone = targetMobile && String(parsed?.mobile ?? parsed?.phone ?? "").trim() === targetMobile;
          if (sameId || samePhone || !targetId) {
            return normalizeAdminAvatarUrl(av);
          }
        }
      }
    }

    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i) || "";
      if (!/user|auth|profile|avatar/i.test(key)) continue;
      const rawVal = localStorage.getItem(key) || "";
      if (!rawVal) continue;
      if (rawVal.startsWith("data:image/") || rawVal.startsWith("http")) {
        if (!targetId || key.includes(targetId)) {
          return normalizeAdminAvatarUrl(rawVal);
        }
      } else if (rawVal.startsWith("{")) {
        const parsed = JSON.parse(rawVal);
        const av = parsed?.avatar || parsed?.avatar_url || parsed?.user?.avatar || "";
        if (av) {
          const sameId = targetId && String(parsed?.id ?? parsed?.user?.id ?? "") === targetId;
          const samePhone = targetMobile && String(parsed?.mobile ?? parsed?.phone ?? parsed?.user?.mobile ?? "").trim() === targetMobile;
          if (sameId || samePhone || !targetId) {
            return normalizeAdminAvatarUrl(av);
          }
        }
      }
    }
  } catch {
    // ignore
  }
  return "";
};

const resolveAvatarUrl = (student) => {
  const uid = student?.user_id ?? student?.id;
  if (uid && localBridgeAvatars[uid]) return localBridgeAvatars[uid];
  const direct =
    student?.avatar_url ||
    student?.avatar ||
    student?.photo ||
    student?.profile_photo_url ||
    student?.user?.avatar_url ||
    student?.user?.avatar ||
    "";
  if (direct) return normalizeAdminAvatarUrl(direct);
  return readLocalStoreAvatar(student);
};

const fetchMacroAnalytics = async () => {
  try {
    const { data } = await axios.get("/learning/analytics");
    if (data?.success) {
      dailyTrend.value = data.daily_trend || [];
      topRewatched.value = data.top_rewatched || [];
    }
  } catch (e) {
    console.warn("Macro analytics warning:", e);
  }
};

const formatLocalEventDescription = (ev) => {
  const title = ev.item_title || "محتوای آموزشی";
  const type = String(ev.event_type || ev.action_type || "");
  if (type === "downloaded_podcast") return `دانلود فایل صوتی نیوپاد: ${title}`;
  if (type === "played_podcast") return `پخش صوتی نیوپاد: ${title}`;
  if (type === "viewed_podcast" || type === "viewed_episode") return `مشاهده صفحه اپیزود نیوپاد: ${title}`;
  if (type === "completed_lesson") return `تکمیل جلسه دوره: ${title}`;
  if (type === "watched_lesson") return `مشاهده جلسه دوره: ${title}`;
  return title;
};

const fetchLocalEvents = async () => {
  try {
    const res = await fetch("/__local-learning-events");
    const json = await res.json();
    return Array.isArray(json?.events) ? json.events : [];
  } catch {
    return [];
  }
};

const mergeLocalEventsIntoStudents = (list, localEvents) => {
  if (!localEvents.length) return list;
  const cloned = list.map((st) => ({ ...st }));
  const byUser = new Map();

  localEvents.forEach((ev) => {
    const uid = Number(ev.user_id || 0);
    if (!uid) return;
    if (!byUser.has(uid)) byUser.set(uid, []);
    byUser.get(uid).push(ev);
  });

  byUser.forEach((evs, uid) => {
    const podCount = evs.filter((e) =>
      String(e.item_type || "").includes("podcast") ||
      String(e.event_type || "").includes("podcast") ||
      String(e.event_type || "").includes("episode")
    ).length;
    const extraMinutes = Math.round(evs.reduce((acc, e) => acc + Number(e.watched_seconds || 0), 0) / 60);
    const latestAt = evs[0]?.created_at || new Date().toISOString();
    const existing = cloned.find((s) => Number(s.user_id) === uid);

    if (existing) {
      existing.podcast_count = Number(existing.podcast_count || 0) + podCount;
      existing.watched_minutes = Number(existing.watched_minutes || 0) + extraMinutes;
      if (!existing.last_activity_at || new Date(latestAt) > new Date(existing.last_activity_at)) {
        existing.last_activity_at = latestAt;
        existing.days_since_activity = 0;
      }
      if (!existing.avatar && evs[0]?.avatar) existing.avatar = evs[0].avatar;
    } else {
      const sample = evs[0];
      cloned.unshift({
        user_id: uid,
        full_name: sample.full_name || "کاربر تست لوکال",
        mobile: sample.mobile || "",
        avatar: sample.avatar || null,
        programs: [],
        growth_score: Math.min(100, 35 + evs.length * 10),
        risk_level: "healthy",
        risk_label: "فعال (تست لوکال)",
        podcast_count: podCount,
        consultations_count: 0,
        coach_notes_count: 0,
        watched_minutes: extraMinutes,
        last_activity_at: latestAt,
        days_since_activity: 0,
      });
    }
  });

  return cloned;
};

const fetchStudents = async () => {
  loading.value = true;
  try {
    const [apiRes, localEvents] = await Promise.all([
      axios.get("/learning/students", {
        params: {
          q: filters.q || undefined,
          program_type: filters.program_type || undefined,
          product_id: filters.product_id || undefined,
          status: filters.status || undefined,
        },
      }),
      fetchLocalEvents(),
    ]);
    const data = apiRes?.data;
    if (data?.success) {
      const merged = mergeLocalEventsIntoStudents(data.data || [], localEvents);
      students.value = merged;
    (students.value || []).forEach((st) => syncBridgeAvatarForStudent(st));
      Object.assign(summary, data.summary || {});
      summary.total_students = Math.max(Number(summary.total_students || 0), merged.length);

      const uniqueMap = new Map();
      students.value.forEach((st) => {
        (st.programs || []).forEach((p) => {
          if (p.product_id && p.product_title) {
            uniqueMap.set(p.product_id, p.product_title);
          }
        });
      });
      if (uniqueMap.size > 0 && courseOptions.value.length === 0) {
        uniqueMap.forEach((title, id) => {
          courseOptions.value.push({ value: id, text: title });
        });
      }
    }
  } finally {
    loading.value = false;
  }
};

const refreshAll = () => {
  fetchMacroAnalytics();
  fetchStudents();
};

const quickFilter = (status) => {
  filters.status = status;
  fetchStudents();
};

const resetFilters = () => {
  filters.q = "";
  filters.program_type = "";
  filters.product_id = "";
  filters.status = "";
  fetchStudents();
};

const openStudentDetail = async (student) => {
  if (!student) return;
  selectedStudent.value = student;
  studentReport.value = null;
  detailModalOpen.value = true;
  detailLoading.value = true;

  try {
    const [detailRes, localEvents] = await Promise.all([
      axios.get(`/learning/students/${student.user_id}`).catch(() => ({ data: null })),
      fetchLocalEvents(),
    ]);
    const data = detailRes?.data;
    const userLocalEvents = localEvents
      .filter((e) => Number(e.user_id) === Number(student.user_id))
      .map((e) => ({
        id: e.id,
        action_type: e.event_type || e.action_type || "viewed_podcast",
        description: formatLocalEventDescription(e),
        product_title: e.item_type === "podcast" ? "نیوپاد / پادکست" : (e.item_title || "دوره آموزشی"),
        created_at: e.created_at,
        meta: {},
      }));
    const userLocalPodcasts = userLocalEvents.filter(
      (e) => e.action_type.includes("podcast") || e.action_type.includes("episode")
    );

    if (data?.success) {
      studentReport.value = {
        ...data,
        student: {
          ...(data.student || {}),
          podcast_count: Number(data.student?.podcast_count || 0) + userLocalPodcasts.length,
        },
        unified_timeline: [...userLocalEvents, ...(data.unified_timeline || [])],
        podcast_activities: [...userLocalPodcasts, ...(data.podcast_activities || [])],
      };
    } else {
      studentReport.value = {
        student: {
          total_programs: (student.programs || []).length,
          podcast_count: student.podcast_count || 0,
          consultations_count: student.consultations_count || 0,
          avg_growth_score: student.growth_score || 0,
        },
        courses: student.programs || [],
        unified_timeline: userLocalEvents,
        podcast_activities: userLocalPodcasts,
        consultations: [],
      };
    }
  } catch (err) {
    console.error("Error loading student 360 report:", err);
    toast.error("دریافت جزئیات پرونده ۳۶۰ با خطا مواجه شد؛ خلاصه دانشجو نمایش داده می‌شود.");
    studentReport.value = {
      student: {
        total_programs: (student.programs || []).length,
        podcast_count: student.podcast_count || 0,
        consultations_count: student.consultations_count || 0,
        avg_growth_score: student.growth_score || 0,
      },
      courses: student.programs || [],
      unified_timeline: [],
      podcast_activities: [],
      consultations: [],
    };
  } finally {
    detailLoading.value = false;
  }
};

const macroTrendSeries = computed(() => [
  {
    name: "دقایق مطالعه",
    data: dailyTrend.value.map((d) => d.study_minutes || 0),
  },
  {
    name: "تکمیل جلسه / حضور / نیوپاد",
    data: dailyTrend.value.map(
      (d) => (d.completions || 0) + (d.webinar_joins || 0) + (d.podcast_actions || 0)
    ),
  },
]);

const macroTrendOptions = computed(() => ({
  chart: { toolbar: { show: false }, fontFamily: "inherit" },
  stroke: { curve: "smooth", width: 2.5 },
  colors: ["#1c1395", "#f38e1c"],
  fill: {
    type: "gradient",
    gradient: { shadeIntensity: 1, opacityFrom: 0.35, opacityTo: 0.05 },
  },
  xaxis: {
    categories: dailyTrend.value.map((d) => formatPersianDate(d.date)),
    labels: { style: { fontSize: "10px" } },
  },
  dataLabels: { enabled: false },
}));

const getInitials = (name) => {
  const parts = String(name || "د").trim().split(" ");
  return parts[0]?.[0] || "د";
};

const programChipClass = (type) => {
  switch (type) {
    case "in_person":
      return "prog-amber";
    case "webinar":
    case "online":
      return "prog-indigo";
    default:
      return "prog-neutral";
  }
};

const growthTextClass = (score) => {
  if (score >= 75) return "text-success";
  if (score >= 45) return "text-indigo";
  if (score >= 25) return "text-warning";
  return "text-danger";
};

const growthBarClass = (score) => {
  if (score >= 75) return "bg-success";
  if (score >= 45) return "bg-indigo-bar";
  if (score >= 25) return "bg-warning";
  return "bg-danger";
};

const riskBadgeClass = (level) => {
  switch (level) {
    case "low":
      return "bg-success";
    case "medium":
      return "bg-info text-dark";
    case "high":
      return "bg-warning text-dark";
    default:
      return "bg-danger";
  }
};

const formatPersianDate = (iso) => {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleDateString("fa-IR");
};

const formatPersianDateTime = (iso) => {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleString("fa-IR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
};

onMounted(() => {
  refreshAll();
});
</script>

<style scoped>
.text-indigo { color: #1c1395; }
.text-amber { color: #f38e1c; }
.bg-indigo-soft { background-color: rgba(28, 19, 149, 0.09); }
.bg-amber-soft { background-color: rgba(243, 142, 28, 0.14); }
.bg-indigo-bar { background-color: #1c1395; }
.shadow-xs { box-shadow: 0 2px 10px rgba(0, 0, 0, 0.035); }
.sp-num { font-variant-numeric: tabular-nums; letter-spacing: 0; }
.sp-ltr { unicode-bidi: isolate; font-variant-numeric: tabular-nums; }

.sp-pressable {
  touch-action: manipulation;
  transition: transform 140ms cubic-bezier(0.23, 1, 0.32, 1), opacity 140ms ease;
}

.sp-pressable:active {
  transform: scale(0.97);
}

.header-icon-box {
  width: 38px;
  height: 38px;
  border-radius: 12px;
  background: linear-gradient(135deg, #1c1395, #3b2fd1);
  color: #fff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 1.1rem;
  flex-shrink: 0;
}

.kpi-card {
  transition: transform 180ms cubic-bezier(0.23, 1, 0.32, 1), box-shadow 180ms ease;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.03);
}

@media (hover: hover) and (pointer: fine) {
  .kpi-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 18px rgba(28, 19, 149, 0.08);
  }
}

.kpi-icon {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
  flex-shrink: 0;
}

.student-avatar-sm {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  background: rgba(28, 19, 149, 0.08);
  color: #1c1395;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 0.95rem;
  flex-shrink: 0;
  overflow: hidden;
  border: 1px solid rgba(28, 19, 149, 0.12);
}

.student-avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.program-item-card {
  padding: 8px 12px;
  border-radius: 10px;
  font-size: 12px;
  border: 1px solid transparent;
}

.program-progress-pill {
  background: rgba(255, 255, 255, 0.9);
  padding: 2px 8px;
  border-radius: 99px;
  font-size: 11px;
  font-weight: 700;
  flex-shrink: 0;
}

.program-type-tag {
  background: rgba(255, 255, 255, 0.78);
  padding: 2px 8px;
  border-radius: 99px;
  font-size: 10.5px;
  font-weight: 600;
  flex-shrink: 0;
}

.program-meta-label {
  font-size: 10.5px;
  opacity: 0.85;
  margin-top: 2px;
}

.program-more-badge {
  font-size: 11px;
  color: #4b5563;
  background: #f9fafb;
  border: 1px dashed #d1d5db;
  border-radius: 8px;
  padding: 4px 10px;
  text-align: center;
}

.prog-indigo {
  background: rgba(28, 19, 149, 0.06);
  border-color: rgba(28, 19, 149, 0.14);
  color: #1c1395;
}

.prog-amber {
  background: rgba(243, 142, 28, 0.1);
  border-color: rgba(243, 142, 28, 0.24);
  color: #8a4b04;
}

.prog-neutral {
  background: #f8f9fa;
  border-color: #e5e7eb;
  color: #1f2937;
}

@media (prefers-reduced-motion: reduce) {
  .kpi-card,
  .sp-pressable {
    transition: opacity 150ms ease;
    transform: none !important;
  }
}
</style>




