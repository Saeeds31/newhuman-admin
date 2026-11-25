<template>
  <b-container fluid class="py-4">
    <!-- کارت هدر و فیلترها -->
    <div class="card mb-4 shadow-sm">
      <div class="card-header d-flex justify-content-between align-items-center">
        <h4 class="mb-0 d-flex align-items-center gap-2">
          <i class="bi bi-mortarboard-fill text-primary"></i>
          <span>گزارش پایش پیشرفت دانشجویان</span>
        </h4>
        <div class="d-flex align-items-center gap-2">
          <b-spinner small v-if="loading"></b-spinner>
          <b-button size="sm" variant="outline-secondary" @click="fetchStudents">
            <i class="bi bi-arrow-clockwise"></i> بروزرسانی
          </b-button>
        </div>
      </div>

      <div class="card-body">
        <!-- کارت‌های آمار خلاصه -->
        <b-row class="g-3 mb-4">
          <b-col sm="6" md="4" lg="2">
            <div class="p-3 rounded border bg-light text-center h-100">
              <div class="text-muted small mb-1">کل ثبت‌نام‌ها</div>
              <div class="h4 mb-0 fw-bold">{{ summary.total_enrollments }}</div>
            </div>
          </b-col>
          <b-col sm="6" md="4" lg="2">
            <div class="p-3 rounded border bg-success bg-opacity-10 text-center h-100">
              <div class="text-success small mb-1">فعال و منظم</div>
              <div class="h4 mb-0 fw-bold text-success">{{ summary.active_count }}</div>
            </div>
          </b-col>
          <b-col sm="6" md="4" lg="2">
            <div class="p-3 rounded border bg-warning bg-opacity-10 text-center h-100">
              <div class="text-warning small mb-1">نیازمند پیگیری</div>
              <div class="h4 mb-0 fw-bold text-warning">{{ summary.slow_count }}</div>
            </div>
          </b-col>
          <b-col sm="6" md="4" lg="2">
            <div class="p-3 rounded border bg-danger bg-opacity-10 text-center h-100">
              <div class="text-danger small mb-1">متوقف / رهاکرده</div>
              <div class="h4 mb-0 fw-bold text-danger">{{ summary.inactive_count }}</div>
            </div>
          </b-col>
          <b-col sm="6" md="4" lg="2">
            <div class="p-3 rounded border bg-primary bg-opacity-10 text-center h-100">
              <div class="text-primary small mb-1">تکمیل‌شده</div>
              <div class="h4 mb-0 fw-bold text-primary">{{ summary.completed_count }}</div>
            </div>
          </b-col>
          <b-col sm="6" md="4" lg="2">
            <div class="p-3 rounded border bg-info bg-opacity-10 text-center h-100">
              <div class="text-info small mb-1">میانگین پیشرفت کل</div>
              <div class="h4 mb-0 fw-bold text-info">{{ summary.average_progress }}%</div>
            </div>
          </b-col>
        </b-row>

        <!-- فرم جستجو و فیلتر -->
        <b-form @submit.prevent="fetchStudents">
          <b-row class="g-3 align-items-end">
            <b-col md="4">
              <b-form-group label="جستجوی دانشجو (نام یا موبایل)" class="mb-0">
                <b-form-input
                  v-model="filters.q"
                  placeholder="مثلاً علی رضایی یا 0912..."
                />
              </b-form-group>
            </b-col>
            <b-col md="3">
              <b-form-group label="فیلتر دوره" class="mb-0">
                <b-form-select v-model="filters.product_id" :options="courseOptions" />
              </b-form-group>
            </b-col>
            <b-col md="3">
              <b-form-group label="وضعیت یادگیری" class="mb-0">
                <b-form-select v-model="filters.status" :options="statusOptions" />
              </b-form-group>
            </b-col>
            <b-col md="2" class="d-flex gap-2">
              <b-button type="submit" variant="primary" class="w-100">
                <i class="bi bi-funnel"></i> فیلتر
              </b-button>
              <b-button type="button" variant="outline-secondary" @click="resetFilters">
                پاک
              </b-button>
            </b-col>
          </b-row>
        </b-form>
      </div>
    </div>

    <!-- جدول دانشجویان -->
    <b-card class="shadow-sm">
      <b-table
        :items="students"
        :fields="fields"
        striped
        hover
        responsive
        empty-text="دانشجویی با این فیلترها یافت نشد."
        show-empty
      >
        <template #cell(full_name)="data">
          <div class="fw-bold">{{ data.item.full_name }}</div>
          <div class="small text-muted" dir="ltr">{{ data.item.mobile }}</div>
        </template>

        <template #cell(product_title)="data">
          <span class="fw-medium">{{ data.item.product_title }}</span>
        </template>

        <template #cell(progress_percentage)="data">
          <div style="min-width: 140px;">
            <div class="d-flex justify-content-between small mb-1">
              <span class="fw-bold">{{ data.item.progress_percentage }}%</span>
              <span class="text-muted">{{ data.item.completed_episodes }} جلسه</span>
            </div>
            <div class="progress" style="height: 8px;">
              <div
                class="progress-bar"
                :class="progressBarClass(data.item.progress_percentage)"
                role="progressbar"
                :style="{ width: data.item.progress_percentage + '%' }"
              ></div>
            </div>
          </div>
        </template>

        <template #cell(watched_minutes)="data">
          <span>{{ data.item.watched_minutes }} دقیقه</span>
        </template>

        <template #cell(last_activity_at)="data">
          <span v-if="data.item.last_activity_at">
            {{ formatPersianDate(data.item.last_activity_at) }}
            <small class="d-block text-muted">({{ data.item.days_since_activity }} روز پیش)</small>
          </span>
          <span v-else class="text-muted small">هنوز شروع نشده</span>
        </template>

        <template #cell(status_label)="data">
          <span class="badge" :class="statusBadgeClass(data.item.status_code)">
            {{ data.item.status_label }}
          </span>
        </template>

        <template #cell(actions)="data">
          <b-button
            size="sm"
            variant="outline-primary"
            @click="openStudentDetail(data.item)"
          >
            <i class="bi bi-graph-up"></i> نمودار و جزئیات
          </b-button>
        </template>
      </b-table>
    </b-card>

    <!-- مودال نمودار روند پیشرفت و تایم‌لاین دانشجو -->
    <b-modal
      v-model="detailModalOpen"
      size="xl"
      hide-footer
      :title="selectedStudent ? `گزارش عملکرد و نمودار پیشرفت: ${selectedStudent.full_name}` : 'گزارش دانشجو'"
    >
      <div v-if="detailLoading" class="text-center py-5">
        <b-spinner variant="primary"></b-spinner>
        <p class="text-muted mt-2">در حال دریافت داده‌های تحلیلی...</p>
      </div>

      <div v-else-if="studentReport">
        <div
          v-for="course in studentReport.courses"
          :key="course.product_id"
          class="border rounded p-3 mb-4"
        >
          <div class="d-flex flex-wrap justify-content-between align-items-center mb-3 pb-2 border-bottom">
            <h5 class="mb-0 text-primary">{{ course.product_title }}</h5>
            <div class="d-flex gap-3 small">
              <span>پیشرفت دانشجو: <strong>{{ course.progress_percentage }}%</strong></span>
              <span>میانگین کل دانشجویان دوره: <strong>{{ course.cohort_average }}%</strong></span>
              <span>زمان مشاهده: <strong>{{ course.watched_minutes }} دقیقه</strong></span>
            </div>
          </div>

          <b-row class="g-4">
            <!-- نمودار روند پیشرفت -->
            <b-col lg="7">
              <h6 class="text-muted mb-2">نمودار روند پیشرفت در طول زمان</h6>
              <apexchart
                type="area"
                height="260"
                :options="buildChartOptions(course)"
                :series="buildChartSeries(course)"
              />
            </b-col>

            <!-- تایم‌لاین فعالیت‌ها -->
            <b-col lg="5">
              <h6 class="text-muted mb-2">تاریخچه اقدامات دانشجو</h6>
              <div style="max-height: 260px; overflow-y: auto;" class="pe-2">
                <div
                  v-if="!course.timeline || course.timeline.length === 0"
                  class="text-muted small py-3 text-center border rounded"
                >
                  هنوز فعالیتی ثبت نشده است.
                </div>
                <div
                  v-for="item in course.timeline"
                  :key="item.id"
                  class="border-start border-2 border-primary ps-3 pb-3 position-relative"
                >
                  <div class="fw-medium small">{{ item.description }}</div>
                  <div class="text-muted" style="font-size: 11px;">
                    {{ formatPersianDateTime(item.created_at) }}
                  </div>
                </div>
              </div>
            </b-col>
          </b-row>
        </div>
      </div>
    </b-modal>
  </b-container>
