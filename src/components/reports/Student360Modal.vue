<template>
  <Teleport to="body">
    <div
      v-if="modelValue"
      class="s360-backdrop"
      dir="rtl"
      @click.self="closeModal"
    >
      <div
        class="s360-dialog"
        role="dialog"
        aria-modal="true"
        @click.stop
      >
        <!-- هدر مودال -->
        <div class="s360-header bg-white border-bottom px-4 py-3 d-flex align-items-center justify-content-between gap-3">
          <div class="d-flex align-items-center gap-3 min-w-0">
            <div class="student-avatar-lg">
              <img
                v-if="avatarSrc && !imgBroken"
                :src="avatarSrc"
                :alt="student?.full_name || 'دانشجو'"
                class="w-100 h-100 object-fit-cover"
                @error="imgBroken = true"
              />
              <span v-else>{{ getInitials(student?.full_name || report?.student?.full_name) }}</span>
            </div>
            <div class="min-w-0">
              <div class="d-flex flex-wrap align-items-center gap-2">
                <h5 class="mb-0 fw-bold text-dark text-truncate">
                  {{ student?.full_name || report?.student?.full_name || "پرونده ۳۶۰ درجه دانشجو" }}
                </h5>
                <span
                  v-if="student?.risk_label"
                  class="badge rounded-pill px-3 py-1"
                  :class="riskBadgeClass(student.risk_level)"
                >
                  {{ student.risk_label }}
                </span>
              </div>
              <div class="text-muted small mt-1 d-flex flex-wrap align-items-center gap-2">
                <span class="s360-ltr" dir="ltr"><i class="bi bi-phone me-1"></i>{{ student?.mobile || report?.student?.mobile || "-" }}</span>
                <span>•</span>
                <span>
                  امتیاز سلامت رشد:
                  <strong class="s360-num" :class="growthTextClass(report?.student?.avg_growth_score ?? student?.growth_score ?? 0)">
                    {{ report?.student?.avg_growth_score ?? student?.growth_score ?? 0 }} از ۱۰۰
                  </strong>
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            class="s360-close-btn"
            aria-label="بستن"
            @click="closeModal"
          >
            <i class="bi bi-x-lg"></i>
          </button>
        </div>

        <!-- بدنه مودال -->
        <div class="s360-body p-3 p-md-4 bg-light">
          <div v-if="loading" class="text-center py-5 my-3">
            <div class="spinner-border text-primary" style="width: 2.3rem; height: 2.3rem;"></div>
            <p class="text-muted mt-3 mb-0 small">در حال بارگذاری پرونده ۳۶۰ درجه و تحلیل رفتار دانشجو...</p>
          </div>

          <div v-else-if="report">
            <!-- نوار خلاصه شاخص‌ها -->
            <div class="row g-3 mb-4">
              <div class="col-6 col-md-3">
                <div class="bg-white rounded-4 p-3 border shadow-xs h-100">
                  <div class="text-muted small mb-1">دوره‌ها و برنامه‌ها</div>
                  <div class="h4 fw-bold mb-0 text-dark s360-num">
                    {{ (report.courses || []).length }} <small class="fs-6 fw-normal text-muted">برنامه</small>
                  </div>
                </div>
              </div>
              <div class="col-6 col-md-3">
                <div class="bg-white rounded-4 p-3 border shadow-xs h-100">
                  <div class="text-muted small mb-1">نیوپاد و نیوتاک</div>
                  <div class="h4 fw-bold mb-0 text-indigo s360-num">
                    {{ mediaAuditList.length }}
                    <small class="fs-6 fw-normal text-muted">محتوا</small>
                  </div>
                  <div v-if="downloadOnlyWarningCount > 0" class="text-danger mt-1 s360-num" style="font-size: 11px;">
                    <i class="bi bi-exclamation-triangle-fill me-1"></i>{{ downloadOnlyWarningCount }} مورد فقط دانلود شده
                  </div>
                </div>
              </div>
              <div class="col-6 col-md-3">
                <div class="bg-white rounded-4 p-3 border shadow-xs h-100">
                  <div class="text-muted small mb-1">تکالیف تجویز دکتر</div>
                  <div class="h4 fw-bold mb-0 text-success s360-num">
                    {{ completedTasksCount }} <small class="fs-6 fw-normal text-muted">از {{ actionableTasksList.length }}</small>
                  </div>
                  <div class="text-muted mt-1 s360-num" style="font-size: 11px;">
                    مشاوره‌ها: {{ (report.consultations || []).length || report.student?.consultations_count || 0 }} جلسه
                  </div>
                </div>
              </div>
              <div class="col-6 col-md-3">
                <div class="bg-white rounded-4 p-3 border shadow-xs h-100">
                  <div class="text-muted small mb-1">میانگین سلامت رشد</div>
                  <div class="h4 fw-bold mb-0 s360-num" :class="growthTextClass(report.student?.avg_growth_score || student?.growth_score || 0)">
                    {{ report.student?.avg_growth_score ?? student?.growth_score ?? 0 }}
                    <small class="fs-6 fw-normal text-muted">/ 100</small>
                  </div>
                </div>
              </div>
            </div>

            <!-- پیشنهاد اقدام کوچینگ -->
            <div
              v-if="student?.recommended_action"
              class="alert border-0 rounded-4 d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4 px-4 py-3"
              style="background: linear-gradient(135deg, rgba(28, 19, 149, 0.06), rgba(243, 142, 28, 0.08));"
            >
              <div class="d-flex align-items-center gap-3 min-w-0">
                <div class="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0" style="width: 38px; height: 38px; background: #1c1395; color: #fff;">
                  <i class="bi bi-stars"></i>
                </div>
                <div class="min-w-0">
                  <div class="small fw-bold text-indigo">پیشنهاد اقدام بعدی کوچینگ</div>
                  <div class="text-dark small mt-0.5">{{ student.recommended_action }}</div>
                </div>
              </div>
              <button
                type="button"
                class="btn btn-sm rounded-pill px-3 text-white flex-shrink-0 s360-pressable"
                style="background-color: #1c1395;"
                @click="activeTab = 'coaching'"
              >
                تجویز تکلیف / اقدام کوچ
              </button>
            </div>

            <!-- تب‌ها -->
            <div class="bg-white rounded-4 p-2 border mb-4 d-flex flex-wrap gap-2">
              <button
                v-for="tab in tabs"
                :key="tab.id"
                type="button"
                class="tab-pill-btn s360-pressable"
                :class="{ active: activeTab === tab.id }"
                @click="activeTab = tab.id"
              >
                <i :class="tab.icon" class="me-1"></i>
                <span>{{ tab.label }}</span>
                <span v-if="tab.badge !== null" class="tab-count-badge ms-1 s360-num">{{ tab.badge }}</span>
              </button>
            </div>

            <!-- تب ۱: دوره‌ها و بوت‌کمپ‌ها -->
            <div v-if="activeTab === 'courses'">
              <div v-if="!report.courses || report.courses.length === 0" class="bg-white rounded-4 p-5 text-center border text-muted">
                هنوز دوره یا برنامه آموزشی‌ای برای این دانشجو ثبت نشده است.
              </div>

              <div
                v-for="course in report.courses"
                :key="course.product_id || course.product_title"
                class="bg-white rounded-4 p-4 border mb-3 shadow-xs"
              >
                <div class="d-flex flex-wrap justify-content-between align-items-start gap-3 pb-3 mb-3 border-bottom">
                  <div class="min-w-0">
                    <div class="d-flex flex-wrap align-items-center gap-2 mb-2">
                      <h6 class="mb-0 fw-bold text-dark">{{ course.product_title }}</h6>
                      <span class="badge rounded-pill" :class="programBadgeClass(course.program_type)">
                        {{ course.program_type_label || typeLabelFallback(course.program_type) }}
                      </span>
                      <span v-if="course.risk_label" class="badge rounded-pill" :class="riskBadgeClass(course.risk_level)">
                        {{ course.risk_label }}
                      </span>
                    </div>

                    <div class="d-flex flex-wrap gap-3 small text-muted">
                      <template v-if="isRecordedCourse(course.program_type)">
                        <span>
                          پیشرفت مشاهده دوره:
                          <strong class="text-dark s360-num">{{ course.progress_percentage ?? 0 }}%</strong>
                        </span>
                        <span>•</span>
                        <span>
                          مدت تماشا/شنیدن:
                          <strong class="text-dark s360-num">{{ course.watched_minutes ?? 0 }} دقیقه</strong>
                        </span>
                        <span>•</span>
                        <span>
                          جلسات تکمیل‌شده:
                          <strong class="text-dark s360-num">{{ course.completed_episodes ?? 0 }}</strong>
                        </span>
                      </template>
                      <template v-else>
                        <span>
                          نوع برنامه:
                          <strong class="text-dark">{{ course.program_type_label || typeLabelFallback(course.program_type) }}</strong>
                        </span>
                        <span>•</span>
                        <span class="text-success fw-semibold">ثبت‌نام فعال</span>
                      </template>
                    </div>
                  </div>

                  <div class="text-end bg-light rounded-3 px-3 py-2 border flex-shrink-0">
                    <div class="small text-muted">امتیاز این برنامه</div>
                    <div class="h5 fw-bold mb-0 s360-num" :class="growthTextClass(course.growth_score || 0)">
                      {{ course.growth_score ?? 0 }} / 100
                    </div>
                  </div>
                </div>

                <div v-if="isRecordedCourse(course.program_type)" class="row g-3 mb-3">
                  <div class="col-lg-7">
                    <div class="border rounded-3 p-3 h-100">
                      <div class="small fw-bold text-muted mb-2">
                        <i class="bi bi-graph-up-arrow text-primary me-1"></i>
                        روند پیشرفت در مقایسه با میانگین دوره
                      </div>
                      <apexchart
                        type="area"
                        height="195"
                        :options="buildProgressChartOptions(course)"
                        :series="buildProgressChartSeries(course)"
                      />
                    </div>
                  </div>
                  <div class="col-lg-5">
                    <div class="border rounded-3 p-3 h-100">
                      <div class="small fw-bold text-muted mb-2">
                        <i class="bi bi-activity text-success me-1"></i>
                        ضربان مطالعه ۱۴ روز اخیر (دقیقه)
                      </div>
                      <apexchart
                        type="bar"
                        height="195"
                        :options="buildPulseChartOptions(course)"
                        :series="buildPulseChartSeries(course)"
                      />
                    </div>
                  </div>
                </div>

                <div v-if="isRecordedCourse(course.program_type)">
                  <div class="small fw-bold text-dark mb-2">وضعیت جلسات و ویس‌ها / ویدئوهای دیده‌شده</div>
                  <div v-if="!course.episodes_breakdown || course.episodes_breakdown.length === 0" class="text-muted small bg-light rounded-3 p-3 text-center">
                    هنوز جلسه‌ای از این دوره ضبط‌شده مشاهده یا شنیده نشده است.
                  </div>
                  <div v-else class="table-responsive" style="max-height: 210px;">
                    <table class="table table-sm table-hover align-middle mb-0 small">
                      <thead class="table-light">
                        <tr>
                          <th>عنوان جلسه / فایل</th>
                          <th>مدت مشاهده/شنیدن</th>
                          <th>بازبینی</th>
                          <th>وضعیت</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr v-for="ep in course.episodes_breakdown" :key="ep.episode_id">
                          <td class="fw-medium">{{ ep.episode_title }}</td>
                          <td class="s360-num">{{ ep.watched_minutes }} دقیقه</td>
                          <td>
                            <span v-if="ep.rewatch_count > 0" class="badge bg-warning text-dark s360-num">
                              {{ ep.rewatch_count }}× بازبینی
                            </span>
                            <span v-else class="text-muted">-</span>
                          </td>
                          <td>
                            <span class="badge" :class="ep.is_completed ? 'bg-success' : 'bg-secondary'">
                              {{ ep.is_completed ? "تکمیل‌شده" : "در حال مشاهده" }}
                            </span>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>

            <!-- تب ۲: تایم‌لاین یکپارچه فعالیت‌ها (روز و ساعت دقیق) -->
            <div v-if="activeTab === 'timeline'" class="bg-white rounded-4 p-4 border shadow-xs">
              <div class="d-flex justify-content-between align-items-center mb-3">
                <h6 class="fw-bold mb-0 text-dark">تایم‌لاین دقیق فعالیت‌ها (روز و ساعت)</h6>
                <span class="badge bg-light text-muted border s360-num">{{ (report.unified_timeline || []).length }} رویداد</span>
              </div>

              <div v-if="!report.unified_timeline || report.unified_timeline.length === 0" class="text-center text-muted py-5">
                هنوز فعالیت زمانی ثبت‌شده‌ای برای این دانشجو وجود ندارد.
              </div>

              <div v-else class="timeline-wrapper">
                <div
                  v-for="ev in report.unified_timeline"
                  :key="ev.id"
                  class="timeline-row"
                >
                  <div class="timeline-dot" :class="timelineDotClass(ev.action_type || '')">
                    <i :class="timelineIconClass(ev.action_type || '')"></i>
                  </div>
                  <div class="flex-grow-1 bg-light rounded-3 p-3 border min-w-0">
                    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-1">
                      <span class="fw-bold small text-dark">{{ ev.description }}</span>
                      <span class="badge bg-white text-dark border s360-num" style="font-size: 11px;">
                        <i class="bi bi-clock me-1"></i>{{ formatPersianDateTime(ev.created_at) }}
                      </span>
                    </div>
                    <div class="d-flex flex-wrap align-items-center gap-2 small text-muted">
                      <span v-if="ev.product_title" class="badge bg-white text-dark border">
                        {{ ev.product_title }}
                      </span>
                      <span v-if="ev.meta?.progress_percentage !== undefined && ev.meta?.progress_percentage > 0" class="badge bg-primary bg-opacity-10 text-primary s360-num">
                        پیشرفت: {{ ev.meta.progress_percentage }}%
                      </span>
                      <span v-if="ev.meta?.score !== null && ev.meta?.score !== undefined" class="badge bg-dark s360-num">
                        نمره: {{ ev.meta.score }} / 100
                      </span>
                      <span v-if="ev.meta?.coach_name" class="text-success">
                        ثبت توسط {{ ev.meta.coach_name }}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- تب ۳: راستی‌آزمایی نیوپاد، نیوتاک و مشاوره‌ها -->
            <div v-if="activeTab === 'media'">
              <div class="bg-white rounded-4 p-4 border shadow-xs mb-4">
                <div class="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">
                  <div>
                    <h6 class="fw-bold mb-1 text-dark d-flex align-items-center gap-2">
                      <i class="bi bi-shield-check text-indigo"></i>
                      <span>راستی‌آزمایی مصرف نیوپاد و نیوتاک (دانلود در برابر گوش دادن / تماشای واقعی)</span>
                    </h6>
                    <p class="text-muted small mb-0">
                      مقایسه دقیق میزان دانلود با درصد پخش واقعی، مدت زمان صرف‌شده و دفعات تکرار مجدد توسط دانشجو
                    </p>
                  </div>

                  <!-- فیلتر سریع نوع رسانه -->
                  <div class="d-flex flex-wrap gap-1 bg-light p-1 rounded-pill border">
                    <button
                      v-for="f in mediaFilters"
                      :key="f.id"
                      type="button"
                      class="btn btn-sm rounded-pill px-3 py-1 border-0 s360-num"
                      :class="mediaFilter === f.id ? 'bg-indigo text-white fw-bold' : 'text-muted'"
                      style="font-size: 12px;"
                      @click="mediaFilter = f.id"
                    >
                      {{ f.label }} ({{ f.count }})
                    </button>
                  </div>
                </div>

                <div v-if="filteredMediaAudit.length === 0" class="text-center text-muted py-5 bg-light rounded-4 small">
                  هنوز تعاملی در این دسته‌بندی برای نیوپاد یا نیوتاک ثبت نشده است.
                </div>

                <div v-else class="row g-3">
                  <div
                    v-for="item in filteredMediaAudit"
                    :key="item.key"
                    class="col-md-6"
                  >
                    <div
                      class="rounded-4 p-3 border h-100 d-flex flex-column justify-content-between transition-all"
                      :class="mediaCardBorderClass(item.verdict_code)"
                    >
                      <div>
                        <div class="d-flex align-items-start gap-2 mb-2">
                          <span
                            class="rounded-3 d-inline-flex align-items-center justify-content-center flex-shrink-0 mt-0.5"
                            style="width: 36px; height: 36px;"
                            :class="item.media_type === 'newtalk' ? 'bg-warning bg-opacity-25 text-dark' : 'bg-indigo-soft text-indigo'"
                          >
                            <i :class="item.media_type === 'newtalk' ? 'bi bi-camera-video-fill' : 'bi bi-headphones'"></i>
                          </span>
                          <div class="flex-grow-1 min-w-0">
                            <div class="d-flex flex-wrap align-items-center justify-content-between gap-1 mb-1">
                              <span
                                class="badge rounded-pill"
                                :class="item.media_type === 'newtalk' ? 'bg-warning text-dark' : 'bg-indigo-soft text-indigo'"
                                style="font-size: 10px;"
                              >
                                {{ item.media_type_label }}
                              </span>
                              <span
                                class="badge rounded-pill px-2 py-1 text-wrap text-end lh-sm"
                                :class="verdictBadgeClass(item.verdict_code)"
                                style="font-size: 10.5px; max-width: 100%;"
                              >
                                {{ item.verdict_label }}
                              </span>
                            </div>
                            <div class="fw-bold small text-dark text-break" :title="item.title">
                              {{ item.title }}
                            </div>
                          </div>
                        </div>

                        <!-- نوار پیشرفت واقعی پخش -->
                        <div class="my-3">
                          <div class="d-flex justify-content-between align-items-center mb-1" style="font-size: 11px;">
                            <span class="text-muted">میزان واقعی گوش دادن / تماشا:</span>
                            <strong class="s360-num" :class="item.max_progress >= 85 ? 'text-success' : 'text-dark'">
                              {{ item.max_progress }}%
                              <span v-if="item.watched_minutes > 0" class="text-muted fw-normal">
                                ({{ item.watched_minutes }} دقیقه<template v-if="item.duration_minutes > 0"> از {{ item.duration_minutes }} دقیقه</template>)
                              </span>
                            </strong>
                          </div>
                          <div class="progress rounded-pill bg-white border" style="height: 8px;">
                            <div
                              class="progress-bar rounded-pill"
                              role="progressbar"
                              :class="progressBarClass(item.verdict_code)"
                              :style="{ width: `${Math.max(item.max_progress, item.play_count > 0 ? 5 : 0)}%` }"
                            ></div>
                          </div>
                        </div>
                      </div>

                      <!-- فوتر شاخص‌های دانلود و تکرار -->
                      <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 pt-2 border-top small">
                        <div class="d-flex flex-wrap align-items-center gap-2">
                          <span
                            class="badge border s360-num"
                            :class="item.download_count > 0 ? 'bg-info bg-opacity-10 text-dark border-info' : 'bg-white text-muted'"
                          >
                            <i class="bi bi-cloud-arrow-down me-1"></i>
                            {{ item.download_count > 0 ? `دانلود شده (${item.download_count} بار)` : 'دانلود نشده' }}
                          </span>

                          <span
                            v-if="item.replay_count > 0"
                            class="badge bg-warning text-dark s360-num"
                          >
                            <i class="bi bi-arrow-repeat me-1"></i>{{ item.replay_count }}× بازبینی/تکرار
                          </span>
                        </div>

                        <span class="text-muted s360-num" style="font-size: 11px;">
                          {{ formatPersianDateTime(item.last_activity_at) }}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- تاریخچه مشاوره‌ها -->
              <div class="bg-white rounded-4 p-4 border shadow-xs">
                <h6 class="fw-bold mb-3 text-dark d-flex align-items-center gap-2">
                  <i class="bi bi-calendar2-check text-amber"></i>
                  <span>تاریخچه جلسات مشاوره و کوچینگ</span>
                </h6>
                <div v-if="!report.consultations || report.consultations.length === 0" class="text-center text-muted py-4 bg-light rounded-3 small">
                  هنوز رزرو مشاوره‌ای برای این کاربر ثبت نشده است.
                </div>
                <div v-else class="row g-2">
                  <div
                    v-for="cons in report.consultations"
                    :key="cons.id"
                    class="col-md-6"
                  >
                    <div class="p-3 rounded-3 border bg-light d-flex justify-content-between align-items-start gap-2 h-100">
                      <div class="min-w-0">
                        <div class="fw-semibold small text-dark">{{ cons.topic }}</div>
                        <div class="text-muted s360-num mt-1" style="font-size: 11px;">
                          زمان: {{ formatPersianDateTime(cons.booked_date) }}
                        </div>
                      </div>
                      <span class="badge bg-warning text-dark flex-shrink-0">{{ cons.status }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- تب ۴: تجویز تکلیف دکتر و ثبت اقدام کوچینگ -->
            <div v-if="activeTab === 'coaching'">
              <!-- لیست تکالیف تجویزشده توسط دکتر با بررسی خودکار -->
              <div class="bg-white rounded-4 p-4 border shadow-xs mb-4">
                <div class="d-flex justify-content-between align-items-center mb-3">
                  <h6 class="fw-bold mb-0 text-dark d-flex align-items-center gap-2">
                    <i class="bi bi-clipboard2-check text-success"></i>
                    <span>تکالیف و تجویزهای دکتر (پایش خودکار انجام شدن)</span>
                  </h6>
                  <span class="badge bg-light text-dark border s360-num">
                    {{ completedTasksCount }} از {{ actionableTasksList.length }} انجام‌شده
                  </span>
                </div>

                <div v-if="prescribedTasksList.length === 0" class="text-center text-muted py-4 bg-light rounded-3 small">
                  هنوز تکلیف یا تجویز مستقیمی برای این دانشجو ثبت نشده است. از فرم پایین می‌توانید نیوپاد، نیوتاک یا دوره مورد نظر را تجویز کنید.
                </div>

                <div v-else class="d-flex flex-column gap-2">
                  <div
                    v-for="task in prescribedTasksList"
                    :key="task.id"
                    class="p-3 rounded-3 border d-flex flex-wrap justify-content-between align-items-center gap-2"
                    :class="task.is_completed ? 'bg-success bg-opacity-10 border-success' : 'bg-light'"
                  >
                    <div class="d-flex align-items-start gap-2 min-w-0">
                      <i
                        class="fs-5 mt-0.5"
                        :class="task.is_completed ? 'bi bi-check-circle-fill text-success' : 'bi bi-hourglass-split text-warning'"
                      ></i>
                      <div class="min-w-0">
                        <div class="d-flex flex-wrap align-items-center gap-2 mb-1">
  <span class="badge bg-dark text-white" style="font-size: 10px;">
    {{ task.action_label || 'تجویز دکتر' }}
  </span>
  <span v-if="task.meta?.target_title" class="badge bg-white text-dark border" style="font-size: 10px;">
    {{ task.meta.target_title }}
  </span>
  <span v-if="task.meta?.score !== null && task.meta?.score !== undefined" class="badge bg-warning text-dark" style="font-size: 10px;">
    نمره: {{ task.meta.score }} / 100
  </span>
</div>
<div class="fw-bold small text-dark">{{ task.description }}</div>
<div
  v-if="task.student_note || task.meta?.student_note"
  class="mt-2 p-2 rounded-2 bg-white border border-success text-success small"
>
  <i class="bi bi-reply-fill me-1"></i>
  <strong>پاسخ / ریاکشن دانشجو:</strong>
  «{{ task.student_note || task.meta?.student_note }}»
</div>
                        <div class="d-flex flex-wrap align-items-center gap-2 mt-1" style="font-size: 11px;">
                          <span class="text-muted s360-num">{{ formatPersianDateTime(task.created_at) }}</span>
                          <span v-if="task.progress_evidence" class="badge bg-white text-dark border s360-num">
                            گزارش سیستم: {{ task.progress_evidence }}
                          </span>
                        </div>
                      </div>
                    </div>

                    <span
                      class="badge rounded-pill px-3 py-1"
                      :class="task.is_completed ? 'bg-success' : 'bg-warning text-dark'"
                    >
                      {{ task.is_completed ? 'انجام‌شده (تأیید سیستمی)' : 'در انتظار انجام دانشجو' }}
                    </span>
                  </div>
                </div>
              </div>

              <!-- فرم ثبت اقدام جدید یا تجویز تکلیف -->
              <div class="bg-white rounded-4 p-4 border shadow-xs">
                <h6 class="fw-bold mb-3 text-dark">ثبت تجویز جدید، یادداشت کوچینگ یا حضور در جلسه</h6>

                <form @submit.prevent="submitCoaching" class="row g-3">
                  <div class="col-md-4">
                    <label class="form-label small fw-bold">نوع اقدام / تجویز</label>
                    <select v-model="coachForm.action_type" class="form-select form-select-sm" required>
                      <option value="prescribed_task">تجویز تکلیف (نیوپاد / نیوتاک / دوره با پایش خودکار)</option>
                      <option value="coach_note">یادداشت کوچینگ و پیگیری تلفنی</option>
                      <option value="action_plan_assigned">تعیین برنامه اقدام رشد (Action Plan)</option>
                      <option value="attended_bootcamp">ثبت حضور در بوت‌کمپ حضوری</option>
                      <option value="attended_online_session">ثبت حضور در وبینار / جلسه آنلاین</option>
                      <option value="missed_event">ثبت عدم حضور / غیبت در رویداد (سمینار یا وبینار)</option>
                      <option value="bootcamp_evaluation">ثبت نمره ارزیابی عملی منتور</option>
                    </select>
                  </div>

                  <template v-if="coachForm.action_type === 'prescribed_task'">
                    <div class="col-md-3">
                      <label class="form-label small fw-bold">نوع محتوای تجویزی</label>
                      <select v-model="coachForm.target_type" class="form-select form-select-sm">
                        <option value="newpad">پادکست نیوپاد</option>
                        <option value="newtalk">گفتمان نیوتاک</option>
                        <option value="course">دوره آموزشی</option>
                        <option value="webinar">وبینار / رویداد</option>
                      </select>
                    </div>
                    <div class="col-md-5">
                      <label class="form-label small fw-bold">نام دقیق نیوپاد / نیوتاک / دوره (برای تطبیق خودکار)</label>
                      <input
                        v-model="coachForm.target_title"
                        type="text"
                        class="form-control form-control-sm"
                        placeholder="مثلاً: بوفالو یا کرکس"
                        required
                      />
                    </div>
                  </template>

                  <template v-else>
                    <div class="col-md-5">
                      <label class="form-label small fw-bold">انتخاب برنامه آموزشی</label>
                      <select v-model="coachForm.product_id" class="form-select form-select-sm" required>
                        <option v-for="c in report.courses" :key="c.product_id" :value="c.product_id">
                          {{ c.product_title }} ({{ c.program_type_label || typeLabelFallback(c.program_type) }})
                        </option>
                      </select>
                    </div>

                    <div class="col-md-3">
                      <label class="form-label small fw-bold">نمره ارزیابی (اختیاری ۰ تا ۱۰۰)</label>
                      <input
                        v-model="coachForm.score"
                        type="number"
                        min="0"
                        max="100"
                        class="form-control form-control-sm"
                        placeholder="مثلاً 85"
                      />
                    </div>
                  </template>

                  <div class="col-12">
                    <label class="form-label small fw-bold">دستورالعمل دکتر / شرح یادداشت</label>
                    <textarea
                      v-model="coachForm.note"
                      rows="3"
                      class="form-control form-control-sm"
                      placeholder="مثلاً: حتماً پادکست نیوپاد بوفالو را تا انتها گوش بده و نکات کلیدی را یادداشت کن..."
                      required
                    ></textarea>
                  </div>

                  <div class="col-12 d-flex justify-content-end">
                    <button
                      type="submit"
                      class="btn btn-sm rounded-pill px-4 text-white s360-pressable"
                      style="background-color: #1c1395;"
                      :disabled="submitting"
                    >
                      <span v-if="submitting" class="spinner-border spinner-border-sm me-1"></span>
                      <i v-else class="bi bi-check2-circle me-1"></i>
                      ثبت در پرونده دانشجو
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted, onBeforeUnmount } from "vue";
import axios from "axios";
import VueApexCharts from "vue3-apexcharts";
import { toast } from "vue3-toastify";

