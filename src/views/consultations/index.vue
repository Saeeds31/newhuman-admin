<template>
  <div class="consultations-admin p-3 p-md-4" dir="rtl">
    <!-- هدر صفحه و دکمه‌های اقدام سریع -->
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
      <div>
        <h4 class="fw-bold mb-1">مدیریت رزرو جلسات مشاوره (نیومیت)</h4>
        <p class="text-muted small mb-0">
          تعریف برنامه هفتگی و تاریخ‌های مشخص، مبلغ بیعانه (تومان)، مسدودسازی نوبت و لیست رزروها
        </p>
      </div>
      <div class="d-flex flex-wrap gap-2">
        <button type="button" class="btn btn-warning fw-semibold nm-pressable" @click="openManualModal">
          <i class="bi bi-calendar-plus ms-1"></i>
          مسدودسازی / ثبت نوبت دستی
        </button>
        <button type="button" class="btn btn-primary fw-semibold nm-pressable" :disabled="savingSettings" @click="saveSettings">
          <span v-if="savingSettings" class="spinner-border spinner-border-sm ms-1"></span>
          <i v-else class="bi bi-check2-circle ms-1"></i>
          ذخیره تنظیمات و برنامه زمان‌بندی
        </button>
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
            class="form-control nm-num"
            placeholder="مثلاً 500000"
          />
          <small class="text-muted d-block mt-1 nm-num">
            مبلغ نمایشی: <strong>{{ formatToman(settings.deposit_amount) }} تومان</strong>
          </small>
        </div>

        <div class="col-md-4">
          <label class="form-label fw-semibold">مدت زمان هر جلسه (دقیقه)</label>
          <select v-model.number="settings.slot_duration_minutes" class="form-select nm-num">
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
            class="form-control nm-num"
          />
        </div>
      </div>
    </b-card>

    <!-- سازنده پویا برنامه هفتگی و تاریخ‌های مشخص -->
    <div class="nm-builder-card card shadow-sm border-0 mb-4">
      <div class="card-header bg-white border-bottom py-3 px-3 px-md-4">
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2">
          <div>
            <div class="d-flex flex-wrap align-items-center gap-2">
              <span class="nm-header-dot"></span>
              <h6 class="fw-bold mb-0">طراحی برنامه زمان‌بندی جلسات</h6>
              <span class="badge rounded-pill bg-primary bg-opacity-10 text-primary nm-num">
                {{ activeDaysCount }} روز هفتگی • {{ datedSchedules.length }} تاریخ مشخص
              </span>
            </div>
            <p class="text-muted small mb-0 mt-1">
              می‌توانید هم <strong>برنامه هفتگی ثابت</strong> تعریف کنید و هم <strong>تاریخ دقیق شمسی</strong> (مثلاً شنبه ۱۴۰۵/۰۲/۱۲) بسازید.
            </p>
          </div>

          <div class="d-flex flex-wrap align-items-center gap-2">
            <!-- سوییچ بین برنامه هفتگی و تاریخ مشخص -->
            <div class="btn-group btn-group-sm" role="group">
              <button
                type="button"
                class="btn nm-pressable"
                :class="scheduleMode === 'weekly' ? 'btn-primary' : 'btn-outline-primary'"
                @click="scheduleMode = 'weekly'"
              >
                <i class="bi bi-arrow-repeat ms-1"></i>
                برنامه هفتگی ({{ weeklySchedules.length }})
              </button>
              <button
                type="button"
                class="btn nm-pressable"
                :class="scheduleMode === 'dated' ? 'btn-primary' : 'btn-outline-primary'"
                @click="scheduleMode = 'dated'"
              >
                <i class="bi bi-calendar-date ms-1"></i>
                تاریخ‌های مشخص ({{ datedSchedules.length }})
              </button>
            </div>

            <button
              v-if="schedules.length > 0"
              type="button"
              class="btn btn-sm btn-outline-danger rounded-pill px-3 nm-pressable"
              @click="clearAllSchedules"
            >
              <i class="bi bi-trash3 ms-1"></i>
              پاک‌سازی همه
            </button>
          </div>
        </div>

        <!-- نوار انتخاب سریع روزهای هفته (فقط در حالت برنامه هفتگی) -->
        <div v-if="scheduleMode === 'weekly'" class="nm-day-pills mt-3" role="group" aria-label="انتخاب روزهای هفته">
          <button
            v-for="(dayName, dayIdx) in dayNames"
            :key="dayIdx"
            type="button"
            class="nm-day-pill nm-pressable"
            :class="{
              'is-selected': selectedDay === dayIdx,
              'has-shifts': getDaySchedules(dayIdx).length > 0,
              'has-active': getDayActiveCount(dayIdx) > 0,
            }"
            @click="selectOrToggleDay(dayIdx)"
          >
            <span class="nm-day-name">{{ dayName }}</span>
            <span class="nm-day-badge nm-num">
              <template v-if="getDaySchedules(dayIdx).length === 0">تعطیل</template>
              <template v-else>{{ getDaySchedules(dayIdx).length }} شیفت</template>
            </span>
          </button>
        </div>
      </div>

      <!-- بخش ۱: حالت برنامه هفتگی (شنبه تا جمعه) -->
      <div v-if="scheduleMode === 'weekly'" class="card-body p-3 p-md-4 bg-light bg-opacity-50">
        <div class="nm-day-workspace bg-white rounded-4 border p-3 p-md-4">
          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 pb-3 mb-3 border-bottom">
            <div class="d-flex align-items-center gap-2">
              <span class="nm-selected-day-title fw-bold fs-6">{{ dayNames[selectedDay] }}</span>
              <span
                class="badge rounded-pill nm-num"
                :class="getDayActiveCount(selectedDay) > 0 ? 'bg-success bg-opacity-10 text-success' : 'bg-secondary bg-opacity-10 text-secondary'"
              >
                {{ getDayActiveCount(selectedDay) > 0 ? `${getDaySlotsCount(selectedDay)} نوبت قابل رزرو` : 'بدون شیفت فعال' }}
              </span>
            </div>

            <div class="d-flex flex-wrap align-items-center gap-2">
              <button
                v-if="currentDaySchedules.length > 0"
                type="button"
                class="btn btn-sm btn-outline-secondary rounded-pill px-3 nm-pressable"
                @click="copyDayToRange(selectedDay, [0, 1, 2, 3, 4])"
              >
                <i class="bi bi-copy ms-1"></i>
                کپی به شنبه تا چهارشنبه
              </button>
              <button
                v-if="currentDaySchedules.length > 0"
                type="button"
                class="btn btn-sm btn-outline-secondary rounded-pill px-3 nm-pressable"
                @click="copyDayToRange(selectedDay, [0, 1, 2, 3, 4, 5, 6])"
              >
                <i class="bi bi-calendar-range ms-1"></i>
                کپی به کل هفته
              </button>
              <button
                type="button"
                class="btn btn-sm btn-primary rounded-pill px-3 nm-pressable"
                @click="addShiftToDay(selectedDay)"
              >
                <i class="bi bi-plus-lg ms-1"></i>
                افزودن شیفت جدید
              </button>
            </div>
          </div>

          <div v-if="currentDaySchedules.length === 0" class="text-center py-4 text-muted">
            <p class="small mb-2">برای <strong>{{ dayNames[selectedDay] }}</strong> شیفتی تعریف نشده است (این روز تعطیل است).</p>
            <div class="d-flex justify-content-center gap-2">
              <button type="button" class="btn btn-sm btn-outline-primary rounded-pill px-3 nm-pressable" @click="addShiftToDay(selectedDay, 'morning')">
                + شیفت صبح
              </button>
              <button type="button" class="btn btn-sm btn-outline-dark rounded-pill px-3 nm-pressable" @click="addShiftToDay(selectedDay, 'afternoon')">
                + شیفت عصر
              </button>
            </div>
          </div>

          <div v-else class="nm-shift-list">
            <div
              v-for="item in currentDaySchedules"
              :key="item._uid"
              class="nm-shift-row rounded-3 border p-3"
              :class="{ 'is-disabled': !item.sch.is_active }"
            >
              <div class="row g-2 align-items-end">
                <div class="col-6 col-md-2">
                  <label class="nm-mini-label">شیفت</label>
                  <select v-model="item.sch.shift" class="form-select form-select-sm" @change="onShiftTypeChange(item.sch)">
                    <option value="morning">☀️ شیفت صبح</option>
                    <option value="afternoon">🌙 شیفت عصر</option>
                  </select>
                </div>

                <div class="col-6 col-md-2">
                  <label class="nm-mini-label">ساعت شروع</label>
                  <input v-model="item.sch.start_time" type="time" class="form-control form-control-sm nm-num" dir="ltr" />
                </div>

                <div class="col-6 col-md-2">
                  <label class="nm-mini-label">ساعت پایان</label>
                  <input v-model="item.sch.end_time" type="time" class="form-control form-control-sm nm-num" dir="ltr" />
                </div>

                <div class="col-6 col-md-3">
                  <label class="nm-mini-label">نوع جلسه</label>
                  <select v-model="item.sch.session_type" class="form-select form-select-sm">
                    <option value="both">آنلاین و حضوری</option>
                    <option value="online">فقط آنلاین</option>
                    <option value="offline">فقط حضوری</option>
                  </select>
                </div>

                <div class="col-12 col-md-3 d-flex align-items-center justify-content-between justify-content-md-end gap-2 mt-2 mt-md-0">
                  <span
                    class="badge rounded-pill nm-num"
                    :class="calcShiftSlots(item.sch) > 0 ? 'bg-info bg-opacity-10 text-dark' : 'bg-danger bg-opacity-10 text-danger'"
                  >
                    {{ calcShiftSlots(item.sch) > 0 ? `${calcShiftSlots(item.sch)} نوبت` : 'ساعت نامعتبر' }}
                  </span>

                  <label class="nm-toggle-wrap mb-0">
                    <input v-model="item.sch.is_active" type="checkbox" class="nm-toggle-input" />
                    <span class="nm-toggle-track"></span>
                    <span class="small fw-semibold" :class="item.sch.is_active ? 'text-success' : 'text-muted'">
                      {{ item.sch.is_active ? 'فعال' : 'غیرفعال' }}
                    </span>
                  </label>

                  <button
                    type="button"
                    class="btn btn-sm btn-outline-danger border-0 rounded-circle nm-icon-btn nm-pressable"
                    title="حذف این شیفت"
                    @click="removeSchedule(item.globalIndex)"
                  >
                    <i class="bi bi-x-lg"></i>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div class="nm-week-summary mt-3 pt-3 border-top d-flex flex-wrap gap-2">
            <button
              v-for="(dName, dIdx) in dayNames"
              :key="`sum-${dIdx}`"
              type="button"
              class="nm-summary-chip nm-pressable"
              :class="{ 'is-current': selectedDay === dIdx, 'is-active': getDayActiveCount(dIdx) > 0 }"
              @click="selectedDay = dIdx"
            >
              <span class="fw-bold">{{ dName }}:</span>
              <span v-if="getDaySchedules(dIdx).length === 0" class="text-muted">تعطیل</span>
              <span v-else class="nm-num">{{ formatDaySummary(dIdx) }}</span>
            </button>
          </div>
        </div>
      </div>

      <!-- بخش ۲: حالت تاریخ‌های مشخص (مثلاً شنبه ۱۴۰۵/۰۲/۱۲) -->
      <div v-else class="card-body p-3 p-md-4 bg-light bg-opacity-50">
        <div class="bg-white rounded-4 border p-3 p-md-4">
          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 pb-3 mb-3 border-bottom">
            <div>
              <h6 class="fw-bold mb-0">تعریف تاریخ و ساعت مشخص (مثلاً شنبه ۱۴۰۵/۰۲/۱۲)</h6>
              <small class="text-muted">با انتخاب تاریخ شمسی، روز هفته به‌صورت خودکار تشخیص داده می‌شود.</small>
            </div>
            <button type="button" class="btn btn-sm btn-primary rounded-pill px-3 nm-pressable" @click="addDatedSchedule">
              <i class="bi bi-plus-lg ms-1"></i>
              افزودن تاریخ و شیفت جدید
            </button>
          </div>

          <div v-if="datedSchedules.length === 0" class="text-center py-4 text-muted">
            <i class="bi bi-calendar2-plus fs-2 text-primary d-block mb-2"></i>
            <p class="small mb-3">هنوز تاریخ مشخصی تعریف نشده است. می‌توانید یک تاریخ دقیق (مثلاً ۱۴۰۵/۰۲/۱۲) به تقویم اضافه کنید.</p>
            <button type="button" class="btn btn-sm btn-primary rounded-pill px-3 nm-pressable" @click="addDatedSchedule">
              + تعریف اولین تاریخ مشخص
            </button>
          </div>

          <div v-else class="nm-shift-list">
            <div
              v-for="item in datedSchedules"
              :key="item._uid"
              class="nm-shift-row rounded-3 border p-3"
              :class="{ 'is-disabled': !item.sch.is_active }"
            >
              <div class="row g-2 align-items-end">
                <!-- انتخاب تاریخ شمسی با تشخیص خودکار روز هفته -->
                <div class="col-12 col-md-3">
                  <label class="nm-mini-label d-flex justify-content-between">
                    <span>تاریخ شمسی</span>
                    <span class="text-primary fw-bold">{{ dayNames[item.sch.day_of_week] }}</span>
                  </label>
                  <date-picker
                    v-model="item.sch.specific_date"
                    display-format="jYYYY/jMM/jDD"
                    format="YYYY-MM-DD"
                    placeholder="انتخاب تاریخ (مثلاً 1405/02/12)"
                    @change="onSpecificDateChange(item.sch)"
                  />
                </div>

                <!-- شیفت صبح / عصر -->
                <div class="col-6 col-md-2">
                  <label class="nm-mini-label">شیفت</label>
                  <select v-model="item.sch.shift" class="form-select form-select-sm" @change="onShiftTypeChange(item.sch)">
                    <option value="morning">☀️ شیفت صبح</option>
                    <option value="afternoon">🌙 شیفت عصر</option>
                  </select>
                </div>

                <!-- ساعت شروع -->
                <div class="col-6 col-md-2">
                  <label class="nm-mini-label">ساعت شروع</label>
                  <input v-model="item.sch.start_time" type="time" class="form-control form-control-sm nm-num" dir="ltr" />
                </div>

                <!-- ساعت پایان -->
                <div class="col-6 col-md-2">
                  <label class="nm-mini-label">ساعت پایان</label>
                  <input v-model="item.sch.end_time" type="time" class="form-control form-control-sm nm-num" dir="ltr" />
                </div>

                <!-- نوع جلسه -->
                <div class="col-6 col-md-3">
                  <label class="nm-mini-label">نوع جلسه</label>
                  <select v-model="item.sch.session_type" class="form-select form-select-sm">
                    <option value="both">آنلاین و حضوری</option>
                    <option value="online">فقط آنلاین</option>
                    <option value="offline">فقط حضوری</option>
                  </select>
                </div>

                <!-- نوار وضعیت، تعداد نوبت و حذف -->
                <div class="col-12 d-flex align-items-center justify-content-between pt-2 mt-2 border-top">
                  <div class="small text-muted nm-num">
                    برنامه روز: <strong class="text-dark">{{ dayNames[item.sch.day_of_week] }} {{ item.sch.specific_date_jalali || '' }}</strong>
                    ({{ item.sch.shift === 'morning' ? 'صبح' : 'عصر' }} {{ item.sch.start_time }} تا {{ item.sch.end_time }})
                  </div>

                  <div class="d-flex align-items-center gap-2">
                    <span
                      class="badge rounded-pill nm-num"
                      :class="calcShiftSlots(item.sch) > 0 ? 'bg-info bg-opacity-10 text-dark' : 'bg-danger bg-opacity-10 text-danger'"
                    >
                      {{ calcShiftSlots(item.sch) > 0 ? `${calcShiftSlots(item.sch)} نوبت` : 'ساعت نامعتبر' }}
                    </span>

                    <label class="nm-toggle-wrap mb-0">
                      <input v-model="item.sch.is_active" type="checkbox" class="nm-toggle-input" />
                      <span class="nm-toggle-track"></span>
                      <span class="small fw-semibold" :class="item.sch.is_active ? 'text-success' : 'text-muted'">
                        {{ item.sch.is_active ? 'فعال' : 'غیرفعال' }}
                      </span>
                    </label>

                    <button
                      type="button"
                      class="btn btn-sm btn-outline-danger border-0 rounded-circle nm-icon-btn nm-pressable"
                      title="حذف این تاریخ"
                      @click="removeSchedule(item.globalIndex)"
                    >
                      <i class="bi bi-x-lg"></i>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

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
              <td class="fw-semibold text-nowrap nm-num">{{ item.tracking_code }}</td>
              <td>
                <div class="fw-semibold">{{ item.full_name }}</div>
                <small v-if="item.description" class="text-muted d-block">{{ item.description }}</small>
              </td>
              <td dir="ltr" class="text-end nm-num">{{ item.phone }}</td>
              <td>{{ item.topic }}</td>
              <td>
                <span class="badge" :class="item.session_type === 'online' ? 'bg-primary' : 'bg-success'">
                  {{ item.session_type === 'online' ? 'آنلاین' : 'حضوری' }}
                </span>
              </td>
              <td class="text-nowrap nm-num">
                <div>{{ item.booking_date_jalali }}</div>
                <small class="text-muted">ساعت {{ item.booking_time }}</small>
              </td>
              <td class="fw-bold text-nowrap nm-num">{{ formatToman(item.deposit_amount) }}</td>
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
            class="form-control nm-num"
            placeholder="1405-09-10"
            @change="syncGregorianFromJalali"
          />
        </div>

        <div class="col-md-6">
          <label class="form-label fw-semibold">تاریخ میلادی مرتبط</label>
          <input v-model="manualForm.booking_date_gregorian" type="date" class="form-control nm-num" />
        </div>

        <div class="col-md-6">
          <label class="form-label fw-semibold">ساعت نوبت</label>
          <input v-model="manualForm.booking_time" type="time" class="form-control nm-num" />
        </div>

        <div class="col-md-6">
          <label class="form-label fw-semibold">مبلغ بیعانه دریافتی (تومان)</label>
          <input v-model.number="manualForm.deposit_amount" type="number" min="0" step="10000" class="form-control nm-num" />
        </div>

        <div class="col-md-6">
          <label class="form-label fw-semibold">نام مراجع (اختیاری)</label>
          <input v-model="manualForm.full_name" type="text" class="form-control" placeholder="مثلاً علی رضایی" />
        </div>

        <div class="col-md-6">
          <label class="form-label fw-semibold">شماره تماس (اختیاری)</label>
          <input v-model="manualForm.phone" type="text" dir="ltr" class="form-control nm-num" placeholder="0912..." />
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
import { ref, reactive, computed, onMounted } from "vue";
import axios from "axios";
import { BCard, BButton, BAlert, BModal } from "bootstrap-vue-3";

