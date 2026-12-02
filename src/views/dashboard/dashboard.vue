<template>
  <div v-if="checkPermission(['dashboard_view'])" class="exec-dash container-fluid pb-5 px-3 px-md-4" style="padding-top: 4.5rem;" dir="rtl">
    <!-- هدر مدیریتی -->
    <div class="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
      <div>
        <div class="d-flex flex-wrap align-items-center gap-2">
          <h4 class="fw-bold mb-0 text-dark">مرکز فرماندهی فروش، نیومیت و پایش دانشجویان</h4>
          <span class="badge rounded-pill bg-indigo-soft text-indigo px-3 py-1" style="font-size: 11px;">
            {{ todayPersianLabel }}
          </span>
        </div>
        <p class="text-muted small mb-0 mt-1">
          نمای یکپارچه فروش کتاب و دوره‌ها، جلسات مشاوره امروز (نیومیت)، خریداران اخیر و وضعیت رشد دانشجویان
        </p>
      </div>

      <div class="d-flex flex-wrap align-items-center gap-2">
        <router-link to="/consultations" class="btn btn-sm btn-outline-secondary rounded-pill px-3 ed-pressable">
          <i class="bi bi-calendar2-check me-1"></i>تقویم نیومیت
        </router-link>
        <router-link to="/orders" class="btn btn-sm btn-outline-secondary rounded-pill px-3 ed-pressable">
          <i class="bi bi-bag-check me-1"></i>سفارش‌ها
        </router-link>
        <router-link to="/reports/students-progress" class="btn btn-sm btn-outline-primary rounded-pill px-3 ed-pressable">
          <i class="bi bi-mortarboard me-1"></i>پایش ۳۶۰ دانشجویان
        </router-link>
        <button
          type="button"
          class="btn btn-sm rounded-pill px-3 text-white ed-pressable"
          style="background-color: #1c1395;"
          :disabled="loading"
          @click="loadDashboard"
        >
          <span v-if="loading" class="spinner-border spinner-border-sm me-1"></span>
          <i v-else class="bi bi-arrow-clockwise me-1"></i>
          بروزرسانی آمار
        </button>
      </div>
    </div>

    <!-- ردیف اول: ۴ کارت شاخص کلیدی (KPI) -->
    <div class="row g-3 mb-4">
      <!-- کارت ۱: فروش کل و سفارش‌ها -->
      <div class="col-12 col-sm-6 col-xl-3">
        <div class="ed-card bg-white rounded-4 p-3 p-md-4 border h-100">
          <div class="d-flex align-items-start justify-content-between gap-2 mb-3">
            <div>
              <div class="text-muted small mb-1">مجموع فروش ثبت‌شده</div>
              <div class="h4 fw-bold mb-0 text-dark ed-num">
                {{ formatToman(displayTotalSales) }}
                <small class="fs-6 fw-normal text-muted">تومان</small>
              </div>
            </div>
            <div class="ed-icon-box bg-indigo-soft text-indigo">
              <i class="bi bi-wallet2 fs-5"></i>
            </div>
          </div>
          <div class="d-flex align-items-center justify-content-between small pt-2 border-top">
            <span class="text-muted ed-num">
              امروز: <strong>{{ formatNum(displayTodayOrders) }}</strong> • این ماه: <strong>{{ formatNum(displayMonthOrders) }}</strong>
            </span>
            <span class="badge bg-success bg-opacity-10 text-success rounded-pill ed-num">
              {{ formatNum(displayTotalOrders) }} سفارش
            </span>
          </div>
        </div>
      </div>

      <!-- کارت ۲: جلسات مشاوره امروز (نیومیت) -->
      <div class="col-12 col-sm-6 col-xl-3">
        <div class="ed-card bg-white rounded-4 p-3 p-md-4 border h-100">
          <div class="d-flex align-items-start justify-content-between gap-2 mb-3">
            <div>
              <div class="text-muted small mb-1">جلسات نیومیت امروز</div>
              <div class="h4 fw-bold mb-0 text-dark ed-num">
                {{ formatNum(newmeetStats.todayCount) }}
                <small class="fs-6 fw-normal text-muted">جلسه</small>
                <span v-if="newmeetStats.pendingCount > 0" class="badge bg-warning text-dark rounded-pill ms-1" style="font-size: 10.5px;">
                  {{ formatNum(newmeetStats.pendingCount) }} در انتظار
                </span>
              </div>
            </div>
            <div class="ed-icon-box bg-info bg-opacity-10 text-info">
              <i class="bi bi-calendar-event-fill fs-5"></i>
            </div>
          </div>
          <div class="d-flex align-items-center justify-content-between small pt-2 border-top">
            <span class="text-muted ed-num">
              حضوری: <strong>{{ formatNum(newmeetStats.todayOffline) }}</strong> • آنلاین: <strong>{{ formatNum(newmeetStats.todayOnline) }}</strong>
            </span>
            <span class="fw-bold text-indigo ed-num">کل رزرو: {{ formatNum(newmeetStats.totalBookings) }}</span>
          </div>
        </div>
      </div>

      <!-- کارت ۳: کتاب‌ها، دوره‌ها و محصولات -->
      <div class="col-12 col-sm-6 col-xl-3">
        <div class="ed-card bg-white rounded-4 p-3 p-md-4 border h-100">
          <div class="d-flex align-items-start justify-content-between gap-2 mb-3">
            <div>
              <div class="text-muted small mb-1">کتاب‌ها و دوره‌های فروشگاه</div>
              <div class="h4 fw-bold mb-0 text-dark ed-num">
                {{ formatNum(booksTotalCount) }} <small class="fs-6 fw-normal text-muted">کتاب</small>
                <span class="text-muted mx-1">•</span>
                {{ formatNum(displayProductsCount) }} <small class="fs-6 fw-normal text-muted">محصول/دوره</small>
              </div>
            </div>
            <div class="ed-icon-box" style="background: rgba(243, 142, 28, 0.14); color: #d97706;">
              <i class="bi bi-book-half fs-5"></i>
            </div>
          </div>
          <div class="d-flex align-items-center justify-content-between small pt-2 border-top">
            <span class="text-muted">وضعیت موجودی:</span>
            <span class="fw-bold text-dark ed-num">
              {{ formatNum(core.products.active_products || displayProductsCount) }} فعال • {{ formatNum(core.products.out_of_stock) }} ناموجود
            </span>
          </div>
        </div>
      </div>

      <!-- کارت ۴: کاربران، دانشجویان و نیوپاد/نیوتاک -->
      <div class="col-12 col-sm-6 col-xl-3">
        <div class="ed-card bg-white rounded-4 p-3 p-md-4 border h-100">
          <div class="d-flex align-items-start justify-content-between gap-2 mb-3">
            <div>
              <div class="text-muted small mb-1">کاربران، دانشجویان و رسانه</div>
              <div class="h4 fw-bold mb-0 text-indigo ed-num">
                {{ formatNum(core.users.total_users || studentsStats.total) }} <small class="fs-6 fw-normal text-muted">کاربر</small>
                <span class="text-muted mx-1">•</span>
                {{ formatNum(studentsStats.mediaCount) }} <small class="fs-6 fw-normal text-muted">رسانه</small>
              </div>
            </div>
            <div class="ed-icon-box bg-success bg-opacity-10 text-success">
              <i class="bi bi-people-fill fs-5"></i>
            </div>
          </div>
          <div class="d-flex align-items-center justify-content-between small pt-2 border-top">
            <span class="text-muted ed-num">دانشجویان فعال: <strong>{{ formatNum(studentsStats.total) }}</strong></span>
            <router-link to="/comments" class="badge bg-light text-dark border rounded-pill ed-num text-decoration-none">
              {{ formatNum(core.comments.pending) }} دیدگاه در انتظار
            </router-link>
          </div>
        </div>
      </div>
    </div>

    <!-- ردیف دوم: بخش اختصاصی نیومیت (جلسات مشاوره امروز و پیش‌رو) -->
    <div class="row g-3 mb-4">
      <div class="col-12">
        <div class="ed-card bg-white rounded-4 p-3 p-md-4 border">
          <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
            <div class="d-flex align-items-center gap-2">
              <span class="ed-icon-box bg-indigo-soft text-indigo" style="width: 38px; height: 38px;">
                <i class="bi bi-camera-video-fill"></i>
              </span>
              <div>
                <h6 class="fw-bold mb-0 text-dark">
                  برنامه جلسات مشاوره (نیومیت) — امروز و نوبت‌های پیش‌رو
                </h6>
                <div class="text-muted small ed-num">
                  مجموع بیعانه‌های ثبت‌شده: <strong class="text-success">{{ formatToman(newmeetStats.totalDeposits) }} تومان</strong>
                  <span class="mx-2">•</span>
                  تأییدشده: <strong class="text-dark">{{ formatNum(newmeetStats.confirmedCount) }}</strong>
                  <span class="mx-2">•</span>
                  در انتظار تأیید: <strong class="text-warning">{{ formatNum(newmeetStats.pendingCount) }}</strong>
                </div>
              </div>
            </div>

            <div class="d-flex flex-wrap align-items-center gap-2">
              <div class="btn-group btn-group-sm" role="group">
                <button
                  type="button"
                  class="btn"
                  :class="newmeetTab === 'today' ? 'btn-primary' : 'btn-outline-secondary'"
                  @click="newmeetTab = 'today'"
                >
                  جلسات امروز ({{ formatNum(todayBookings.length) }})
                </button>
                <button
                  type="button"
                  class="btn"
                  :class="newmeetTab === 'upcoming' ? 'btn-primary' : 'btn-outline-secondary'"
                  @click="newmeetTab = 'upcoming'"
                >
                  همه رزروهای فعال ({{ formatNum(activeBookings.length) }})
                </button>
              </div>
              <router-link to="/consultations" class="btn btn-sm btn-light border rounded-pill px-3 small">
                مدیریت کامل تقویم
              </router-link>
            </div>
          </div>

          <div v-if="loadingConsultations" class="text-center py-4 bg-light rounded-3 text-muted small">
            <div class="spinner-border spinner-border-sm text-primary mb-2" role="status"></div>
            <div>در حال دریافت برنامه جلسات مشاوره...</div>
          </div>

          <div v-else-if="displayedBookings.length === 0" class="text-center py-4 bg-light rounded-3 text-muted small">
            <i class="bi bi-calendar-check fs-4 d-block mb-1 text-secondary"></i>
            {{ newmeetTab === 'today' ? 'برای امروز جلسه مشاوره‌ای ثبت نشده است.' : 'در حال حاضر رزرو فعالی وجود ندارد.' }}
          </div>

          <div v-else class="table-responsive">
            <table class="table table-hover align-middle mb-0 small">
              <thead class="table-light">
                <tr>
                  <th>تاریخ و ساعت</th>
                  <th>مراجع</th>
                  <th>شماره تماس</th>
                  <th>موضوع جلسه</th>
                  <th>نوع</th>
                  <th>بیعانه</th>
                  <th>وضعیت</th>
                  <th class="text-end">عملیات سریع</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="bk in displayedBookings" :key="bk.id">
                  <td class="text-nowrap ed-num">
                    <div class="fw-bold text-dark">{{ bk.booking_date_jalali || "-" }}</div>
                    <div class="text-indigo fw-semibold" style="font-size: 11px;">
                      <i class="bi bi-clock me-1"></i>ساعت {{ bk.booking_time || "-" }}
                    </div>
                  </td>
                  <td>
                    <div class="fw-bold text-dark">{{ bk.full_name || "ثبت دستی" }}</div>
                    <div v-if="bk.tracking_code" class="text-muted ed-ltr" dir="ltr" style="font-size: 10.5px;">
                      کد: {{ bk.tracking_code }}
                    </div>
                  </td>
                  <td class="ed-ltr text-end" dir="ltr">{{ bk.phone || "-" }}</td>
                  <td>
                    <span class="text-dark">{{ bk.topic || "مشاوره عمومی" }}</span>
                  </td>
                  <td>
                    <span class="badge rounded-pill" :class="bk.session_type === 'online' ? 'bg-primary' : 'bg-success'">
                      {{ bk.session_type === 'online' ? 'آنلاین' : 'حضوری' }}
                    </span>
                  </td>
                  <td class="fw-bold text-dark ed-num text-nowrap">
                    {{ formatToman(bk.deposit_amount) }} <small class="text-muted fw-normal">تومان</small>
                  </td>
                  <td>
                    <span class="badge rounded-pill" :class="bookingStatusClass(bk.status)">
                      {{ bookingStatusLabel(bk.status) }}
                    </span>
                  </td>
                  <td class="text-end text-nowrap">
                    <button
                      v-if="(bk.status === 'pending' || bk.status === 'pending_payment')"
                      type="button"
                      class="btn btn-sm btn-success rounded-pill px-2.5 py-0.5 ed-pressable"
                      style="font-size: 11px;"
                      :disabled="confirmingBookingId === bk.id"
                      @click="quickConfirmBooking(bk.id)"
                    >
                      <span v-if="confirmingBookingId === bk.id" class="spinner-border spinner-border-sm"></span>
                      <span v-else><i class="bi bi-check2-circle me-1"></i>تأیید نوبت</span>
                    </button>
                    <router-link v-else to="/consultations" class="btn btn-sm btn-light border rounded-pill px-2.5 py-0.5" style="font-size: 11px;">
                      مشاهده
                    </router-link>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- ردیف سوم: نمودار روند فروش + نمودار سلامت دانشجویان -->
    <div class="row g-3 mb-4">
      <div class="col-12 col-lg-8">
        <div class="ed-card bg-white rounded-4 p-3 p-md-4 border h-100">
          <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
            <div>
              <h6 class="fw-bold mb-1 text-dark">
                <i class="bi bi-graph-up-arrow text-indigo me-1"></i>
                روند فروش و درآمد روزانه (کتاب، دوره و محصولات)
              </h6>
              <p class="text-muted small mb-0">
                مجموع تخفیف‌های اعمال‌شده: <strong class="text-dark ed-num">{{ formatToman(core.orders.total_discount) }} تومان</strong>
              </p>
            </div>
            <router-link to="/reports/orders" class="btn btn-sm btn-light border rounded-pill px-3 small">
              گزارش جامع فروش
            </router-link>
          </div>

          <apexchart
            type="area"
            height="265"
            :options="salesChartOptions"
            :series="salesChartSeries"
          />
        </div>
      </div>

      <div class="col-12 col-lg-4">
        <div class="ed-card bg-white rounded-4 p-3 p-md-4 border h-100 d-flex flex-column justify-content-between">
          <div>
            <h6 class="fw-bold mb-1 text-dark">
              <i class="bi bi-pie-chart-fill text-amber me-1"></i>
              وضعیت سلامت رشد دانشجویان
            </h6>
            <p class="text-muted small mb-2">
              میانگین امتیاز سلامت کل: <strong class="text-success ed-num">{{ studentsStats.avgScore }} از ۱۰۰</strong>
            </p>
          </div>

          <apexchart
            type="donut"
            height="220"
            :options="healthChartOptions"
            :series="healthChartSeries"
          />

          <div class="row g-2 pt-2 border-top text-center small">
            <div class="col-4">
              <div class="text-muted" style="font-size: 11px;">پیشروی منظم</div>
              <div class="fw-bold text-success ed-num">{{ healthCounts.healthy }} نفر</div>
            </div>
            <div class="col-4 border-start border-end">
              <div class="text-muted" style="font-size: 11px;">نیازمند پیگیری</div>
              <div class="fw-bold text-warning ed-num">{{ healthCounts.attention }} نفر</div>
            </div>
            <div class="col-4">
              <div class="text-muted" style="font-size: 11px;">ریسک ریزش</div>
              <div class="fw-bold text-danger ed-num">{{ healthCounts.risk }} نفر</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ردیف چهارم: آخرین خریداران کتاب و دوره + کاتالوگ کتاب/دوره و نبض دانشجویان -->
    <div class="row g-3">
      <!-- ستون ۱: آخرین خریداران کتاب‌ها و دوره‌ها -->
      <div class="col-12 col-xl-7">
        <div class="ed-card bg-white rounded-4 p-3 p-md-4 border h-100">
          <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
            <div>
              <h6 class="fw-bold mb-1 text-dark">
                <i class="bi bi-receipt-cutoff text-indigo me-1"></i>
                آخرین خریداران کتاب‌ها و دوره‌های آموزشی
              </h6>
              <p class="text-muted small mb-0">نام خریدار، شماره تماس، کتاب یا دوره خریداری‌شده و مبلغ</p>
            </div>
            <router-link to="/orders" class="btn btn-sm btn-light border rounded-pill px-3 small">
              مدیریت سفارش‌ها
            </router-link>
          </div>

          <div v-if="recentOrders.length === 0" class="text-center text-muted py-5 bg-light rounded-3 small">
            هنوز سفارشی ثبت نشده است.
          </div>

          <div v-else class="table-responsive">
            <table class="table table-hover align-middle mb-0 small">
              <thead class="table-light">
                <tr>
                  <th>خریدار</th>
                  <th>کتاب / دوره خریداری‌شده</th>
                  <th>مبلغ</th>
                  <th>وضعیت</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="ord in recentOrders" :key="ord.id">
                  <td>
                    <div class="fw-bold text-dark">{{ ord.customer_name }}</div>
                    <div class="text-muted ed-ltr" dir="ltr" style="font-size: 11px;">{{ ord.mobile || "-" }}</div>
                  </td>
                  <td>
                    <div class="d-flex flex-wrap align-items-center gap-1">
                      <span
                        class="badge rounded-pill"
                        :class="ord.is_book ? 'bg-warning text-dark' : 'bg-indigo-soft text-indigo'"
                        style="font-size: 10px;"
                      >
                        {{ ord.is_book ? "کتاب" : "دوره / محصول" }}
                      </span>
                      <span class="fw-medium text-dark text-truncate" style="max-width: 220px;" :title="ord.items_summary">
                        {{ ord.items_summary }}
                      </span>
                    </div>
                    <div class="text-muted ed-num" style="font-size: 10.5px;">
                      سفارش #{{ ord.id }} • {{ ord.date_fa }}
                    </div>
                  </td>
                  <td class="fw-bold text-dark ed-num">
                    {{ formatToman(ord.total_price) }} <small class="text-muted fw-normal">تومان</small>
                  </td>
                  <td>
                    <span class="badge rounded-pill" :class="orderStatusClass(ord.payment_status || ord.status)">
                      {{ translateOrderStatus(ord.payment_status || ord.status) }}
                    </span>
                  </td>
                  <td class="text-end">
                    <router-link :to="`/orders/${ord.id}`" class="btn btn-sm btn-light border rounded-pill px-2 py-0.5" title="جزئیات سفارش">
                      <i class="bi bi-eye"></i>
                    </router-link>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- ستون ۲: کتاب‌ها و دوره‌های فروشگاه + نبض پایش دانشجویان -->
      <div class="col-12 col-xl-5 d-flex flex-column gap-3">
        <!-- باکس کتاب‌ها و دوره‌های فروشگاه -->
        <div class="ed-card bg-white rounded-4 p-3 p-md-4 border">
          <div class="d-flex align-items-center justify-content-between mb-3">
            <h6 class="fw-bold mb-0 text-dark">
              <i class="bi bi-collection-fill text-amber me-1"></i>
              کتاب‌های چاپی و دوره‌های فعال
            </h6>
            <router-link to="/books" class="text-indigo small fw-semibold">
              مدیریت کتاب‌ها
            </router-link>
          </div>

          <div v-if="featuredCatalog.length === 0" class="text-center text-muted py-3 bg-light rounded-3 small">
            در حال بارگذاری لیست کتاب‌ها و دوره‌ها...
          </div>

          <div v-else class="d-flex flex-column gap-2">
            <div
              v-for="item in featuredCatalog"
              :key="item.key"
              class="p-2.5 px-3 rounded-3 bg-light border d-flex align-items-center justify-content-between gap-2"
            >
              <div class="d-flex align-items-center gap-2 min-w-0">
                <span
                  class="badge rounded-pill flex-shrink-0"
                  :class="item.is_book ? 'bg-warning text-dark' : 'bg-indigo-soft text-indigo'"
                  style="font-size: 10px;"
                >
                  {{ item.is_book ? "کتاب چاپی" : "دوره / محصول" }}
                </span>
                <div class="fw-bold small text-dark text-truncate" :title="item.title">
                  {{ item.title }}
                </div>
              </div>
              <div class="text-end flex-shrink-0">
                <span class="fw-bold small text-dark ed-num">{{ formatToman(item.price) }}</span>
                <small class="text-muted ms-1" style="font-size: 10px;">تومان</small>
              </div>
            </div>
          </div>
        </div>

        <!-- باکس نبض دانشجویان و مصرف نیوپاد/نیوتاک -->
        <div class="ed-card bg-white rounded-4 p-3 p-md-4 border flex-grow-1">
          <div class="d-flex align-items-center justify-content-between mb-3">
            <h6 class="fw-bold mb-0 text-dark">
              <i class="bi bi-activity text-indigo me-1"></i>
              نبض دانشجویان و مصرف نیوپاد / نیوتاک
            </h6>
            <router-link to="/reports/students-progress" class="text-indigo small fw-semibold">
              مشاهده همه
            </router-link>
          </div>

          <div v-if="spotlightStudents.length === 0" class="text-center text-muted py-3 bg-light rounded-3 small">
            هنوز فعالیت دانشجویی ثبت نشده است.
          </div>

          <div v-else class="d-flex flex-column gap-2">
            <div
              v-for="st in spotlightStudents"
              :key="st.user_id"
              class="p-2.5 px-3 rounded-3 border bg-light d-flex align-items-center justify-content-between gap-2"
            >
              <div class="min-w-0">
                <div class="d-flex align-items-center gap-2">
                  <span class="fw-bold small text-dark text-truncate">{{ st.full_name }}</span>
                  <span class="badge rounded-pill ed-num" :class="st.growth_score >= 50 ? 'bg-success' : 'bg-danger'" style="font-size: 10px;">
                    {{ st.growth_score }} / 100
                  </span>
                </div>
                <div class="text-muted mt-1 ed-num" style="font-size: 11px;">
                  <i class="bi bi-headphones me-1 text-indigo"></i>{{ st.podcast_count || 0 }} نیوپاد/نیوتاک
                  <span class="mx-1">•</span>
                  <span>{{ (st.programs || []).length }} برنامه آموزشی</span>
                </div>
              </div>

              <button
                type="button"
                class="btn btn-sm rounded-pill px-3 text-white flex-shrink-0 ed-pressable"
                style="background-color: #1c1395; font-size: 11px;"
                @click="openStudent360(st)"
              >
                پرونده ۳۶۰
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- مودال پرونده ۳۶۰ درجه دانشجو مستقیم از داشبورد -->
    <Student360Modal
      v-model="modalOpen"
      :student="selectedStudent"
      :report="selectedReport"
      :loading="modalLoading"
      @refresh-student="openStudent360"
    />
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from "vue";
import axios from "axios";
import VueApexCharts from "vue3-apexcharts";
import { useAdmin } from "@/stores/modules/admin";
import Student360Modal from "../../components/reports/Student360Modal.vue";