const apexchart = VueApexCharts;

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  student: { type: Object, default: null },
  report: { type: Object, default: null },
  loading: { type: Boolean, default: false },
});

const emit = defineEmits(["update:modelValue", "refresh-student"]);

const activeTab = ref("courses");
const mediaFilter = ref("all");
const submitting = ref(false);
const imgBroken = ref(false);

const coachForm = reactive({
  product_id: "",
  action_type: "prescribed_task",
  target_type: "newpad",
  target_title: "",
  score: "",
  note: "",
});

const closeModal = () => {
  emit("update:modelValue", false);
};

const onKeyDown = (e) => {
  if (e.key === "Escape" && props.modelValue) {
    closeModal();
  }
};

onMounted(() => {
  window.addEventListener("keydown", onKeyDown);
});

onBeforeUnmount(() => {
  window.removeEventListener("keydown", onKeyDown);
});

const avatarSrc = computed(() => {
  const st = props.student || {};
  const repSt = props.report?.student || {};
  const raw =
    repSt.avatar_url ||
    st.avatar_url ||
    repSt.avatar ||
    st.avatar ||
    st.profile_image ||
    st.profile_photo ||
    st.image ||
    st.user?.avatar ||
    st.user?.profile_image ||
    "";
  if (!raw || typeof raw !== "string") return "";
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) return trimmed;
  const base = (window.baseImageAddress || "https://api.ehsanamirian.com/storage_public/").replace(/\/+$/, "");
  return `${base}/${trimmed.replace(/^\/+/, "")}`;
});

