<template>
  <div class="container py-4" v-if="checkPermission(['product_store'])">
    <div class="card">
      <div class="card-header d-flex justify-content-between align-items-center">
        <h3 class="mb-0"><i class="bi bi-book"></i> افزودن کتاب جدید</h3>
        <router-link to="/books" class="btn btn-outline-secondary btn-sm">
          <i class="bi bi-arrow-right"></i> بازگشت به لیست کتاب‌ها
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
            <!-- استپ ۱: اطلاعات اصلی کتاب -->
            <div v-if="currentStep === 0" class="step-panel">
              <div class="row">
                <div class="col-md-8 mb-3">
                  <label class="form-label">عنوان کتاب <span class="text-danger">*</span></label>
                  <input v-model="form.title" type="text" class="form-control" placeholder="مثلاً: کودک آگاه" />
                  <span v-if="errors.title" class="text-danger small">{{ errors.title[0] }}</span>
                </div>

                <div class="col-md-4 mb-3">
                  <label class="form-label">نامک (Slug انگلیسی) <span class="text-danger">*</span></label>
                  <input v-model="form.slug" type="text" class="form-control" dir="ltr" placeholder="koodake-agah" />
                  <span v-if="errors.slug" class="text-danger small">{{ errors.slug[0] }}</span>
                </div>

                <div class="col-md-4 mb-3">
                  <label class="form-label fw-bold">نوع نسخه کتاب <span class="text-danger">*</span></label>
                  <select v-model="bookMeta.format" class="form-control" @change="onFormatChange">
                    <option value="printed">نسخه چاپی (نیازمند ارسال پستی)</option>
                    <option value="pdf">نسخه دیجیتال (فایل PDF — بدون نیاز به پست)</option>
                  </select>
                </div>

                <div class="col-md-4 mb-3">
                  <label class="form-label">زیرعنوان کتاب (Subtitle)</label>
                  <input
                    v-model="bookMeta.subtitle"
                    type="text"
                    class="form-control"
                    placeholder="مثلاً: راهنمای بازخلق تربیت در عصر هوش مصنوعی"
                  />
                </div>

                <div class="col-md-4 mb-3">
                  <label class="form-label">برچسب روی کارت (Badge)</label>
                  <input
                    v-model="bookMeta.badge"
                    type="text"
                    class="form-control"
                    placeholder="مثلاً: نسخه چاپی / نسخه PDF"
                  />
                </div>

                <div class="col-md-6 mb-3">
                  <label class="form-label">وضعیت انتشار</label>
                  <select v-model="form.status" class="form-control">
                    <option value="published">منتشر شده</option>
                    <option value="draft">پیش‌نویس</option>
                    <option value="unpublished">منتشر نشده</option>
                  </select>
                </div>

                <div class="col-md-6 mb-3">
                  <label class="form-label">ترتیب نمایش</label>
                  <input v-model.number="form.sort_order" type="number" class="form-control" min="0" />
                </div>

                <div class="col-md-12 mb-3">
                  <label class="form-label">خلاصه کوتاه کتاب (نمایش در کارت و بالای صفحه)</label>
                  <textarea v-model="bookMeta.summary" class="form-control" rows="2"></textarea>
                </div>

                <div class="col-md-12 mb-3">
                  <label class="form-label">معرفی کامل کتاب</label>
                  <Editor v-model="form.description" />
                  <span v-if="errors.description" class="text-danger small">{{ errors.description[0] }}</span>
                </div>
              </div>
            </div>

            <!-- استپ ۲: شناسنامه نشر و ویژگی‌های فیزیکی -->
            <div v-if="currentStep === 1" class="step-panel">
              <div class="row">
                <div class="col-md-4 mb-3">
                  <label class="form-label">نویسنده</label>
                  <input v-model="bookMeta.author" type="text" class="form-control" />
                </div>

                <div class="col-md-4 mb-3">
                  <label class="form-label">ناشر</label>
                  <input v-model="bookMeta.publisher" type="text" class="form-control" />
                </div>

                <div class="col-md-4 mb-3">
                  <label class="form-label">شابک (ISBN)</label>
                  <input v-model="bookMeta.isbn" type="text" class="form-control" dir="ltr" placeholder="978-622-..." />
                </div>

                <div class="col-md-3 mb-3">
                  <label class="form-label">تعداد صفحات</label>
                  <input v-model.number="bookMeta.pages" type="number" class="form-control" min="1" />
                </div>

                <div class="col-md-3 mb-3">
                  <label class="form-label">تعداد فصل‌ها</label>
                  <input v-model.number="bookMeta.chapters" type="number" class="form-control" min="1" />
                </div>

                <div class="col-md-3 mb-3">
                  <label class="form-label">سال انتشار</label>
                  <input v-model="bookMeta.publish_year" type="text" class="form-control" placeholder="۱۴۰۴" />
                </div>

                <div class="col-md-3 mb-3">
                  <label class="form-label">نوبت چاپ / ویرایش</label>
                  <input v-model="bookMeta.edition" type="text" class="form-control" placeholder="چاپ اول" />
                </div>

                <div class="col-md-6 mb-3" v-if="bookMeta.format !== 'pdf'">
                  <label class="form-label">نوع جلد و قطع</label>
                  <input
                    v-model="bookMeta.cover_type"
                    type="text"
                    class="form-control"
                    placeholder="مثلاً: شومیز سلفون مخملی (قطع رقعی)"
                  />
                </div>

                <div :class="bookMeta.format !== 'pdf' ? 'col-md-6 mb-3' : 'col-md-12 mb-3'">
                  <label class="form-label">دسته‌بندی کتاب</label>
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

            <!-- استپ ۳: سرفصل‌های کتاب و دستاوردها -->
            <div v-if="currentStep === 2" class="step-panel">
              <div class="row">
                <div class="col-12 mb-4">
                  <label class="form-label fw-bold">دستاوردها و نکات کلیدی کتاب</label>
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
                  <ul class="list-group" v-if="bookMeta.highlights.length">
                    <li
                      v-for="(item, idx) in bookMeta.highlights"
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
                    <label class="form-label fw-bold mb-0">فهرست سرفصل‌ها و بخش‌های کتاب</label>
                    <button type="button" class="btn btn-sm btn-primary" @click="addTocItem">
                      <i class="bi bi-plus-circle"></i> افزودن سرفصل
                    </button>
                  </div>

                  <div v-for="(toc, idx) in bookMeta.toc" :key="idx" class="card mb-2 border">
                    <div class="card-body p-3">
                      <div class="row g-2 align-items-center">
                        <div class="col-md-3">
                          <input
                            v-model="toc.chapter"
                            type="text"
                            class="form-control form-control-sm"
                            placeholder="شماره فصل (مثلاً: فصل ۱ تا ۵)"
                          />
                        </div>
                        <div class="col-md-4">
                          <input
                            v-model="toc.title"
                            type="text"
                            class="form-control form-control-sm"
                            placeholder="عنوان سرفصل"
                          />
                        </div>
                        <div class="col-md-4">
                          <input
                            v-model="toc.description"
                            type="text"
                            class="form-control form-control-sm"
                            placeholder="توضیح کوتاه محتوای فصل"
                          />
                        </div>
                        <div class="col-md-1 text-end">
                          <button type="button" class="btn btn-sm btn-danger" @click="removeTocItem(idx)">
                            <i class="bi bi-trash3"></i>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- استپ ۴: قیمت، تخفیف و موجودی -->
            <div v-if="currentStep === 3" class="step-panel">
              <div class="row">
                <div class="col-md-12 mb-3">
                  <div class="form-check form-switch">
                    <input v-model="form.is_free" type="checkbox" class="form-check-input" id="book_is_free" />
                    <label class="form-check-label fw-bold" for="book_is_free">
                      این کتاب به صورت رایگان ارائه می‌شود
                    </label>
                  </div>
                </div>

                <template v-if="!form.is_free">
                  <div class="col-md-4 mb-3">
                    <label class="form-label">قیمت اصلی (تومان)</label>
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
                    <label class="form-label">قیمت نهایی پس از تخفیف</label>
                    <input :value="numberFormat(finalPrice) + ' تومان'" type="text" class="form-control bg-light" disabled />
                  </div>
                </template>

                <div class="col-md-6 mb-3" v-if="bookMeta.format !== 'pdf'">
                  <label class="form-label">موجودی انبار (تعداد جلد)</label>
                  <input v-model.number="form.stock" type="number" class="form-control" min="0" />
                </div>

                <div class="col-md-6 mb-3">
                  <label class="form-label">کد محصول / انبار (SKU)</label>
                  <input v-model="form.sku" type="text" class="form-control" dir="ltr" placeholder="BOOK-001" />
                </div>
              </div>
            </div>

            <!-- استپ ۵: تصویر جلد، فایل PDF و سئو -->
            <div v-if="currentStep === 4" class="step-panel">
              <div class="row">
                <div class="col-12 mb-3">
                  <label class="form-label fw-bold">تصویر جلد کتاب (تصویر اول به عنوان جلد اصلی نمایش داده می‌شود)</label>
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

                <div class="col-md-6 mb-3" v-if="bookMeta.format === 'pdf'">
                  <label class="form-label fw-bold text-primary">لینک فایل کامل کتاب (PDF) برای خریداران</label>
                  <input
                    v-model="bookMeta.pdf_url"
                    type="text"
                    class="form-control"
                    dir="ltr"
                    placeholder="آدرس فایل کامل PDF از بخش مدیریت فایل‌ها"
                  />
                </div>

                <div class="col-md-6 mb-3">
                  <label class="form-label">لینک فایل نمونه رایگان PDF (اختیاری)</label>
                  <input
                    v-model="samplePdfPath"
                    type="text"
                    class="form-control"
                    dir="ltr"
                    placeholder="آدرس فایل نمونه PDF از بخش مدیریت فایل‌ها"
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
            <router-link to="/books" class="btn btn-outline-danger me-2">انصراف</router-link>
            <button v-if="currentStep < steps.length - 1" class="btn btn-primary" @click="currentStep++">
              مرحله بعدی <i class="bi bi-arrow-left"></i>
            </button>
            <button v-else class="btn btn-success" :disabled="loading" @click="submitForm">
              <i class="bi bi-check2-circle"></i> ذخیره و ثبت کتاب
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
  { label: 'اطلاعات کتاب', icon: 'bi-book' },
  { label: 'شناسنامه نشر', icon: 'bi-journal-bookmark' },
  { label: 'سرفصل‌ها و نکات', icon: 'bi-list-check' },
  { label: 'قیمت و موجودی', icon: 'bi-coin' },
  { label: 'جلد و سئو', icon: 'bi-image' },
];