const apexchart = VueApexCharts;
const store = useAdmin();
const checkPermission = store.checkPermission;

const loading = ref(false);
const modalOpen = ref(false);
const modalLoading = ref(false);
const selectedStudent = ref(null);
const selectedReport = ref(null);

const newmeetTab = ref("today");
const confirmingBookingId = ref(null);
const loadingConsultations = ref(true);
const allBookings = ref([]);

const core = reactive({
  orders: {
    total_orders: 0,
    total_sales: 0,
    total_discount: 0,
    today_orders: 0,
    month_orders: 0,
  },
  products: {
    total_products: 0,
    active_products: 0,
    inactive_products: 0,
    out_of_stock: 0,
  },
  users: {
    total_users: 0,
    today_registered: 0,
  },
  comments: {
    total_comments: 0,
    approved: 0,
    pending: 0,
  },
});

const fallbackSalesTotal = ref(0);
const fallbackOrdersTotal = ref(0);
const booksTotalCount = ref(0);
const productsTotalCount = ref(0);

const studentsStats = reactive({
  total: 0,
  avgScore: 0,
  mediaCount: 0,
});

const healthCounts = reactive({
  healthy: 0,
  attention: 0,
  risk: 0,
});

const salesChartRows = ref([]);
const recentOrders = ref([]);
const featuredCatalog = ref([]);
const spotlightStudents = ref([]);