watch(
  () => [props.student, props.report],
  () => {
    imgBroken.value = false;
  }
);

watch(
  () => props.report,
  (val) => {
    if (val?.courses?.length && !coachForm.product_id) {
      coachForm.product_id = val.courses[0].product_id;
    }
  },
  { immediate: true }
);

watch(
  () => props.modelValue,
  (open) => {
    if (open) {
      activeTab.value = "courses";
      mediaFilter.value = "all";
    }
  }
);

const mediaAuditList = computed(() => {
  if (Array.isArray(props.report?.media_audit) && props.report.media_audit.length > 0) {
    return props.report.media_audit;
  }
  return (props.report?.podcast_activities || []).map((p) => ({
    key: `legacy-${p.id}`,
    media_type: "newpad",
    media_type_label: "نیوپاد",
    title: p.description,
    play_count: p.action_type?.includes("played") ? 1 : 0,
    replay_count: 0,
    download_count: p.action_type?.includes("downloaded") ? 1 : 0,
    max_progress: 0,
    watched_minutes: 0,
    duration_minutes: 0,
    verdict_code: p.action_type?.includes("downloaded") ? "downloaded_only" : "in_progress",
    verdict_label: p.action_type?.includes("downloaded") ? "دانلود شده" : "پخش شده",
    last_activity_at: p.created_at,
  }));
});