const categoryOptions = ref([]);
const errors = ref({});
const uploadedImages = ref([]);
const samplePdfPath = ref('');
const newHighlight = ref('');

const bookMeta = ref({
  format: 'printed', // printed | pdf
  pdf_url: '',
  subtitle: '',
  author: 'دکتر احسان امیریان',
  publisher: 'انتشارات نیوهیومن',
  publish_year: '۱۴۰۴',
  edition: 'چاپ اول',
  pages: null,
  chapters: null,
  isbn: '',
  cover_type: 'شومیز سلفون مخملی (قطع رقعی)',
  badge: 'نسخه چاپی',
  summary: '',
  highlights: [],
  toc: [{ chapter: 'فصل اول', title: '', description: '' }],
});

const form = ref({
  product_type_id: '',
  title: '',
  slug: '',
  description: '',
  status: 'published',
  product_kind: 'simple',
  price: 0,
  discount_value: null,
  discount_type: '',
  is_free: false,
  stock: 50,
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
  if (bookMeta.value.format === 'pdf') {
    if (!bookMeta.value.badge || bookMeta.value.badge === 'نسخه چاپی') {
      bookMeta.value.badge = 'نسخه دیجیتال (PDF)';
    }
    form.value.stock = 9999;
  } else {
    if (!bookMeta.value.badge || bookMeta.value.badge === 'نسخه دیجیتال (PDF)') {
      bookMeta.value.badge = 'نسخه چاپی';
    }
  }
}

function numberFormat(value) {
  return new Intl.NumberFormat('fa-IR').format(value || 0);
}

function addHighlight() {
  const val = newHighlight.value.trim();
  if (!val) return;
  bookMeta.value.highlights.push(val);
  newHighlight.value = '';
}

function removeHighlight(index) {
  bookMeta.value.highlights.splice(index, 1);
}

function addTocItem() {
  bookMeta.value.toc.push({
    chapter: `فصل ${bookMeta.value.toc.length + 1}`,
    title: '',
    description: '',
  });
}

function removeTocItem(index) {
  bookMeta.value.toc.splice(index, 1);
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

async function ensureBookProductType() {
  try {
    const { data } = await axios.get('/product-types');
    const types = data.data?.data || data.data || [];
    const found = types.find((t) => t.slug === 'printed-book');
    if (found) {
      form.value.product_type_id = found.id;
      return;
    }
    const created = await axios.post('/product-types', {
      name: 'کتاب چاپی',
      slug: 'printed-book',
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
      await ensureBookProductType();
    }

    const cleanedMeta = {
      ...bookMeta.value,
      toc: bookMeta.value.toc.filter((t) => t.title && t.title.trim() !== ''),
    };

    const formData = new FormData();
    formData.append('product_type_id', form.value.product_type_id);
    formData.append('title', form.value.title);
    formData.append('slug', form.value.slug);
    formData.append('description', form.value.description || '');
    formData.append('status', form.value.status);
    formData.append('product_kind', 'simple');
    formData.append('show_in_front', 1);
    formData.append('sort_order', form.value.sort_order || 0);

    formData.append('price', form.value.is_free ? 0 : form.value.price || 0);
    formData.append('discount_value', form.value.discount_value || '');
    formData.append('discount_type', form.value.discount_type || '');
    formData.append('is_free', form.value.is_free ? 1 : 0);
    formData.append('stock', form.value.stock ?? 0);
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

    let fileIdx = 0;
    if (samplePdfPath.value.trim()) {
      formData.append(`product_files[${fileIdx}][title]`, 'نسخه نمونه کتاب (PDF)');
      formData.append(`product_files[${fileIdx}][path]`, samplePdfPath.value.trim());
      formData.append(`product_files[${fileIdx}][is_free]`, 1);
      formData.append(`product_files[${fileIdx}][sort_order]`, 0);
      formData.append(`product_files[${fileIdx}][chapter_title]`, 'فایل نمونه');
      formData.append(`product_files[${fileIdx}][chapter_sort_order]`, 0);
      fileIdx++;
    }

    if (bookMeta.value.format === 'pdf' && bookMeta.value.pdf_url.trim()) {
      formData.append(`product_files[${fileIdx}][title]`, 'فایل کامل کتاب (PDF)');
      formData.append(`product_files[${fileIdx}][path]`, bookMeta.value.pdf_url.trim());
      formData.append(`product_files[${fileIdx}][is_free]`, form.value.is_free ? 1 : 0);
      formData.append(`product_files[${fileIdx}][sort_order]`, 1);
      formData.append(`product_files[${fileIdx}][chapter_title]`, 'نسخه دیجیتال کتاب');
      formData.append(`product_files[${fileIdx}][chapter_sort_order]`, 1);
    }

    await axios.post('/products', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });

    toast.success('کتاب جدید با موفقیت ثبت شد!');
    router.push('/books');
  } catch (e) {
    if (e.response?.data?.errors) {
      errors.value = e.response.data.errors;
      currentStep.value = 0;
    }
    toast.error('خطا در ذخیره کتاب');
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  ensureBookProductType();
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