const todayIso = computed(() => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
});

const todayPersianLabel = computed(() =>
  new Date().toLocaleDateString("fa-IR", { weekday: "long", year: "numeric", month: "long", day: "numeric" })
);

const displayTotalSales = computed(() => Number(core.orders.total_sales || fallbackSalesTotal.value || 0));
const fallbackTodayOrders = ref(0);
const fallbackMonthOrders = ref(0);
const displayTotalOrders = computed(() => Number(core.orders.total_orders || fallbackOrdersTotal.value || 0));
const displayTodayOrders = computed(() => Number(core.orders.today_orders || fallbackTodayOrders.value || 0));
const displayMonthOrders = computed(() => Number(core.orders.month_orders || fallbackMonthOrders.value || 0));
const displayProductsCount = computed(() => Number(core.products.total_products || productsTotalCount.value || 0));

const todayBookings = computed(() =>
  allBookings.value.filter(
    (b) =>
      b.status !== "cancelled" &&
      b.status !== "blocked" &&
      String(b.booking_date_gregorian || "").startsWith(todayIso.value)
  )
);

const activeBookings = computed(() =>
  allBookings.value.filter((b) => b.status !== "cancelled" && b.status !== "blocked")
);

const displayedBookings = computed(() => {
  const list = newmeetTab.value === "today" ? todayBookings.value : activeBookings.value;
  return list.slice(0, 6);
});