const downloadOnlyWarningCount = computed(
  () => mediaAuditList.value.filter((i) => i.verdict_code === "downloaded_only").length
);

const mediaFilters = computed(() => [
  { id: "all", label: "همه", count: mediaAuditList.value.length },
  {
    id: "newpad",
    label: "نیوپاد",
    count: mediaAuditList.value.filter((i) => i.media_type === "newpad").length,
  },
  {
    id: "newtalk",
    label: "نیوتاک",
    count: mediaAuditList.value.filter((i) => i.media_type === "newtalk").length,
  },
  {
    id: "downloaded_only",
    label: "فقط دانلود (هشدار)",
    count: downloadOnlyWarningCount.value,
  },
]);

const filteredMediaAudit = computed(() => {
  if (mediaFilter.value === "all") return mediaAuditList.value;
  if (mediaFilter.value === "downloaded_only") {
    return mediaAuditList.value.filter((i) => i.verdict_code === "downloaded_only");
  }
  return mediaAuditList.value.filter((i) => i.media_type === mediaFilter.value);
});

const prescribedTasksList = computed(() => props.report?.prescribed_tasks || []);
const actionableTasksList = computed(() =>
  prescribedTasksList.value.filter((t) => t.is_actionable !== false)
);
const completedTasksCount = computed(
  () => actionableTasksList.value.filter((t) => t.is_completed).length
);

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