</template>

<script setup>
import { ref, reactive, onMounted } from "vue";
import axios from "axios";
import VueApexCharts from "vue3-apexcharts";

const apexchart = VueApexCharts;

const loading = ref(false);
const students = ref([]);
const courseOptions = ref([{ value: "", text: "همه دوره‌ها" }]);

const summary = reactive({
  total_enrollments: 0,
  active_count: 0,
  slow_count: 0,
  inactive_count: 0,
  completed_count: 0,
  not_started_count: 0,
  average_progress: 0,
});

const filters = reactive({
  q: "",
  product_id: "",
  status: "",
});

const statusOptions = [
  { value: "", text: "همه وضعیت‌ها" },
  { value: "active", text: "در حال پیشروی منظم" },
  { value: "slow", text: "نیازمند پیگیری" },
  { value: "inactive", text: "متوقف / رهاکرده" },
  { value: "completed", text: "تکمیل‌شده" },
  { value: "not_started", text: "شروع نشده" },
];

const fields = [
  { key: "full_name", label: "دانشجو" },
  { key: "product_title", label: "دوره" },
  { key: "progress_percentage", label: "درصد پیشرفت" },
  { key: "watched_minutes", label: "زمان مطالعه" },
  { key: "last_activity_at", label: "آخرین فعالیت" },
  { key: "status_label", label: "وضعیت" },
  { key: "actions", label: "عملیات" },
];