const newmeetStats = computed(() => {
  const valid = activeBookings.value;
  return {
    todayCount: todayBookings.value.length,
    todayOffline: todayBookings.value.filter((b) => b.session_type !== "online").length,
    todayOnline: todayBookings.value.filter((b) => b.session_type === "online").length,
    totalBookings: valid.length,
    confirmedCount: valid.filter((b) => b.status === "confirmed" || b.status === "manual_booked").length,
    pendingCount: valid.filter((b) => (b.status === "pending" || b.status === "pending_payment")).length,
    totalDeposits: valid.reduce((acc, b) => acc + Number(b.deposit_amount || 0), 0),
  };
});

const salesChartSeries = computed(() => [
  {
    name: "مبلغ فروش (تومان)",
    data: salesChartRows.value.length
      ? salesChartRows.value.map((r) => Number(r.total_sales || 0))
      : [0],
  },
]);

const salesChartOptions = computed(() => ({
  chart: {
    toolbar: { show: false },
    fontFamily: "YekanBakh, sans-serif",
    zoom: { enabled: false },
  },
  stroke: { curve: "smooth", width: 3 },
  colors: ["#1c1395"],
  fill: {
    type: "gradient",
    gradient: {
      shadeIntensity: 1,
      opacityFrom: 0.35,
      opacityTo: 0.04,
      stops: [0, 95, 100],
    },
  },
  xaxis: {
    categories: salesChartRows.value.map((r) => formatShortDate(r.date)),
    labels: { style: { fontSize: "11px" } },
  },
  yaxis: {
    labels: {
      formatter: (val) => formatCompactToman(val),
      style: { fontSize: "11px" },
    },
  },
  tooltip: {
    y: {
      formatter: (val) => `${formatToman(val)} تومان`,
    },
  },
  grid: { borderColor: "#eef0f4", strokeDashArray: 4 },
  dataLabels: { enabled: false },
}));