const tabs = computed(() => [
  {
    id: "courses",
    label: "دوره‌ها و برنامه‌ها",
    icon: "bi bi-collection-play",
    badge: props.report?.courses?.length ?? 0,
  },
  {
    id: "media",
    label: "پایش نیوپاد و نیوتاک",
    icon: "bi bi-headphones",
    badge: mediaAuditList.value.length,
  },
  {
    id: "timeline",
    label: "تایم‌لاین و ساعت فعالیت",
    icon: "bi bi-clock-history",
    badge: props.report?.unified_timeline?.length ?? 0,
  },
  {
    id: "coaching",
    label: "تجویز دکتر و کوچینگ",
    icon: "bi bi-clipboard2-check",
    badge: prescribedTasksList.value.length,
  },
]);

const submitCoaching = async () => {
  const uid = props.student?.user_id || props.report?.student?.id;
  if (!uid || !coachForm.note.trim()) return;
  if (coachForm.action_type !== "prescribed_task" && !coachForm.product_id) return;

  submitting.value = true;
  try {
    const payload = {
      product_id: coachForm.product_id ? Number(coachForm.product_id) : null,
      action_type: coachForm.action_type,
      note: coachForm.note.trim(),
      score: coachForm.score !== "" ? Number(coachForm.score) : null,
      target_type: coachForm.action_type === "prescribed_task" ? coachForm.target_type : null,
      target_title: coachForm.action_type === "prescribed_task" ? coachForm.target_title.trim() : null,
    };
    const { data } = await axios.post(`/learning/students/${uid}/coaching-action`, payload);
    if (data?.success) {
      toast.success(
        coachForm.action_type === "prescribed_task"
          ? "تکلیف دکتر با پایش خودکار ثبت شد."
          : "اقدام کوچینگ در پرونده دانشجو ثبت شد."
      );
      coachForm.note = "";
      coachForm.target_title = "";
      coachForm.score = "";
      emit("refresh-student", props.student);
    }
  } catch {
    toast.error("خطا در ثبت اطلاعات در پرونده دانشجو.");
  } finally {
    submitting.value = false;
  }
};