const dayNames = ["شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنج‌شنبه", "جمعه"];
let uidCounter = 1;
const nextUid = () => `sch-${uidCounter++}`;

const settings = reactive({
  deposit_amount: 500000,
  slot_duration_minutes: 30,
  advance_days: 14,
});

const scheduleMode = ref("weekly");
const selectedDay = ref(0);
const schedules = ref([]);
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

const getJalaliPartsFromDate = (dateObj) => {
  const parts = new Intl.DateTimeFormat("en-US-u-ca-persian", {
    timeZone: "Asia/Tehran",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(dateObj);
  const y = parts.find((p) => p.type === "year")?.value || "1405";
  const m = parts.find((p) => p.type === "month")?.value || "01";
  const d = parts.find((p) => p.type === "day")?.value || "01";
  return `${y}/${m}/${d}`;
};

const getTodayJalaliTehran = () => getJalaliPartsFromDate(new Date()).replace(/\//g, "-");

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

const calcShiftSlots = (sch) => {
  if (!sch?.start_time || !sch?.end_time) return 0;
  const [sh, sm] = String(sch.start_time).split(":").map(Number);
  const [eh, em] = String(sch.end_time).split(":").map(Number);
  if ([sh, sm, eh, em].some(Number.isNaN)) return 0;
  const diff = (eh * 60 + em) - (sh * 60 + sm);
  const dur = Math.max(5, Number(settings.slot_duration_minutes || 30));
  return diff >= dur ? Math.floor(diff / dur) : 0;
};

const weeklySchedules = computed(() =>
  schedules.value
    .map((sch, globalIndex) => ({ sch, globalIndex, _uid: sch._uid || `w-${globalIndex}` }))
    .filter((entry) => !entry.sch.specific_date)
);

const datedSchedules = computed(() =>
  schedules.value
    .map((sch, globalIndex) => ({ sch, globalIndex, _uid: sch._uid || `d-${globalIndex}` }))
    .filter((entry) => Boolean(entry.sch.specific_date))
);

const getDaySchedules = (dayIdx) => {
  return weeklySchedules.value.filter((entry) => Number(entry.sch.day_of_week) === Number(dayIdx));
};

const currentDaySchedules = computed(() => getDaySchedules(selectedDay.value));

const getDayActiveCount = (dayIdx) =>
  getDaySchedules(dayIdx).filter((e) => e.sch.is_active && calcShiftSlots(e.sch) > 0).length;

const getDaySlotsCount = (dayIdx) =>
  getDaySchedules(dayIdx)
    .filter((e) => e.sch.is_active)
    .reduce((sum, e) => sum + calcShiftSlots(e.sch), 0);

const activeDaysCount = computed(() =>
  [0, 1, 2, 3, 4, 5, 6].filter((d) => getDayActiveCount(d) > 0).length
);

const formatDaySummary = (dayIdx) => {
  const list = getDaySchedules(dayIdx).filter((e) => e.sch.is_active);
  if (list.length === 0) return "غیرفعال";
  return list
    .map((e) => `${e.sch.shift === "morning" ? "صبح" : "عصر"} (${e.sch.start_time}-${e.sch.end_time})`)
    .join(" | ");
};

const selectOrToggleDay = (dayIdx) => {
  selectedDay.value = dayIdx;
  if (getDaySchedules(dayIdx).length === 0) {
    addShiftToDay(dayIdx, "morning");
  }
};

const addShiftToDay = (dayIdx, preferredShift = null) => {
  selectedDay.value = dayIdx;
  const existing = getDaySchedules(dayIdx);
  const hasMorning = existing.some((e) => e.sch.shift === "morning");
  const shift = preferredShift || (hasMorning ? "afternoon" : "morning");
  schedules.value.push({
    _uid: nextUid(),
    day_of_week: dayIdx,
    specific_date: null,
    specific_date_jalali: null,
    shift,
    start_time: shift === "morning" ? "08:30" : "16:00",
    end_time: shift === "morning" ? "12:00" : "19:30",
    session_type: "both",
    is_active: true,
  });
};

const onSpecificDateChange = (sch) => {
  if (!sch.specific_date) return;
  const iso = String(sch.specific_date).slice(0, 10);
  const d = new Date(`${iso}T12:00:00`);
  if (!Number.isNaN(d.getTime())) {
    sch.day_of_week = (d.getDay() + 1) % 7;
    sch.specific_date_jalali = getJalaliPartsFromDate(d);
  }
};

const addDatedSchedule = () => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const iso = tomorrow.toISOString().slice(0, 10);
  const item = {
    _uid: nextUid(),
    day_of_week: (tomorrow.getDay() + 1) % 7,
    specific_date: iso,
    specific_date_jalali: getJalaliPartsFromDate(tomorrow),
    shift: "morning",
    start_time: "08:30",
    end_time: "12:00",
    session_type: "both",
    is_active: true,
  };
  schedules.value.push(item);
  scheduleMode.value = "dated";
};

const onShiftTypeChange = (sch) => {
  if (sch.shift === "morning" && sch.start_time >= "13:00") {
    sch.start_time = "08:30";
    sch.end_time = "12:00";
  } else if (sch.shift === "afternoon" && sch.start_time < "13:00") {
    sch.start_time = "16:00";
    sch.end_time = "19:30";
  }
};

const removeSchedule = (globalIndex) => {
  schedules.value.splice(globalIndex, 1);
};

const clearAllSchedules = () => {
  schedules.value = [];
};

const copyDayToRange = (sourceDayIdx, targetDays) => {
  const sourceItems = getDaySchedules(sourceDayIdx).map((e) => e.sch);
  if (sourceItems.length === 0) return;

  const targetSet = new Set(targetDays.filter((d) => d !== sourceDayIdx));
  schedules.value = schedules.value.filter((s) => Boolean(s.specific_date) || !targetSet.has(Number(s.day_of_week)));

  targetSet.forEach((targetDay) => {
    sourceItems.forEach((src) => {
      schedules.value.push({
        _uid: nextUid(),
        day_of_week: targetDay,
        specific_date: null,
        specific_date_jalali: null,
        shift: src.shift,
        start_time: src.start_time,
        end_time: src.end_time,
        session_type: src.session_type,
        is_active: Boolean(src.is_active),
      });
    });
  });

  alertType.value = "info";
  alertMessage.value = `برنامه ${dayNames[sourceDayIdx]} با موفقیت به روزهای انتخاب‌شده کپی شد. برای ثبت نهایی، دکمه «ذخیره تنظیمات» را بزنید.`;
};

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
    const { data } = await axios.get("/consultations/settings");
    if (data?.data?.settings) {
      settings.deposit_amount = Number(data.data.settings.deposit_amount ?? 500000);
      settings.slot_duration_minutes = Number(data.data.settings.slot_duration_minutes ?? 30);
      settings.advance_days = Number(data.data.settings.advance_days ?? 14);
    }
    if (Array.isArray(data?.data?.schedules)) {
      schedules.value = data.data.schedules.map((s) => {
        const specDate = s.specific_date ? String(s.specific_date).slice(0, 10) : null;
        return {
          ...s,
          _uid: nextUid(),
          day_of_week: Number(s.day_of_week ?? 0),
          specific_date: specDate,
          specific_date_jalali: s.specific_date_jalali || (specDate ? getJalaliPartsFromDate(new Date(`${specDate}T12:00:00`)) : null),
          is_active: Boolean(s.is_active),
        };
      });
      const firstActive = schedules.value.find((s) => !s.specific_date && s.is_active);
      if (firstActive) selectedDay.value = firstActive.day_of_week;
    }
  } catch {
    // در صورت عدم اتصال مستقیم از آرایه خالی شروع می‌شود
  }
};