const healthChartSeries = computed(() => {
  const sum = healthCounts.healthy + healthCounts.attention + healthCounts.risk;
  if (sum === 0) return [1, 0, 0];
  return [healthCounts.healthy, healthCounts.attention, healthCounts.risk];
});

const healthChartOptions = {
  chart: { fontFamily: "YekanBakh, sans-serif" },
  labels: ["پیشروی منظم", "نیازمند پیگیری", "ریسک ریزش"],
  colors: ["#198754", "#f38e1c", "#dc3545"],
  legend: { position: "bottom", fontSize: "12px" },
  dataLabels: { enabled: false },
  plotOptions: {
    pie: {
      donut: {
        size: "68%",
        labels: {
          show: true,
          total: {
            show: true,
            label: "کل دانشجویان",
            fontSize: "12px",
            formatter: () => `${healthCounts.healthy + healthCounts.attention + healthCounts.risk} نفر`,
          },
        },
      },
    },
  },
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

const mergeLocalStudents = (list, localEvents) => {
  const cloned = Array.isArray(list) ? list.map((s) => ({ ...s })) : [];
  if (!localEvents.length) return cloned;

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
    const existing = cloned.find((s) => Number(s.user_id) === uid);
    if (existing) {
      existing.podcast_count = Number(existing.podcast_count || 0) + podCount;
    } else {
      const sample = evs[0];
      cloned.unshift({
        user_id: uid,
        full_name: sample.full_name || "کاربر فعال رسانه",
        mobile: sample.mobile || "",
        programs: [],
        growth_score: Math.min(100, 35 + evs.length * 10),
        podcast_count: podCount,
      });
    }
  });
  return cloned;
};

