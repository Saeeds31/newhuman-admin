<template>
  <div class="container py-4" v-if="checkPermission(['product_store'])">
    <div class="card">
      <div class="card-header d-flex justify-content-between align-items-center">
        <h3 class="mb-0"><i class="bi bi-broadcast"></i> افزودن وبینار یا سمینار جدید</h3>
        <router-link to="/webinars" class="btn btn-outline-secondary btn-sm">
          <i class="bi bi-arrow-right"></i> بازگشت به لیست رویدادها
        </router-link>
      </div>

      <div class="card-body">
        <div class="steps-wrapper">
          <div class="steps-header">
            <div
              v-for="(step, index) in steps"
              :key="index"
              class="step-item"
              :class="{ active: currentStep === index, completed: currentStep > index }"
            >
              <div class="step-circle" @click="currentStep = index">
                <i :class="step.icon"></i>
              </div>
              <div class="step-label">{{ step.label }}</div>
            </div>
          </div>

          <div class="step-content">
            <!-- استپ ۱: اطلاعات پایه رویداد -->
            <div v-if="currentStep === 0" class="step-panel">
              <div class="row">
                <div class="col-md-8 mb-3">
                  <label class="form-label">عنوان وبینار یا سمینار <span class="text-danger">*</span></label>
                  <input v-model="form.title" type="text" class="form-control" placeholder="مثلاً: وبینار تخصصی فرزندپروری در عصر هوش مصنوعی" />
                  <span v-if="errors.title" class="text-danger small">{{ errors.title[0] }}</span>
                </div>

                <div class="col-md-4 mb-3">
                  <label class="form-label">نامک (Slug انگلیسی) <span class="text-danger">*</span></label>
                  <input v-model="form.slug" type="text" class="form-control" dir="ltr" placeholder="ai-parenting-webinar" />
                  <span v-if="errors.slug" class="text-danger small">{{ errors.slug[0] }}</span>
                </div>

                <div class="col-md-4 mb-3">
                  <label class="form-label fw-bold">نوع برگزاری رویداد <span class="text-danger">*</span></label>
                  <select v-model="form.child_type" class="form-control" @change="onFormatChange">
                    <option value="online">وبینار آنلاین (پخش زنده اینترنتی)</option>
                    <option value="in_person">سمینار حضوری (برگزاری در سالن / همایش)</option>
                  </select>
                </div>

                <div class="col-md-4 mb-3">
                  <label class="form-label">زیرعنوان (Subtitle)</label>
                  <input v-model="eventMeta.subtitle" type="text" class="form-control" placeholder="توضیح کوتاه زیر عنوان اصلی" />
                </div>

                <div class="col-md-4 mb-3">
                  <label class="form-label">برچسب روی کارت (Badge)</label>
                  <input v-model="eventMeta.badge" type="text" class="form-control" placeholder="مثلاً: وبینار زنده / ظرفیت محدود" />
                </div>

                <div class="col-md-4 mb-3">
                  <label class="form-label">سخنران / مدرس</label>
                  <input v-model="eventMeta.instructor_name" type="text" class="form-control" />
                </div>

                <div class="col-md-4 mb-3">
                  <label class="form-label">وضعیت انتشار</label>
                  <select v-model="form.status" class="form-control">
                    <option value="published">منتشر شده</option>
                    <option value="draft">پیش‌نویس</option>
                    <option value="unpublished">منتشر نشده</option>
                  </select>
                </div>

                <div class="col-md-4 mb-3">
                  <label class="form-label">ترتیب نمایش</label>
                  <input v-model.number="form.sort_order" type="number" class="form-control" min="0" />
                </div>

                <div class="col-md-12 mb-3">
                  <label class="form-label">خلاصه کوتاه رویداد (نمایش در کارت و بالای صفحه)</label>
                  <textarea v-model="eventMeta.summary" class="form-control" rows="2"></textarea>
                </div>

                <div class="col-md-12 mb-3">
                  <label class="form-label">معرفی کامل وبینار / سمینار</label>
                  <Editor v-model="form.description" />
                  <span v-if="errors.description" class="text-danger small">{{ errors.description[0] }}</span>
                </div>
              </div>
            </div>

            <!-- استپ ۲: زمان‌بندی و محل/لینک برگزاری -->
            <div v-if="currentStep === 1" class="step-panel">
              <div class="row">
                <div class="col-md-4 mb-3">
                  <label class="form-label fw-bold">تاریخ و ساعت شروع <span class="text-danger">*</span></label>
                  <date-picker
                    v-model="form.start_date"
                    type="datetime"
                    display-format="jYYYY/jMM/jDD HH:mm"
                    format="YYYY-MM-DD HH:mm:ss"
                  />
                </div>

                <div class="col-md-4 mb-3">
                  <label class="form-label">تاریخ و ساعت پایان</label>
                  <date-picker
                    v-model="form.end_date"
                    type="datetime"
                    display-format="jYYYY/jMM/jDD HH:mm"
                    format="YYYY-MM-DD HH:mm:ss"
                  />
                </div>

                <div class="col-md-4 mb-3">
                  <label class="form-label">مهلت ثبت‌نام</label>
                  <date-picker
                    v-model="form.registration_deadline"
                    type="datetime"
                    display-format="jYYYY/jMM/jDD HH:mm"
                    format="YYYY-MM-DD HH:mm:ss"
                  />
                </div>

                <div class="col-md-6 mb-3">
                  <label class="form-label">متن خوانا زمان برگزاری (نمایش در کارت)</label>
                  <input v-model="eventMeta.event_time_text" type="text" class="form-control" placeholder="مثلاً: پنج‌شنبه ۲۰ آذر - ساعت ۱۸ تا ۲۰" />
                </div>

                <div class="col-md-6 mb-3">
                  <label class="form-label">مدت زمان رویداد</label>
                  <input v-model="eventMeta.duration_text" type="text" class="form-control" placeholder="مثلاً: ۲ ساعت آموزش زنده + پرسش و پاسخ" />
                </div>

                <!-- فیلدهای اختصاصی وبینار آنلاین -->
                <template v-if="form.child_type === 'online'">
                  <div class="col-md-4 mb-3">
                    <label class="form-label">پلتفرم برگزاری</label>
                    <input v-model="eventMeta.platform" type="text" class="form-control" placeholder="مثلاً: اسکای‌روم / گوگل میت / زوم" />
                  </div>

                  <div class="col-md-5 mb-3">
                    <label class="form-label fw-bold text-primary">لینک ورود به اتاق آنلاین (فقط برای خریداران)</label>
                    <input v-model="form.meeting_link" type="text" class="form-control" dir="ltr" placeholder="https://www.skyroom.online/ch/..." />
                  </div>

                  <div class="col-md-3 mb-3">
                    <label class="form-label">رمز ورود / کد اتاق (اختیاری)</label>
                    <input v-model="eventMeta.join_password" type="text" class="form-control" dir="ltr" placeholder="1234" />
                  </div>
                </template>

                <!-- فیلدهای اختصاصی سمینار حضوری -->
                <template v-else>
                  <div class="col-md-4 mb-3">
                    <label class="form-label fw-bold">شهر برگزاری <span class="text-danger">*</span></label>
                    <input v-model="eventMeta.city" type="text" class="form-control" placeholder="مثلاً: تهران / گرگان" />
                  </div>

                  <div class="col-md-4 mb-3">
                    <label class="form-label fw-bold">نام سالن / مرکز همایش</label>
                    <input v-model="eventMeta.venue_name" type="text" class="form-control" placeholder="مثلاً: سالن همایش‌های بین‌المللی..." />
                  </div>

                  <div class="col-md-4 mb-3">
                    <label class="form-label">لینک نقشه (Google Map / نشان / بلد)</label>
                    <input v-model="eventMeta.map_url" type="text" class="form-control" dir="ltr" placeholder="https://maps.google.com/..." />
                  </div>

                  <div class="col-12 mb-3">
                    <label class="form-label fw-bold">نشانی دقیق محل برگزاری</label>
                    <textarea v-model="form.location" class="form-control" rows="2" placeholder="آدرس کامل محل برگزاری سمینار..."></textarea>
                  </div>
                </template>

                <div class="col-12 mb-3">
                  <label class="form-label">دسته‌بندی رویداد</label>
                  <Treeselect
                    v-model="form.categories"
                    :multiple="true"
                    :options="categoryOptions"
                    :normalizer="normalizer"
                    placeholder="دسته‌بندی را انتخاب کنید"
                  />
                </div>
              </div>
            </div>

            <!-- استپ ۳: سرفصل‌ها و دستاوردها -->
            <div v-if="currentStep === 2" class="step-panel">
              <div class="row">
                <div class="col-12 mb-4">
                  <label class="form-label fw-bold">دستاوردها و نکات کلیدی شرکت در این رویداد</label>
                  <div class="input-group mb-2">
                    <input
                      v-model="newHighlight"
                      type="text"
                      class="form-control"
                      placeholder="یک دستاورد یا نکته کلیدی بنویسید و Enter بزنید..."
                      @keydown.enter.prevent="addHighlight"
                    />
                    <button type="button" class="btn btn-success" @click="addHighlight">
                      <i class="bi bi-plus"></i> افزودن
                    </button>
                  </div>
                  <ul class="list-group" v-if="eventMeta.highlights.length">
                    <li
                      v-for="(item, idx) in eventMeta.highlights"
                      :key="idx"
                      class="list-group-item d-flex justify-content-between align-items-center"
                    >
                      <span>{{ item }}</span>
                      <button type="button" class="btn btn-sm btn-outline-danger" @click="removeHighlight(idx)">
                        <i class="bi bi-trash3"></i>
                      </button>
                    </li>
                  </ul>
                </div>

                <div class="col-12">
                  <div class="d-flex justify-content-between align-items-center mb-2">
                    <label class="form-label fw-bold mb-0">سرفصل‌ها و زمان‌بندی بخش‌های رویداد</label>
                    <button type="button" class="btn btn-sm btn-primary" @click="addAgendaItem">
                      <i class="bi bi-plus-circle"></i> افزودن بخش
                    </button>
                  </div>

                  <div v-for="(item, idx) in eventMeta.toc" :key="idx" class="card mb-2 border">
                    <div class="card-body p-3">
                      <div class="row g-2 align-items-center">
                        <div class="col-md-3">
                          <input v-model="item.chapter" type="text" class="form-control form-control-sm" placeholder="بخش / ساعت (مثلاً: بخش اول)" />
                        </div>
                        <div class="col-md-4">
                          <input v-model="item.title" type="text" class="form-control form-control-sm" placeholder="عنوان سرفصل" />
                        </div>
                        <div class="col-md-4">
                          <input v-model="item.description" type="text" class="form-control form-control-sm" placeholder="توضیح کوتاه" />
                        </div>
                        <div class="col-md-1 text-end">
                          <button type="button" class="btn btn-sm btn-danger" @click="removeAgendaItem(idx)">
                            <i class="bi bi-trash3"></i>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- استپ ۴: قیمت‌گذاری و ظرفیت -->
            <div v-if="currentStep === 3" class="step-panel">
              <div class="row">
                <div class="col-md-12 mb-3">
                  <div class="form-check form-switch">
                    <input v-model="form.is_free" type="checkbox" class="form-check-input" id="event_is_free" />
                    <label class="form-check-label fw-bold" for="event_is_free">
                      ثبت‌نام در این وبینار / سمینار رایگان است
                    </label>
                  </div>
                </div>

                <template v-if="!form.is_free">
                  <div class="col-md-4 mb-3">
                    <label class="form-label">هزینه ثبت‌نام اصلی (تومان)</label>
                    <input v-model.number="form.price" type="number" class="form-control" min="0" />
                  </div>

                  <div class="col-md-4 mb-3">
                    <label class="form-label">نوع تخفیف</label>
                    <select v-model="form.discount_type" class="form-control">
                      <option value="">بدون تخفیف</option>
                      <option value="fixed">مبلغ ثابت (تومان)</option>
                      <option value="percent">درصدی (%)</option>
                    </select>
                  </div>

                  <div class="col-md-4 mb-3">
                    <label class="form-label">مقدار تخفیف</label>
                    <input v-model.number="form.discount_value" type="number" class="form-control" min="0" />
                  </div>

                  <div class="col-md-6 mb-3">
                    <label class="form-label">مبلغ نهایی پس از تخفیف</label>
                    <input :value="numberFormat(finalPrice) + ' تومان'" type="text" class="form-control bg-light" disabled />
                  </div>
                </template>

                <div class="col-md-6 mb-3">
                  <label class="form-label fw-bold">ظرفیت کل شرکت‌کنندگان (تعداد صندلی / نفر)</label>
                  <input
                    v-model.number="form.max_attendees"
                    type="number"
                    class="form-control"
                    min="1"
                    placeholder="خالی بگذارید اگر ظرفیت نامحدود است"
                  />
                  <small class="text-muted">با تکمیل این ظرفیت، دکمه ثبت‌نام به‌صورت خودکار بسته می‌شود.</small>
                </div>

                <div class="col-md-6 mb-3">
                  <label class="form-label">کد رویداد (SKU)</label>
                  <input v-model="form.sku" type="text" class="form-control" dir="ltr" placeholder="EVENT-001" />
                </div>
              </div>
            </div>

            <!-- استپ ۵: پوستر، فایل بازپخش و سئو -->
            <div v-if="currentStep === 4" class="step-panel">
              <div class="row">
                <div class="col-12 mb-3">
                  <label class="form-label fw-bold">پوستر / تصویر شاخص وبینار یا سمینار</label>
                  <VueFileAgent @select="imagesLoaded" :maxFiles="5" accept="image/*" theme="grid" deletable />
                </div>

                <div class="col-12 mb-4" v-if="uploadedImages.length > 0">
                  <div class="row">
                    <div class="col-md-3 mb-2" v-for="(img, index) in uploadedImages" :key="index">
                      <div class="position-relative border rounded p-1">
                        <img :src="img.url" class="img-fluid rounded" style="height: 180px; width: 100%; object-fit: cover;" />
                        <button
                          type="button"
                          class="btn btn-sm btn-danger position-absolute top-0 end-0 m-1"
                          @click="removeImage(index)"
                        >
                          <i class="bi bi-x"></i>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <div class="col-md-6 mb-3">
                  <label class="form-label fw-bold text-primary">لینک فایل بازپخش / جزوه (اختیاری - فقط برای شرکت‌کنندگان)</label>
                  <input
                    v-model="eventMeta.replay_url"
                    type="text"
                    class="form-control"
                    dir="ltr"
                    placeholder="لینک ویدیوی ضبط‌شده یا جزوه PDF"
                  />
                </div>

                <div class="col-md-6 mb-3">
                  <label class="form-label">عنوان سئو (Meta Title)</label>
                  <input v-model="form.meta_title" type="text" class="form-control" />
                </div>

                <div class="col-12 mb-3">
                  <label class="form-label">توضیحات سئو (Meta Description)</label>
                  <textarea v-model="form.meta_description" class="form-control" rows="2"></textarea>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- دکمه‌های ناوبری -->
        <div class="d-flex justify-content-between mt-4">
          <button class="btn btn-secondary" @click="currentStep--" :disabled="currentStep === 0">
            <i class="bi bi-arrow-right"></i> مرحله قبلی
          </button>
          <div>
            <router-link to="/webinars" class="btn btn-outline-danger me-2">انصراف</router-link>
            <button v-if="currentStep < steps.length - 1" class="btn btn-primary" @click="currentStep++">
              مرحله بعدی <i class="bi bi-arrow-left"></i>
            </button>
            <button v-else class="btn btn-success" :disabled="loading" @click="submitForm">
              <i class="bi bi-check2-circle"></i> ذخیره و ثبت رویداد
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import axios from 'axios';
import { toast } from 'vue3-toastify';
import { useRouter } from 'vue-router';
import { useAdmin } from '@/stores/modules/admin';
import Treeselect from 'vue3-treeselect';
import 'vue3-treeselect/dist/vue3-treeselect.css';
import Editor from '@/components/shared/editor.vue';

