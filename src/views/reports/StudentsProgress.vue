<template>
  <b-container fluid class="py-4" dir="rtl">
    <!-- هدر اصلی و دکمه بروزرسانی -->
    <div class="card mb-4 shadow-sm border-0">
      <div class="card-header bg-white py-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
        <div>
          <h4 class="mb-1 d-flex align-items-center gap-2 fw-bold text-dark">
            <i class="bi bi-activity text-primary"></i>
            <span>سیستم هوشمند پایش رشد و کوچینگ دانشجویان</span>
          </h4>
          <p class="text-muted small mb-0">
            تحلیل رفتار مطالعه، حضور در وبینارها، بوت‌کمپ‌های حضوری و تشخیص خودکار ریسک ریزش
          </p>
        </div>
        <div class="d-flex align-items-center gap-2">
          <b-spinner small v-if="loading || analyticsLoading"></b-spinner>
          <b-button size="sm" variant="outline-primary" @click="refreshAll">
            <i class="bi bi-arrow-clockwise me-1"></i> بروزرسانی داده‌ها
          </b-button>
        </div>
      </div>

      <div class="card-body">
        <!-- کارت‌های KPI خلاصه -->
        <b-row class="g-3 mb-4">
          <b-col sm="6" md="4" lg="2">
            <div class="p-3 rounded-3 border bg-light text-center h-100">
              <div class="text-muted small mb-1">کل ثبت‌نام‌ها</div>
              <div class="h4 mb-0 fw-bold text-dark">{{ summary.total_enrollments }}</div>
            </div>
          </b-col>
          <b-col sm="6" md="4" lg="2">
            <div class="p-3 rounded-3 border bg-primary bg-opacity-10 text-center h-100">
              <div class="text-primary small mb-1">میانگین سلامت رشد</div>
              <div class="h4 mb-0 fw-bold text-primary">{{ summary.average_growth_score }} <small class="fs-6">/ 100</small></div>
            </div>
          </b-col>
          <b-col sm="6" md="4" lg="2">
            <div class="p-3 rounded-3 border bg-success bg-opacity-10 text-center h-100">
              <div class="text-success small mb-1">در مسیر رشد منظم</div>
              <div class="h4 mb-0 fw-bold text-success">{{ summary.active_count }}</div>
            </div>
          </b-col>
          <b-col sm="6" md="4" lg="2">
            <div class="p-3 rounded-3 border bg-warning bg-opacity-10 text-center h-100">
              <div class="text-warning small mb-1">نیازمند پیگیری</div>
              <div class="h4 mb-0 fw-bold text-warning">{{ summary.slow_count }}</div>
            </div>
          </b-col>
          <b-col sm="6" md="4" lg="2">
            <div
              class="p-3 rounded-3 border bg-danger bg-opacity-10 text-center h-100 cursor-pointer"
              style="cursor: pointer;"
              @click="filterHighRiskQuick"
              title="کلیک برای نمایش دانشجویان نیازمند اقدام فوری"
            >
              <div class="text-danger small mb-1">هشدار ریسک ریزش</div>
              <div class="h4 mb-0 fw-bold text-danger">{{ summary.high_risk_count }}</div>
            </div>
          </b-col>
          <b-col sm="6" md="4" lg="2">
            <div class="p-3 rounded-3 border bg-info bg-opacity-10 text-center h-100">
              <div class="text-info small mb-1">تکمیل / حضور ثبت‌شده</div>
              <div class="h4 mb-0 fw-bold text-info">{{ summary.completed_count }}</div>
            </div>
          </b-col>
        </b-row>

        <!-- داشبورد کلان ۱۴ روز اخیر و گلوگاه‌های آموزشی -->
        <b-row class="g-3 mb-4">
          <b-col lg="8">
            <div class="border rounded-3 p-3 h-100 bg-white">
              <div class="d-flex justify-content-between align-items-center mb-2">
                <h6 class="fw-bold mb-0 text-dark">
                  <i class="bi bi-bar-chart-line text-primary me-1"></i>
                  ضربان مطالعه و تعامل کل آکادمی (۱۴ روز اخیر)
                </h6>
                <span class="badge bg-light text-muted border">دقایق مطالعه روزانه</span>
              </div>
              <apexchart
                type="area"
                height="200"
                :options="macroTrendOptions"
                :series="macroTrendSeries"
              />
            </div>
          </b-col>

          <b-col lg="4">
            <div class="border rounded-3 p-3 h-100 bg-white d-flex flex-column justify-content-between">
              <div>
                <h6 class="fw-bold mb-2 text-dark">
                  <i class="bi bi-arrow-repeat text-warning me-1"></i>
                  گلوگاه‌ها و جلسات پرتکرار (نیازمند توجه کوچ)
                </h6>
                <p class="text-muted small mb-2">
                  جلساتی که دانشجویان بیشترین بازبینی را روی آن‌ها داشته‌اند:
                </p>

                <div v-if="topRewatched.length === 0" class="text-muted small text-center py-4 border rounded bg-light">
                  هنوز داده بازبینی قابل توجهی ثبت نشده است.
                </div>

                <div v-else class="d-flex flex-column gap-2">
                  <div
                    v-for="(item, idx) in topRewatched"
                    :key="idx"
                    class="p-2 rounded border bg-light d-flex justify-content-between align-items-center"
                  >
                    <div class="text-truncate pe-2">
                      <div class="fw-semibold small text-truncate">{{ item.product_title }}</div>
                      <div class="text-muted" style="font-size: 11px;">جلسه #{{ item.episode_id }}</div>
                    </div>
                    <span class="badge bg-warning text-dark">
                      {{ item.rewatch_total }} بار بازبینی
                    </span>
                  </div>
                </div>
              </div>

              <div class="mt-3 pt-2 border-top d-flex justify-content-between small text-muted">
                <span>میانگین پیشرفت کل دوره‌ها:</span>
                <strong class="text-dark">{{ summary.average_progress }}%</strong>
              </div>
            </div>
          </b-col>
        </b-row>

        <!-- فرم جستجو و فیلترهای چندبعدی -->
        <b-form @submit.prevent="fetchStudents" class="bg-light p-3 rounded-3 border">
          <b-row class="g-2 align-items-end">
            <b-col md="3">
              <b-form-group label="جستجوی دانشجو" class="mb-0 small fw-semibold">
                <b-form-input
                  v-model="filters.q"
                  size="sm"
                  placeholder="نام یا شماره موبایل..."
                />
              </b-form-group>
            </b-col>

            <b-col md="2">
              <b-form-group label="نوع برنامه آموزشی" class="mb-0 small fw-semibold">
                <b-form-select
                  v-model="filters.program_type"
                  size="sm"
                  :options="programTypeOptions"
                />
              </b-form-group>
            </b-col>

            <b-col md="3">
              <b-form-group label="عنوان دوره / وبینار / بوت‌کمپ" class="mb-0 small fw-semibold">
                <b-form-select
                  v-model="filters.product_id"
                  size="sm"
                  :options="courseOptions"
                />
              </b-form-group>
            </b-col>

            <b-col md="2">
              <b-form-group label="وضعیت / سطح ریسک" class="mb-0 small fw-semibold">
                <b-form-select
                  v-model="filters.status"
                  size="sm"
                  :options="statusOptions"
                />
              </b-form-group>
            </b-col>

            <b-col md="2" class="d-flex gap-2">
              <b-button type="submit" size="sm" variant="primary" class="w-100">
                <i class="bi bi-funnel"></i> اعمال فیلتر
              </b-button>
              <b-button type="button" size="sm" variant="outline-secondary" @click="resetFilters">
                پاک
              </b-button>
            </b-col>
          </b-row>
        </b-form>
      </div>
    </div>

    <!-- جدول پایش دانشجویان -->
    <b-card class="shadow-sm border-0">
      <b-table
        :items="students"
        :fields="fields"
        striped
        hover
        responsive
        align-v="middle"
        empty-text="دانشجویی با این فیلترها یافت نشد."
        show-empty
      >
        <template #cell(full_name)="data">
          <div class="fw-bold text-dark">{{ data.item.full_name }}</div>
          <div class="small text-muted" dir="ltr">{{ data.item.mobile }}</div>
        </template>

        <template #cell(product_title)="data">
          <div class="fw-medium text-dark mb-1">{{ data.item.product_title }}</div>
          <span class="badge" :class="programBadgeClass(data.item.program_type)">
            {{ data.item.program_type_label }}
          </span>
        </template>

        <template #cell(growth_score)="data">
          <div style="min-width: 135px;">
            <div class="d-flex justify-content-between align-items-center small mb-1">
              <span class="fw-bold" :class="growthTextClass(data.item.growth_score)">
                {{ data.item.growth_score }} / 100
              </span>
              <span class="badge" :class="riskBadgeClass(data.item.risk_level)" style="font-size: 10px;">
                {{ shortRiskLabel(data.item.risk_level) }}
              </span>
            </div>
            <div class="progress" style="height: 6px;">
              <div
                class="progress-bar"
                :class="growthBarClass(data.item.growth_score)"
                role="progressbar"
                :style="{ width: data.item.growth_score + '%' }"
              ></div>
            </div>
          </div>
        </template>

        <template #cell(progress_percentage)="data">
          <div style="min-width: 130px;">
            <div class="d-flex justify-content-between small mb-1">
              <span class="fw-bold">{{ data.item.progress_percentage }}%</span>
              <span class="text-muted">
                {{
                  data.item.program_type === 'in_person' || data.item.program_type === 'webinar'
                    ? `${data.item.attendance_count} حضور`
                    : `${data.item.completed_episodes} جلسه`
                }}
              </span>
            </div>
            <div class="progress" style="height: 6px;">
              <div
                class="progress-bar"
                :class="progressBarClass(data.item.progress_percentage)"
                role="progressbar"
                :style="{ width: data.item.progress_percentage + '%' }"
              ></div>
            </div>
          </div>
        </template>

        <template #cell(last_activity_at)="data">
          <div v-if="data.item.last_activity_at">
            <span class="small fw-medium">{{ formatPersianDate(data.item.last_activity_at) }}</span>
            <small class="d-block text-muted">({{ data.item.days_since_activity }} روز پیش)</small>
          </div>
          <span v-else class="text-muted small">هنوز شروع نشده</span>
          <small class="text-muted d-block" v-if="data.item.watched_minutes > 0">
            {{ data.item.watched_minutes }} دقیقه مطالعه
          </small>
        </template>

        <template #cell(recommended_action)="data">
          <div class="small text-secondary" style="max-width: 220px; line-height: 1.4;">
            {{ data.item.recommended_action }}
          </div>
          <span v-if="data.item.coach_notes_count > 0" class="badge bg-info bg-opacity-10 text-info border border-info mt-1">
            {{ data.item.coach_notes_count }} اقدام کوچ ثبت‌شده
          </span>
        </template>

        <template #cell(actions)="data">
          <b-button
            size="sm"
            variant="primary"
            @click="openStudentDetail(data.item)"
          >
            <i class="bi bi-person-lines-fill me-1"></i> پرونده ۳۶۰° و کوچینگ
          </b-button>
        </template>
      </b-table>
    </b-card>

    <!-- مودال پرونده ۳۶۰ درجه رشد دانشجو و ثبت اقدامات کوچینگ -->
    <b-modal
      v-model="detailModalOpen"
      size="xl"
      hide-footer
      scrollable
      :title="selectedStudent ? `پرونده ۳۶۰ درجه رشد و کوچینگ: ${selectedStudent.full_name}` : 'پرونده دانشجو'"
    >
      <div v-if="detailLoading" class="text-center py-5">
        <b-spinner variant="primary"></b-spinner>
        <p class="text-muted mt-2">در حال تحلیل داده‌های رفتاری و نمودارهای رشد دانشجو...</p>
      </div>

      <div v-else-if="studentReport">
        <!-- خلاصه پروفایل دانشجو -->
        <div class="p-3 mb-4 rounded-3 border bg-light d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <h5 class="fw-bold mb-1 text-dark">{{ studentReport.student.full_name }}</h5>
            <div class="small text-muted">
              موبایل: <span dir="ltr" class="fw-semibold">{{ studentReport.student.mobile }}</span>
              <span class="mx-2">|</span>
              تعداد برنامه‌های ثبت‌نامی: <strong>{{ studentReport.student.total_programs }}</strong>
            </div>
          </div>
          <div class="text-end">
            <div class="small text-muted">میانگین کل امتیاز سلامت رشد</div>
            <div class="h4 fw-bold mb-0" :class="growthTextClass(studentReport.student.avg_growth_score)">
              {{ studentReport.student.avg_growth_score }} از ۱۰۰
            </div>
          </div>
        </div>

        <!-- کارت تحلیلی هر برنامه / دوره / وبینار / بوت‌کمپ -->
        <div
          v-for="course in studentReport.courses"
          :key="course.product_id"
          class="border rounded-3 p-3 mb-4 bg-white shadow-sm"
        >
          <!-- هدر برنامه و امتیاز سلامت رشد -->
          <div class="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-3 pb-3 border-bottom">
            <div>
              <div class="d-flex align-items-center gap-2 mb-1">
                <h5 class="mb-0 fw-bold text-primary">{{ course.product_title }}</h5>
                <span class="badge" :class="programBadgeClass(course.program_type)">
                  {{ course.program_type_label }}
                </span>
                <span class="badge" :class="riskBadgeClass(course.risk_level)">
                  {{ course.risk_label }}
                </span>
              </div>
              <div class="small text-muted">
                پیشرفت: <strong>{{ course.progress_percentage }}%</strong>
                (میانگین هم‌دوره‌ای‌ها: <strong>{{ course.cohort_average }}%</strong>)
                <span class="mx-2">•</span>
                زمان مطالعه: <strong>{{ course.watched_minutes }} دقیقه</strong>
                <span class="mx-2">•</span>
                جلسات تکمیل‌شده: <strong>{{ course.completed_episodes }}</strong>
              </div>
            </div>

            <div class="p-2 px-3 rounded-3 border bg-light text-end" style="max-width: 380px;">
              <div class="d-flex justify-content-between align-items-center mb-1">
                <span class="small fw-bold text-dark">امتیاز سلامت رشد:</span>
                <span class="fw-bold fs-5" :class="growthTextClass(course.growth_score)">
                  {{ course.growth_score }}/100
                </span>
              </div>
              <div class="small text-primary">
                <i class="bi bi-lightbulb-fill me-1"></i>
                <strong>پیشنهاد کوچ:</strong> {{ course.recommended_action }}
              </div>
            </div>
          </div>

          <!-- ردیف نمودارهای تحلیلی ۳گانه -->
          <b-row class="g-3 mb-4">
            <!-- نمودار ۱: روند پیشرفت در مقایسه با میانگین دوره -->
            <b-col lg="5">
              <div class="border rounded-3 p-2.5 h-100">
                <h6 class="small fw-bold text-muted mb-2">
                  <i class="bi bi-graph-up-arrow text-primary me-1"></i>
                  مسیر پیشرفت در مقایسه با میانگین دوره
                </h6>
                <apexchart
                  type="area"
                  height="220"
                  :options="buildProgressChartOptions(course)"
                  :series="buildProgressChartSeries(course)"
                />
              </div>
            </b-col>

            <!-- نمودار ۲: ضربان مطالعه ۱۴ روز اخیر -->
            <b-col lg="4">
              <div class="border rounded-3 p-2.5 h-100">
                <h6 class="small fw-bold text-muted mb-2">
                  <i class="bi bi-activity text-success me-1"></i>
                  ضربان مطالعه ۱۴ روز اخیر (دقیقه)
                </h6>
                <apexchart
                  type="bar"
                  height="220"
                  :options="buildPulseChartOptions(course)"
                  :series="buildPulseChartSeries(course)"
                />
              </div>
            </b-col>

            <!-- نمودار ۳: ساعات طلایی مطالعه -->
            <b-col lg="3">
              <div class="border rounded-3 p-2.5 h-100">
                <h6 class="small fw-bold text-muted mb-2">
                  <i class="bi bi-clock-history text-warning me-1"></i>
                  ساعات طلایی مطالعه
                </h6>
                <apexchart
                  type="donut"
                  height="220"
                  :options="buildTimeBucketOptions()"
                  :series="buildTimeBucketSeries(course)"
                />
              </div>
            </b-col>
          </b-row>

          <!-- ردیف پایین: تحلیل ریز جلسات + پنل ثبت اقدام کوچینگ و حضور -->
          <b-row class="g-3">
            <!-- تحلیل تک‌تک جلسات و نقاط توقف/بازبینی -->
            <b-col lg="6">
              <div class="border rounded-3 p-3 h-100">
                <h6 class="small fw-bold text-dark mb-2">
                  <i class="bi bi-list-check text-primary me-1"></i>
                  تحلیل جلسات، نقاط توقف و دفعات بازبینی
                </h6>

                <div
                  v-if="!course.episodes_breakdown || course.episodes_breakdown.length === 0"
                  class="text-muted small py-4 text-center bg-light rounded"
                >
                  هنوز جلسه‌ای توسط این دانشجو مشاهده نشده است.
                </div>

                <div v-else style="max-height: 260px; overflow-y: auto;">
                  <table class="table table-sm table-hover align-middle mb-0 small">
                    <thead class="table-light">
                      <tr>
                        <th>عنوان جلسه</th>
                        <th>مدت تماشا</th>
                        <th>بازبینی</th>
                        <th>وضعیت</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="ep in course.episodes_breakdown" :key="ep.episode_id">
                        <td class="fw-medium">{{ ep.episode_title }}</td>
                        <td>{{ ep.watched_minutes }} دقیقه</td>
                        <td>
                          <span
                            v-if="ep.rewatch_count > 0"
                            class="badge bg-warning text-dark"
                          >
                            {{ ep.rewatch_count }}× بازبینی
                          </span>
                          <span v-else class="text-muted">-</span>
                        </td>
                        <td>
                          <span
                            class="badge"
                            :class="ep.is_completed ? 'bg-success' : 'bg-secondary'"
                          >
                            {{ ep.is_completed ? 'تکمیل‌شده' : 'در حال مشاهده' }}
                          </span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </b-col>

            <!-- پنل ثبت اقدام کوچینگ / حضور وبینار و بوت‌کمپ -->
            <b-col lg="6">
              <div class="border rounded-3 p-3 h-100 bg-light">
                <h6 class="small fw-bold text-dark mb-2">
                  <i class="bi bi-person-check-fill text-success me-1"></i>
                  ثبت اقدام کوچینگ، حضور در بوت‌کمپ/وبینار یا برنامه اقدام
                </h6>

                <b-form @submit.prevent="submitCoachingAction(course.product_id)" class="mb-3">
                  <b-row class="g-2 mb-2">
                    <b-col sm="7">
                      <b-form-select
                        v-model="getActionForm(course.product_id).action_type"
                        size="sm"
                        :options="coachingActionTypes"
                      />
                    </b-col>
                    <b-col sm="5">
                      <b-form-input
                        v-model="getActionForm(course.product_id).score"
                        type="number"
                        min="0"
                        max="100"
                        size="sm"
                        placeholder="نمره ارزیابی (اختیاری 0-100)"
                      />
                    </b-col>
                  </b-row>

                  <div class="d-flex gap-2">
                    <b-form-input
                      v-model="getActionForm(course.product_id).note"
                      size="sm"
                      placeholder="یادداشت کوچ، برنامه اقدام هفته بعد یا توضیح حضور..."
                      required
                    />
                    <b-button
                      type="submit"
                      size="sm"
                      variant="success"
                      class="text-nowrap"
                      :disabled="actionSubmitting"
                    >
                      <i class="bi bi-plus-circle me-1"></i> ثبت در پرونده
                    </b-button>
                  </div>
                </b-form>

                <!-- تاریخچه اقدامات کوچ و رفتار دانشجو -->
                <h6 class="small fw-bold text-muted mb-2">تایم‌لاین یکپارچه رفتار و یادداشت‌های کوچ</h6>
                <div style="max-height: 170px; overflow-y: auto;" class="bg-white p-2 rounded border">
                  <div
                    v-if="!course.timeline || course.timeline.length === 0"
                    class="text-muted small py-3 text-center"
                  >
                    هنوز رویدادی ثبت نشده است.
                  </div>
                  <div
                    v-for="item in course.timeline"
                    :key="item.id"
                    class="border-start border-2 ps-2 pb-2 mb-2"
                    :class="isCoachEvent(item.action_type) ? 'border-success bg-success bg-opacity-10 rounded-end p-1' : 'border-primary'"
                  >
                    <div class="fw-medium small text-dark">
                      {{ item.description }}
                      <span v-if="item.meta?.score !== null && item.meta?.score !== undefined" class="badge bg-dark ms-1">
                        نمره: {{ item.meta.score }}/100
                      </span>
                    </div>
                    <div class="text-muted" style="font-size: 11px;">
                      {{ formatPersianDateTime(item.created_at) }}
                      <span v-if="item.meta?.coach_name"> • توسط {{ item.meta.coach_name }}</span>
                    </div>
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
import { ref, reactive, computed, onMounted } from "vue";
import axios from "axios";
import VueApexCharts from "vue3-apexcharts";