const parseNumericPrice = (val) => {
  if (typeof val === "number") return val;
  if (!val) return 0;
  const cleaned = String(val).replace(/[^\d.]/g, "");
  return Number(cleaned || 0);
};

const loadDashboard = async () => {
  loading.value = true;
  loadingConsultations.value = true;
  try {
    await axios.get("/run/permissions").catch(() => {});
    await axios.get("/run/assign").catch(() => {});

    const [dashRes, salesRes, ordersRes, booksRes, productsRes, learningRes, consultRes, localEvs] =
      await Promise.allSettled([
        axios.get("/dashboard"),
        axios.get("/reports/sales?page=1"),
        axios.get("/orders?page=1"),
        axios.get("/products", { params: { product_type_slug: "printed-book" } }),
        axios.get("/products"),
        axios.get("/learning/students"),
        axios.get("/consultations/bookings"),
        fetchLocalEvents(),
      ]);

    // ۱. داده‌های هسته داشبورد (/dashboard)
    if (dashRes.status === "fulfilled" && dashRes.value?.data?.data) {
      const d = dashRes.value.data.data;
      if (d.orders) Object.assign(core.orders, d.orders);
      if (d.products) Object.assign(core.products, d.products);
      if (d.users) Object.assign(core.users, d.users);
      if (d.comments) Object.assign(core.comments, d.comments);
    }

    // ۲. نمودار فروش روزانه و فال‌بک جمع فروش
    let salesTableRows = [];
    if (salesRes.status === "fulfilled" && salesRes.value?.data) {
      const sData = salesRes.value.data;
      salesChartRows.value = Array.isArray(sData.chart) ? sData.chart.slice(-14) : [];
      const todayRow = (sData.chart || []).find((r) => r.date === todayIso.value);
      if (todayRow) fallbackTodayOrders.value = Number(todayRow.orders_count || 0);
      fallbackMonthOrders.value = (sData.chart || []).reduce((acc, r) => acc + Number(r.orders_count || 0), 0);
      salesTableRows = sData.table?.data || [];
      fallbackSalesTotal.value = (sData.chart || []).reduce((acc, r) => acc + Number(r.total_sales || 0), 0);
      if (sData.table?.total) fallbackOrdersTotal.value = Number(sData.table.total);
    }

    // ۳. آخرین خریداران کتاب‌ها و دوره‌ها + محاسبه پشتیبان مجموع فروش
    let rawOrders = [];
    if (ordersRes.status === "fulfilled" && ordersRes.value?.data) {
      const oPayload = ordersRes.value.data.data || ordersRes.value.data;
      rawOrders = Array.isArray(oPayload?.data) ? oPayload.data : Array.isArray(oPayload) ? oPayload : [];
      if (oPayload?.total && !fallbackOrdersTotal.value) fallbackOrdersTotal.value = Number(oPayload.total);
      if (!fallbackSalesTotal.value && rawOrders.length > 0) {
        const paidSum = rawOrders
          .filter((o) => ["paid", "completed"].includes(String(o.payment_status || o.status || "").toLowerCase()))
          .reduce((acc, o) => acc + Number(o.total || o.payable_amount || 0), 0);
        const allSum = rawOrders.reduce((acc, o) => acc + Number(o.total || o.payable_amount || 0), 0);
        fallbackSalesTotal.value = paidSum > 0 ? paidSum : allSum;
      }
    }
    const baseOrders = (rawOrders.length ? rawOrders : salesTableRows).slice(0, 6);

    const detailedOrders = await Promise.all(
      baseOrders.map(async (ord) => {
        if (Array.isArray(ord.items) && ord.items.length > 0) return ord;
        try {
          const { data } = await axios.get(`/orders/${ord.id}`);
          return data?.data || data || ord;
        } catch {
          return ord;
        }
      })
    );

    recentOrders.value = detailedOrders.map((ord) => {
      const userObj = ord.user || {};
      const fullName =
        userObj.full_name ||
        userObj.name ||
        ord.customer_name ||
        "کاربر ثبت‌نامی";
      const items = ord.items || ord.order_items || ord.products || [];
      const firstItem = items[0] || {};
      const itemTitle =
        firstItem.product?.title ||
        firstItem.title ||
        ord.product_title ||
        (ord.shipping_method?.name ? `سفارش (${ord.shipping_method.name})` : "سفارش کتاب / دوره");
      const isBook =
        String(firstItem.product?.product_type?.slug || "").includes("book") ||
        String(itemTitle).includes("کتاب");
      return {
        id: ord.id,
        customer_name: fullName,
        mobile: userObj.mobile || ord.mobile || "",
        items_summary: items.length > 1 ? `${itemTitle} (+${items.length - 1} مورد دیگر)` : itemTitle,
        is_book: isBook,
        total_price: parseNumericPrice(ord.total ?? ord.total_price ?? ord.final_price ?? ord.amount),
        status: ord.status || "paid",
        payment_status: ord.payment_status || ord.status || "paid",
        date_fa: formatShortDate(ord.created_at),
      };
    });

    // ۴. کتاب‌های چاپی و محصولات/دوره‌های فروشگاه
    const catalogMix = [];
    if (booksRes.status === "fulfilled" && booksRes.value?.data) {
      const bRoot = booksRes.value.data.data || booksRes.value.data;
      const bList = Array.isArray(bRoot?.data) ? bRoot.data : Array.isArray(bRoot) ? bRoot : [];
      booksTotalCount.value = Number(bRoot?.total ?? bList.length);
      bList.slice(0, 2).forEach((b) => {
        catalogMix.push({
          key: `book-${b.id}`,
          title: b.title || "کتاب چاپی",
          is_book: true,
          price: parseNumericPrice(b.price),
        });
      });
    }

    if (productsRes.status === "fulfilled" && productsRes.value?.data) {
      const pRoot = productsRes.value.data.data || productsRes.value.data;
      const pList = Array.isArray(pRoot?.data) ? pRoot.data : Array.isArray(pRoot) ? pRoot : [];
      productsTotalCount.value = Number(pRoot?.total ?? pList.length);
      pList
        .filter((p) => !catalogMix.some((c) => c.title === p.title))
        .slice(0, 3)
        .forEach((p) => {
          catalogMix.push({
            key: `prod-${p.id}`,
            title: p.title || "دوره / محصول",
            is_book: String(p.title || "").includes("کتاب"),
            price: parseNumericPrice(p.price),
          });
        });
    }
    featuredCatalog.value = catalogMix.slice(0, 4);

    // ۵. جلسات مشاوره (نیومیت - ادغام سرور و رزروهای لوکال)
    let serverBookings = [];
    if (consultRes.status === "fulfilled" && consultRes.value?.data) {
      const cList = consultRes.value.data?.data?.data || consultRes.value.data?.data || [];
      serverBookings = Array.isArray(cList) ? cList : [];
    }
    let localBookings = [];
    try {
      const lbRes = await fetch("/__local-consultations");
      const lbJson = await lbRes.json();
      localBookings = Array.isArray(lbJson?.bookings) ? lbJson.bookings : [];
    } catch {}
    const mergedMap = new Map();
    [...localBookings, ...serverBookings].forEach((b) => {
      const key = b.tracking_code || b.id;
      if (!mergedMap.has(key)) mergedMap.set(key, b);
    });
    allBookings.value = Array.from(mergedMap.values());
    loadingConsultations.value = false;
    if (todayBookings.value.length === 0 && activeBookings.value.length > 0) {
      newmeetTab.value = "upcoming";
    }

    // ۶. پایش دانشجویان و سلامت رشد
    const rawStudents =
      learningRes.status === "fulfilled" && learningRes.value?.data
        ? learningRes.value.data.students || learningRes.value.data.data || []
        : [];
    const lEvents = localEvs.status === "fulfilled" ? localEvs.value : [];
    const students = mergeLocalStudents(rawStudents, lEvents);

    studentsStats.total = students.length;
    studentsStats.avgScore = students.length
      ? Math.round(students.reduce((a, s) => a + Number(s.growth_score || 0), 0) / students.length)
      : 0;
    studentsStats.mediaCount = students.reduce((a, s) => a + Number(s.podcast_count || 0), 0);

    let h = 0;
    let att = 0;
    let rsk = 0;
    students.forEach((s) => {
      const sc = Number(s.growth_score || 0);
      if (sc >= 65) h++;
      else if (sc >= 30) att++;
      else rsk++;
    });
    healthCounts.healthy = h;
    healthCounts.attention = att;
    healthCounts.risk = rsk;

    spotlightStudents.value = [...students]
      .sort((a, b) => Number(b.podcast_count || 0) - Number(a.podcast_count || 0) || Number(b.growth_score || 0) - Number(a.growth_score || 0))
      .slice(0, 4);
  } finally {
    loading.value = false;
    loadingConsultations.value = false;
  }
};