const getInitials = (name) => {
  const parts = String(name || "د").trim().split(" ");
  return parts[0]?.[0] || "د";
};

const mediaCardBorderClass = (code) => {
  switch (code) {
    case "completed":
      return "bg-success bg-opacity-10 border-success";
    case "downloaded_only":
      return "bg-danger bg-opacity-10 border-danger";
    case "in_progress":
      return "bg-light border-primary";
    default:
      return "bg-light";
  }
};

const verdictBadgeClass = (code) => {
  switch (code) {
    case "completed":
      return "bg-success text-white";
    case "downloaded_only":
      return "bg-danger text-white";
    case "in_progress":
      return "bg-primary text-white";
    default:
      return "bg-secondary text-white";
  }
};

const progressBarClass = (code) => {
  switch (code) {
    case "completed":
      return "bg-success";
    case "downloaded_only":
      return "bg-danger";
    default:
      return "bg-indigo";
  }
};

const buildProgressChartSeries = (course) => [
  {
    name: "پیشرفت (%)",
    data: (course.chart_series || []).length
      ? course.chart_series.map((pt) => pt.percentage)
      : [0],
  },
];

const buildProgressChartOptions = (course) => ({
  chart: { toolbar: { show: false }, fontFamily: "inherit" },
  stroke: { curve: "smooth", width: 2.5 },
  colors: ["#1c1395"],
  fill: {
    type: "gradient",
    gradient: { shadeIntensity: 1, opacityFrom: 0.35, opacityTo: 0.05 },
  },
  xaxis: {
    categories: (course.chart_series || []).map((pt) =>
      pt.date ? new Date(pt.date).toLocaleDateString("fa-IR") : ""
    ),
    labels: { style: { fontSize: "10px" } },
  },
  yaxis: { min: 0, max: 100 },
  dataLabels: { enabled: false },
});