const detailModalOpen = ref(false);
const detailLoading = ref(false);
const selectedStudent = ref(null);
const studentReport = ref(null);

const fetchStudents = async () => {
  loading.value = true;
  try {
    const { data } = await axios.get("/learning/students", {
      params: {
        q: filters.q || undefined,
        product_id: filters.product_id || undefined,
        status: filters.status || undefined,
      },
    });
    if (data?.success) {
      students.value = data.data || [];
      Object.assign(summary, data.summary || {});

      // ساخت لیست دوره‌های موجود برای فیلتر
      const uniqueCourses = new Map();
      students.value.forEach((s) => {
        if (s.product_id && s.product_title) {
          uniqueCourses.set(s.product_id, s.product_title);
        }
      });
      if (uniqueCourses.size > 0 && courseOptions.value.length === 1) {
        uniqueCourses.forEach((title, id) => {
          courseOptions.value.push({ value: id, text: title });
        });
      }
    }
  } finally {
    loading.value = false;
  }
};

const resetFilters = () => {
  filters.q = "";
  filters.product_id = "";
  filters.status = "";
  fetchStudents();
};

const openStudentDetail = async (student) => {
  selectedStudent.value = student;
  studentReport.value = null;
  detailModalOpen.value = true;
  detailLoading.value = true;

  try {
    const { data } = await axios.get(`/learning/students/${student.user_id}`);
    if (data?.success) {
      studentReport.value = data;
    }
  } finally {
    detailLoading.value = false;
  }
};

const buildChartSeries = (course) => {
  const seriesData = (course.chart_series || []).map((pt) => pt.percentage);
  return [
    {
      name: "پیشرفت دانشجو (%)",
      data: seriesData.length ? seriesData : [0],
    },
  ];
};

const buildChartOptions = (course) => {
  const categories = (course.chart_series || []).map((pt) =>
    pt.date ? formatPersianDate(pt.date) : ""
  );
  return {
    chart: {
      toolbar: { show: false },
      fontFamily: "inherit",
    },
    stroke: { curve: "smooth", width: 3 },
    colors: ["#0d6efd"],
    fill: {
      type: "gradient",
      gradient: { shadeIntensity: 1, opacityFrom: 0.4, opacityTo: 0.05 },
    },
    xaxis: {
      categories: categories.length ? categories : ["شروع"],
    },
    yaxis: {
      min: 0,
      max: 100,
      labels: { formatter: (val) => `${val}%` },
    },
    annotations: {
      yaxis: [
        {
          y: course.cohort_average || 0,
          borderColor: "#198754",
          label: {
            text: `میانگین دوره: ${course.cohort_average || 0}%`,
            style: { background: "#198754", color: "#fff" },
          },
        },
      ],
    },
    dataLabels: { enabled: false },
  };
};

const progressBarClass = (pct) => {
  if (pct >= 100) return "bg-primary";
  if (pct >= 50) return "bg-success";
  if (pct >= 20) return "bg-warning";
  return "bg-danger";
};

const statusBadgeClass = (code) => {
  switch (code) {
    case "completed":
      return "bg-primary";
    case "active":
      return "bg-success";
    case "slow":
      return "bg-warning text-dark";
    case "inactive":
      return "bg-danger";
    default:
      return "bg-secondary";
  }
};

const formatPersianDate = (iso) => {
  if (!iso) return "-";
  return new Date(iso).toLocaleDateString("fa-IR");
};

const formatPersianDateTime = (iso) => {
  if (!iso) return "-";
  return new Date(iso).toLocaleString("fa-IR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
};

onMounted(fetchStudents);
</script>