const store = useAdmin();
const checkPermission = store.checkPermission;
const router = useRouter();

const loading = ref(false);
const currentStep = ref(0);
const steps = [
  { label: 'اطلاعات رویداد', icon: 'bi-broadcast' },
  { label: 'زمان و مکان / لینک', icon: 'bi-calendar-event' },
  { label: 'سرفصل‌ها و نکات', icon: 'bi-list-check' },
  { label: 'قیمت و ظرفیت', icon: 'bi-ticket-perforated' },
  { label: 'پوستر و سئو', icon: 'bi-image' },
];

const categoryOptions = ref([]);
const errors = ref({});
const uploadedImages = ref([]);
const newHighlight = ref('');

const eventMeta = ref({
  event_format: 'online', // online | in_person
  subtitle: '',
  badge: 'وبینار آنلاین',
  instructor_name: 'دکتر احسان امیریان',
  summary: '',
  event_time_text: '',
  duration_text: '',
  platform: 'اسکای‌روم',
  join_password: '',
  city: '',
  venue_name: '',
  map_url: '',
  replay_url: '',
  highlights: [],
  toc: [{ chapter: 'بخش اول', title: '', description: '' }],
});

const form = ref({
  product_type_id: '',
  title: '',
  slug: '',
  description: '',
  status: 'published',
  product_kind: 'simple',
  child_type: 'online',
  start_date: '',
  end_date: '',
  registration_deadline: '',
  meeting_link: '',
  location: '',
  max_attendees: null,
  price: 0,
  discount_value: null,
  discount_type: '',
  is_free: false,
  stock: 9999,
  sku: '',
  sort_order: 0,
  meta_title: '',
  meta_description: '',
  categories: [],
});