const buildPulseChartSeries = (course) => [
  {
    name: "دقیقه مطالعه",
    data: (course.daily_pulse || []).map((d) => d.minutes || 0),
  },
];

const buildPulseChartOptions = (course) => ({
  chart: { toolbar: { show: false }, fontFamily: "inherit" },
  colors: ["#f38e1c"],
  plotOptions: { bar: { borderRadius: 4, columnWidth: "55%" } },
  xaxis: {
    categories: (course.daily_pulse || []).map((d) =>
      d.date ? new Date(d.date).toLocaleDateString("fa-IR") : ""
    ),
    labels: { show: false },
  },
  dataLabels: { enabled: false },
});

const timelineIconClass = (type) => {
  if (type.includes("newtalk")) return "bi bi-camera-video-fill";
  if (type.includes("podcast") || type.includes("newpad")) return "bi bi-headphones";
  if (type.includes("consultation")) return "bi bi-calendar-check";
  if (type.includes("completed")) return "bi bi-check-lg";
  if (type.includes("prescribed")) return "bi bi-clipboard2-check";
  if (type.includes("missed_event")) return "bi bi-person-x text-danger";
  if (type.includes("coach") || type.includes("action_plan") || type.includes("attended")) return "bi bi-person-check";
  return "bi bi-play-fill";
};