const saveSettings = async () => {
  savingSettings.value = true;
  try {
    const payloadSchedules = schedules.value.map((s) => ({
      day_of_week: Number(s.day_of_week ?? 0),
      specific_date: s.specific_date ? String(s.specific_date).slice(0, 10) : null,
      specific_date_jalali: s.specific_date_jalali || null,
      shift: s.shift,
      start_time: s.start_time,
      end_time: s.end_time,
      session_type: s.session_type || "both",
      is_active: Boolean(s.is_active),
    }));

    await axios.put("/consultations/settings", {
      ...settings,
      schedules: payloadSchedules,
    });
    alertType.value = "success";
    alertMessage.value = "تنظیمات بیعانه، برنامه هفتگی و تاریخ‌های مشخص با موفقیت ذخیره شد.";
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
    const { data } = await axios.get("/consultations/bookings", {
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
    await axios.post("/consultations/manual-slot", { ...manualForm });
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
    await axios.patch(`/consultations/bookings/${id}/status`, { status });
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

<style scoped>
.consultations-admin {
  --ease-out: cubic-bezier(0.23, 1, 0.32, 1);
  letter-spacing: 0;
}

.nm-num {
  font-variant-numeric: tabular-nums;
}

.nm-pressable {
  transition: transform 160ms var(--ease-out), background-color 150ms ease, border-color 150ms ease, box-shadow 150ms ease;
}

.nm-pressable:active {
  transform: scale(0.97);
}

.nm-header-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background-color: #0d6efd;
  display: inline-block;
}

.nm-day-pills {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 8px;
}

@media (max-width: 991.98px) {
  .nm-day-pills {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

@media (max-width: 575.98px) {
  .nm-day-pills {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.nm-day-pill {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  padding: 10px 8px;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  background: #f8fafc;
  color: #334155;
  cursor: pointer;
}

.nm-day-pill.has-shifts {
  background: #ffffff;
  border-color: #cbd5e1;
}

.nm-day-pill.has-active .nm-day-badge {
  color: #0f766e;
  background: #ccfbf1;
}

.nm-day-pill.is-selected {
  background: #0d6efd;
  border-color: #0d6efd;
  color: #ffffff;
  box-shadow: 0 6px 16px -6px rgba(13, 110, 253, 0.55);
}

.nm-day-pill.is-selected .nm-day-badge {
  background: rgba(255, 255, 255, 0.2);
  color: #ffffff;
}

.nm-day-name {
  font-weight: 700;
  font-size: 0.9rem;
}

.nm-day-badge {
  font-size: 0.72rem;
  padding: 2px 8px;
  border-radius: 999px;
  background: #e2e8f0;
  color: #475569;
  font-weight: 600;
}

.nm-shift-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.nm-shift-row {
  background: #f8fafc;
  border-color: #e2e8f0 !important;
  transition: opacity 180ms var(--ease-out), background-color 180ms ease;
}

.nm-shift-row.is-disabled {
  opacity: 0.62;
  background: #f1f5f9;
}

.nm-mini-label {
  display: block;
  font-size: 0.75rem;
  font-weight: 600;
  color: #64748b;
  margin-bottom: 4px;
}

.nm-icon-btn {
  width: 30px;
  height: 30px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
}

/* سوئیچ اختصاصی RTL بدون هم‌پوشانی با متن */
.nm-toggle-wrap {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  cursor: pointer;
  user-select: none;
}

.nm-toggle-input {
  position: absolute;
  opacity: 0;
  width: 0;
  height: 0;
}

.nm-toggle-track {
  position: relative;
  width: 36px;
  height: 20px;
  border-radius: 999px;
  background-color: #cbd5e1;
  transition: background-color 160ms var(--ease-out);
  flex-shrink: 0;
}

.nm-toggle-track::after {
  content: "";
  position: absolute;
  top: 2px;
  inset-inline-start: 2px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #ffffff;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
  transition: transform 160ms var(--ease-out);
}

.nm-toggle-input:checked + .nm-toggle-track {
  background-color: #0d6efd;
}

.nm-toggle-input:checked + .nm-toggle-track::after {
  transform: translateX(-16px);
}

.nm-summary-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.76rem;
  padding: 5px 10px;
  border-radius: 999px;
  border: 1px solid #e2e8f0;
  background: #f8fafc;
  color: #334155;
  cursor: pointer;
}

.nm-summary-chip.is-active {
  border-color: #bae6fd;
  background: #f0f9ff;
}

.nm-summary-chip.is-current {
  border-color: #0d6efd;
  box-shadow: 0 0 0 2px rgba(13, 110, 253, 0.15);
}

@media (prefers-reduced-motion: reduce) {
  .nm-pressable,
  .nm-shift-row,
  .nm-toggle-track,
  .nm-toggle-track::after {
    transition: none;
  }
}
</style>