const apexchart = VueApexCharts;

const loading = ref(false);
const analyticsLoading = ref(false);
const students = ref([]);
const courseOptions = ref([{ value: "", text: "همه برنامه‌ها" }]);
const dailyTrend = ref([]);
const topRewatched = ref([]);

const summary = reactive({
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

const programTypeOptions = [
  { value: "", text: "همه مدل‌های آموزشی" },
  { value: "recorded", text: "دوره ضبط‌شده" },
  { value: "webinar", text: "وبینار آنلاین" },
  { value: "online", text: "دوره آنلاین زنده" },
  { value: "in_person", text: "بوت‌کمپ حضوری" },
];

const statusOptions = [
  { value: "", text: "همه وضعیت‌ها" },
  { value: "high_risk", text: "هشدار ریسک بالای ریزش (فوری)" },
  { value: "active", text: "در حال پیشروی منظم" },
  { value: "slow", text: "نیازمند پیگیری" },
  { value: "inactive", text: "متوقف / رهاکرده" },
  { value: "completed", text: "تکمیل / حضور ثبت‌شده" },
  { value: "not_started", text: "شروع نشده" },
];

const coachingActionTypes = [
  { value: "coach_note", text: "یادداشت کوچینگ و پیگیری" },
  { value: "action_plan_assigned", text: "تعیین برنامه اقدام رشد (Action Plan)" },
  { value: "attended_bootcamp", text: "ثبت حضور در بوت‌کمپ حضوری" },
  { value: "attended_online_session", text: "ثبت حضور در وبینار / کلاس آنلاین" },
  { value: "bootcamp_evaluation", text: "ثبت نمره ارزیابی عملی منتور" },
];

const fields = [
  { key: "full_name", label: "دانشجو" },
  { key: "product_title", label: "برنامه آموزشی" },
  { key: "growth_score", label: "امتیاز سلامت رشد" },
  { key: "progress_percentage", label: "پیشرفت / حضور" },
  { key: "last_activity_at", label: "آخرین فعالیت" },
  { key: "recommended_action", label: "اقدام پیشنهادی کوچ" },
  { key: "actions", label: "پرونده کوچینگ" },
];

const detailModalOpen = ref(false);
const detailLoading = ref(false);
const selectedStudent = ref(null);
const studentReport = ref(null);
const actionSubmitting = ref(false);
const actionForms = reactive({});

const getActionForm = (productId) => {
  if (!actionForms[productId]) {
    actionForms[productId] = {
      action_type: "coach_note",
      note: "",
      score: "",
    };
  }
  return actionForms[productId];
};

const fetchMacroAnalytics = async () => {
  analyticsLoading.value = true;
  try {
    const { data } = await axios.get("/learning/analytics");
    if (data?.success) {
      dailyTrend.value = data.daily_trend || [];
      topRewatched.value = data.top_rewatched || [];
    }
  } catch (e) {
    console.warn("Macro analytics fetch warning:", e);
  } finally {
    analyticsLoading.value = false;
  }
};

const fetchStudents = async () => {
  loading.value = true;
  try {
    const { data } = await axios.get("/learning/students", {
      params: {
        q: filters.q || undefined,
        program_type: filters.program_type || undefined,
        product_id: filters.product_id || undefined,
        status: filters.status || undefined,
      },
    });
    if (data?.success) {
      students.value = data.data || [];
      Object.assign(summary, data.summary || {});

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

const refreshAll = () => {
  fetchMacroAnalytics();
  fetchStudents();
};

const filterHighRiskQuick = () => {
  filters.status = "high_risk";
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

const submitCoachingAction = async (productId) => {
  if (!selectedStudent.value?.user_id) return;
  const form = getActionForm(productId);
  if (!form.note.trim()) return;

  actionSubmitting.value = true;
  try {
    const payload = {
      product_id: productId,
      action_type: form.action_type,
      note: form.note.trim(),
      score: form.score !== "" && form.score !== null ? Number(form.score) : null,
    };

    const { data } = await axios.post(
      `/learning/students/${selectedStudent.value.user_id}/coaching-action`,
      payload
    );

    if (data?.success) {
      form.note = "";
      form.score = "";
      await openStudentDetail(selectedStudent.value);
      fetchStudents();
    }
  } finally {
    actionSubmitting.value = false;
  }
};

// نمودار روند کل ۱۴ روز اخیر
const macroTrendSeries = computed(() => [
  {
    name: "دقایق مطالعه کل",
    data: dailyTrend.value.map((d) => d.study_minutes || 0),
  },
  {
    name: "جلسات تکمیل‌شده / حضور وبینار",
    data: dailyTrend.value.map((d) => (d.completions || 0) + (d.webinar_joins || 0)),
  },
]);

const macroTrendOptions = computed(() => ({
  chart: { toolbar: { show: false }, fontFamily: "inherit" },
  stroke: { curve: "smooth", width: 2.5 },
  colors: ["#0d6efd", "#198754"],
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

// نمودار ۱: پیشرفت دانشجو
const buildProgressChartSeries = (course) => {
  const seriesData = (course.chart_series || []).map((pt) => pt.percentage);
  return [
    {
      name: "پیشرفت دانشجو (%)",
      data: seriesData.length ? seriesData : [0],
    },
  ];
};

const buildProgressChartOptions = (course) => {
  const categories = (course.chart_series || []).map((pt) =>
    pt.date ? formatPersianDate(pt.date) : ""
  );
  return {
    chart: { toolbar: { show: false }, fontFamily: "inherit" },
    stroke: { curve: "smooth", width: 3 },
    colors: ["#0d6efd"],
    fill: {
      type: "gradient",
      gradient: { shadeIntensity: 1, opacityFrom: 0.4, opacityTo: 0.05 },
    },
    xaxis: {
      categories: categories.length ? categories : ["شروع"],
      labels: { style: { fontSize: "10px" } },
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
            style: { background: "#198754", color: "#fff", fontSize: "10px" },
          },
        },
      ],
    },
    dataLabels: { enabled: false },
  };
};

// نمودار ۲: ضربان مطالعه ۱۴ روز اخیر دانشجو
const buildPulseChartSeries = (course) => [
  {
    name: "دقیقه مطالعه",
    data: (course.daily_pulse || []).map((d) => d.minutes || 0),
  },
];

const buildPulseChartOptions = (course) => ({
  chart: { toolbar: { show: false }, fontFamily: "inherit" },
  colors: ["#198754"],
  plotOptions: { bar: { borderRadius: 4, columnWidth: "55%" } },
  xaxis: {
    categories: (course.daily_pulse || []).map((d) => formatPersianDate(d.date)),
    labels: { show: false },
  },
  dataLabels: { enabled: false },
});

// نمودار ۳: توزیع ساعات طلایی مطالعه
const buildTimeBucketSeries = (course) => {
  const b = course.time_buckets || {};
  const arr = [
    Number(b.morning || 0),
    Number(b.afternoon || 0),
    Number(b.evening || 0),
    Number(b.night || 0),
  ];
  return arr.some((v) => v > 0) ? arr : [1, 0, 0, 0];
};

const buildTimeBucketOptions = () => ({
  chart: { fontFamily: "inherit" },
  labels: ["صبح (۶-۱۲)", "عصر (۱۲-۱۸)", "شب (۱۸-۲۴)", "نیمه‌شب (۰-۶)"],
  colors: ["#ffc107", "#0dcaf0", "#0d6efd", "#6f42c1"],
  legend: { position: "bottom", fontSize: "10px" },
  dataLabels: { enabled: false },
});

const isCoachEvent = (type) =>
  ["coach_note", "action_plan_assigned", "attended_bootcamp", "attended_online_session", "bootcamp_evaluation"].includes(type);

const programBadgeClass = (type) => {
  switch (type) {
    case "webinar":
      return "bg-info text-dark";
    case "online":
      return "bg-primary";
    case "in_person":
      return "bg-dark text-warning";
    default:
      return "bg-secondary";
  }
};

const growthTextClass = (score) => {
  if (score >= 75) return "text-success";
  if (score >= 45) return "text-primary";
  if (score >= 25) return "text-warning";
  return "text-danger";
};

const growthBarClass = (score) => {
  if (score >= 75) return "bg-success";
  if (score >= 45) return "bg-primary";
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

const shortRiskLabel = (level) => {
  switch (level) {
    case "low":
      return "رشد عالی";
    case "medium":
      return "نرمال";
    case "high":
      return "افت سرعت";
    default:
      return "ریسک ریزش";
  }
};

const progressBarClass = (pct) => {
  if (pct >= 100) return "bg-primary";
  if (pct >= 50) return "bg-success";
  if (pct >= 20) return "bg-warning";
  return "bg-danger";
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

onMounted(() => {
  refreshAll();
});
</script>