const timelineDotClass = (type) => {
  if (type.includes("newtalk")) return "dot-amber";
  if (type.includes("podcast") || type.includes("newpad")) return "dot-indigo";
  if (type.includes("consultation")) return "dot-amber";
  if (type.includes("completed") || type.includes("coach") || type.includes("prescribed")) return "dot-green";
  return "dot-gray";
};

const programBadgeClass = (type) => {
  switch (type) {
    case "webinar": return "bg-info text-dark";
    case "online": return "bg-primary";
    case "in_person": return "bg-dark text-warning";
    case "book": return "bg-secondary";
    default: return "bg-indigo-soft text-indigo";
  }
};

const growthTextClass = (score) => {
  if (score >= 75) return "text-success";
  if (score >= 45) return "text-indigo";
  if (score >= 25) return "text-warning";
  return "text-danger";
};

const riskBadgeClass = (level) => {
  switch (level) {
    case "low": return "bg-success";
    case "medium": return "bg-info text-dark";
    case "high": return "bg-warning text-dark";
    default: return "bg-danger";
  }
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
</script>

<style scoped>
.text-indigo { color: #1c1395; }
.bg-indigo { background-color: #1c1395 !important; }
.text-amber { color: #f38e1c; }
.bg-indigo-soft { background-color: rgba(28, 19, 149, 0.09); }
.shadow-xs { box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04); }
.s360-num { font-variant-numeric: tabular-nums; letter-spacing: 0; }
.s360-ltr { unicode-bidi: isolate; font-variant-numeric: tabular-nums; }

.s360-backdrop {
  position: fixed;
  inset: 0;
  z-index: 2050;
  background: rgba(15, 23, 42, 0.56);
  backdrop-filter: blur(6px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  overflow-y: auto;
  animation: s360FadeIn 180ms cubic-bezier(0.23, 1, 0.32, 1) both;
}

.s360-dialog {
  width: 100%;
  max-width: 1140px;
  max-height: calc(100dvh - 32px);
  background: #f8f9fb;
  border-radius: 20px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.25);
  animation: s360PopIn 220ms cubic-bezier(0.23, 1, 0.32, 1) both;
}

.s360-body {
  overflow-y: auto;
  overscroll-behavior: contain;
}

.s360-close-btn {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  border: 1px solid #e5e7eb;
  background: #fff;
  color: #374151;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  touch-action: manipulation;
  transition: transform 140ms cubic-bezier(0.23, 1, 0.32, 1), background-color 140ms ease;
}

.s360-close-btn:active {
  transform: scale(0.95);
}

.s360-pressable {
  touch-action: manipulation;
  transition: transform 140ms cubic-bezier(0.23, 1, 0.32, 1), opacity 140ms ease;
}

.s360-pressable:active {
  transform: scale(0.97);
}

.student-avatar-lg {
  width: 48px;
  height: 48px;
  border-radius: 14px;
  background: linear-gradient(135deg, #1c1395, #3a2ec9);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 1.25rem;
  flex-shrink: 0;
  overflow: hidden;
}

.tab-pill-btn {
  border: none;
  background: transparent;
  color: #555;
  padding: 0.55rem 1rem;
  border-radius: 10px;
  font-size: 0.85rem;
  font-weight: 600;
}

@media (hover: hover) and (pointer: fine) {
  .tab-pill-btn:hover {
    background: #f4f5f8;
    color: #1c1395;
  }
  .s360-close-btn:hover {
    background: #f3f4f6;
  }
}

.tab-pill-btn.active {
  background: #1c1395;
  color: #fff;
}

.tab-count-badge {
  background: rgba(0, 0, 0, 0.08);
  padding: 1px 7px;
  border-radius: 99px;
  font-size: 0.72rem;
}

.tab-pill-btn.active .tab-count-badge {
  background: rgba(255, 255, 255, 0.22);
  color: #fff;
}

.timeline-wrapper {
  position: relative;
  padding-inline-end: 26px;
}

.timeline-wrapper::before {
  content: "";
  position: absolute;
  inset-inline-end: 11px;
  top: 6px;
  bottom: 6px;
  width: 2px;
  background: #e5e7eb;
}

.timeline-row {
  position: relative;
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 14px;
}

.timeline-dot {
  position: absolute;
  inset-inline-end: -26px;
  top: 12px;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  color: #fff;
  z-index: 1;
}

.dot-indigo { background: #1c1395; }
.dot-amber { background: #f38e1c; }
.dot-green { background: #198754; }
.dot-gray { background: #6c757d; }

@keyframes s360FadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes s360PopIn {
  from { opacity: 0; transform: scale(0.96); }
  to { opacity: 1; transform: scale(1); }
}

@media (prefers-reduced-motion: reduce) {
  .s360-backdrop,
  .s360-dialog {
    animation-duration: 150ms;
    animation-name: s360FadeIn;
  }
  .s360-pressable,
  .s360-close-btn {
    transition: opacity 150ms ease;
    transform: none !important;
  }
}
</style>