const normalizer = (node) => ({ id: node.id, label: node.title, children: node.all_children });

const finalPrice = computed(() => {
  if (form.value.is_free) return 0;
  let price = form.value.price || 0;
  if (form.value.discount_value && form.value.discount_value > 0) {
    if (form.value.discount_type === 'percent') {
      price = price - (price * form.value.discount_value) / 100;
    } else {
      price = price - form.value.discount_value;
    }
    return Math.max(0, price);
  }
  return price;
});

function onFormatChange() {
  eventMeta.value.event_format = form.value.child_type;
  if (form.value.child_type === 'in_person') {
    if (!eventMeta.value.badge || eventMeta.value.badge === 'وبینار آنلاین') {
      eventMeta.value.badge = 'سمینار حضوری';
    }
  } else {
    if (!eventMeta.value.badge || eventMeta.value.badge === 'سمینار حضوری') {
      eventMeta.value.badge = 'وبینار آنلاین';
    }
  }
}

function numberFormat(value) {
  return new Intl.NumberFormat('fa-IR').format(value || 0);
}

function addHighlight() {
  const val = newHighlight.value.trim();
  if (!val) return;
  eventMeta.value.highlights.push(val);
  newHighlight.value = '';
}

function removeHighlight(index) {
  eventMeta.value.highlights.splice(index, 1);
}