const quickConfirmBooking = async (bookingId) => {
  confirmingBookingId.value = bookingId;
  try {
    await axios.patch(`/consultations/bookings/${bookingId}/status`, { status: "confirmed" }).catch(() => {});
    await fetch("/__local-consultations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "status", id: bookingId, status: "confirmed" }),
    }).catch(() => {});
    const target = allBookings.value.find((b) => b.id === bookingId);
    if (target) target.status = "confirmed";
  } finally {
    confirmingBookingId.value = null;
  }
};

const openStudent360 = async (student) => {
  if (!student?.user_id) return;
  selectedStudent.value = student;
  selectedReport.value = null;
  modalOpen.value = true;
  modalLoading.value = true;
  try {
    const { data } = await axios.get(`/learning/students/${student.user_id}`);
    selectedReport.value = data;
  } catch {
    selectedReport.value = {
      student,
      courses: [],
      unified_timeline: [],
      podcast_activities: [],
      media_audit: [],
      prescribed_tasks: [],
      consultations: [],
    };
  } finally {
    modalLoading.value = false;
  }
};

const formatNum = (val) => new Intl.NumberFormat("fa-IR").format(Number(val || 0));
const formatToman = (val) => new Intl.NumberFormat("fa-IR").format(Math.round(Number(val || 0)));
const formatCompactToman = (val) => {
  const n = Number(val || 0);
  if (n >= 1000000) return `${new Intl.NumberFormat("fa-IR", { maximumFractionDigits: 1 }).format(n / 1000000)} م`;
  if (n >= 1000) return `${new Intl.NumberFormat("fa-IR").format(Math.round(n / 1000))} هـ`;
  return formatNum(n);
};