function addAgendaItem() {
  eventMeta.value.toc.push({
    chapter: `بخش ${eventMeta.value.toc.length + 1}`,
    title: '',
    description: '',
  });
}

function removeAgendaItem(index) {
  eventMeta.value.toc.splice(index, 1);
}

function imagesLoaded(files) {
  for (const file of files) {
    const reader = new FileReader();
    reader.onload = (e) => {
      uploadedImages.value.push({ file: file.file, url: e.target.result });
    };
    reader.readAsDataURL(file.file);
  }
}

function removeImage(index) {
  uploadedImages.value.splice(index, 1);
}

async function ensureWebinarProductType() {
  try {
    const { data } = await axios.get('/product-types');
    const types = data.data?.data || data.data || [];
    const found = types.find((t) => t.slug === 'webinar');
    if (found) {
      form.value.product_type_id = found.id;
      return;
    }
    const created = await axios.post('/product-types', {
      name: 'وبینار و سمینار',
      slug: 'webinar',
      is_active: true,
    });
    form.value.product_type_id = created.data.data.id;
  } catch (err) {
    console.error(err);
  }
}

async function loadCategories() {
  try {
    const { data } = await axios.get('/categories');
    categoryOptions.value = data.data;
  } catch (err) {
    console.error(err);
  }
}

async function submitForm() {
  errors.value = {};
  loading.value = true;

  try {
    if (!form.value.product_type_id) {
      await ensureWebinarProductType();
    }

    const cleanedMeta = {
      ...eventMeta.value,
      event_format: form.value.child_type,
      toc: eventMeta.value.toc.filter((t) => t.title && t.title.trim() !== ''),
    };

    const formData = new FormData();
    formData.append('product_type_id', form.value.product_type_id);
    formData.append('title', form.value.title);
    formData.append('slug', form.value.slug);
    formData.append('description', form.value.description || '');
    formData.append('status', form.value.status);
    formData.append('product_kind', 'simple');
    formData.append('child_type', form.value.child_type);
    formData.append('show_in_front', 1);
    formData.append('sort_order', form.value.sort_order || 0);

    if (form.value.start_date) formData.append('start_date', form.value.start_date);
    if (form.value.end_date) formData.append('end_date', form.value.end_date);
    if (form.value.registration_deadline) formData.append('registration_deadline', form.value.registration_deadline);
    if (form.value.meeting_link) formData.append('meeting_link', form.value.meeting_link);
    if (form.value.location) formData.append('location', form.value.location);
    if (form.value.max_attendees) formData.append('max_attendees', form.value.max_attendees);

    formData.append('price', form.value.is_free ? 0 : form.value.price || 0);
    formData.append('discount_value', form.value.discount_value || '');
    formData.append('discount_type', form.value.discount_type || '');
    formData.append('is_free', form.value.is_free ? 1 : 0);
    formData.append('stock', form.value.max_attendees || 9999);
    formData.append('sku', form.value.sku || '');
    formData.append('meta_title', form.value.meta_title || '');
    formData.append('meta_description', form.value.meta_description || '');
    formData.append('categories', JSON.stringify(form.value.categories));
    formData.append('book_meta', JSON.stringify(cleanedMeta));

    if (uploadedImages.value.length > 0) {
      for (const img of uploadedImages.value) {
        formData.append('images[]', img.file);
      }
    }

    await axios.post('/products', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });

    toast.success('وبینار / سمینار جدید با موفقیت ثبت شد!');
    router.push('/webinars');
  } catch (e) {
    if (e.response?.data?.errors) {
      errors.value = e.response.data.errors;
      currentStep.value = 0;
    }
    toast.error('خطا در ذخیره وبینار / سمینار');
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  ensureWebinarProductType();
  loadCategories();
});
</script>

<style scoped>
.steps-wrapper {
  background: #f8f9fa;
  border-radius: 8px;
  padding: 20px;
}
.steps-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  position: relative;
}
.steps-header::before {
  content: '';
  position: absolute;
  top: 22px;
  left: 40px;
  right: 40px;
  height: 3px;
  background: #dee2e6;
  z-index: 1;
}
.step-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  z-index: 2;
}
.step-circle {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: #dee2e6;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}
.step-item.active .step-circle {
  background: #0d6efd;
  color: white;
}
.step-item.completed .step-circle {
  background: #198754;
  color: white;
}
.step-label {
  margin-top: 6px;
  font-size: 12px;
  font-weight: 600;
}
.step-content {
  background: white;
  border-radius: 8px;
  padding: 20px;
}
</style>