const formatShortDate = (iso) => {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleDateString("fa-IR", { month: "2-digit", day: "2-digit" });
};

const bookingStatusLabel = (st) => {
  const map = {
    confirmed: "تأیید شده",
    pending: "در انتظار تأیید",
    pending_payment: "در انتظار پرداخت",
    manual_booked: "رزرو دستی",
    blocked: "مسدود",
    cancelled: "لغو شده",
  };
  return map[st] || st || "ثبت‌شده";
};

const bookingStatusClass = (st) => {
  if (st === "confirmed" || st === "manual_booked") return "bg-success bg-opacity-10 text-success";
  if (st === "pending") return "bg-warning text-dark";
  return "bg-secondary bg-opacity-10 text-secondary";
};

const translateOrderStatus = (st) => {
  const map = {
    paid: "پرداخت‌شده",
    completed: "تکمیل‌شده",
    delivered: "تحویل‌شده",
    pending: "در انتظار پرداخت",
    processing: "در حال پردازش",
    canceled: "لغوشده",
    failed: "ناموفق",
  };
  return map[String(st || "").toLowerCase()] || "ثبت‌شده";
};

const orderStatusClass = (st) => {
  const s = String(st || "").toLowerCase();
  if (["paid", "completed", "delivered"].includes(s)) return "bg-success bg-opacity-10 text-success";
  if (["pending", "processing"].includes(s)) return "bg-warning text-dark";
  return "bg-danger bg-opacity-10 text-danger";
};

onMounted(() => {
  loadDashboard();
});
</script>

<style scoped>
.text-indigo { color: #1c1395; }
.bg-indigo { background-color: #1c1395 !important; }
.text-amber { color: #f38e1c; }
.bg-indigo-soft { background-color: rgba(28, 19, 149, 0.09); }
.ed-num { font-variant-numeric: tabular-nums; letter-spacing: 0; }
.ed-ltr { unicode-bidi: isolate; font-variant-numeric: tabular-nums; }

.ed-card {
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.035);
  transition: transform 180ms cubic-bezier(0.23, 1, 0.32, 1), box-shadow 180ms ease;
}

@media (hover: hover) and (pointer: fine) {
  .ed-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 24px rgba(15, 23, 42, 0.06);
  }
}

.ed-icon-box {
  width: 44px;
  height: 44px;
  border-radius: 13px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.ed-pressable {
  touch-action: manipulation;
  transition: transform 140ms cubic-bezier(0.23, 1, 0.32, 1), opacity 140ms ease;
}

.ed-pressable:active {
  transform: scale(0.97);
}

@media (prefers-reduced-motion: reduce) {
  .ed-card,
  .ed-pressable {
    transition: none;
    transform: none !important;
  }
}
</style>