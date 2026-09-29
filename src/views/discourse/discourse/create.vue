<template>
    <div class="container mt-4 bg-gray" v-if="checkPermission(['discourse_store'])">
        <h3 class="p-2">
            <i class="bi bi-book-half"></i>
            <span>ایجاد گفتومان جدید</span>
        </h3>
        <b-form @submit.prevent="submitForm">
            <b-row>
                <!-- Title -->
                <b-col cols="12" md="6">
                    <b-form-group label="عنوان" label-for="title">
                        <b-form-input id="title" v-model="form.title" placeholder="عنوان گفتومان" />
                        <small class="text-danger" v-if="errors.title">{{ errors.title[0] }}</small>
                    </b-form-group>
                </b-col>

                <!-- Discourse With -->
                <b-col cols="12" md="6">
                    <b-form-group label="گفتگو با" label-for="discourse_with">
                        <b-form-input id="discourse_with" v-model="form.discourse_with" placeholder="عنوان گفتومان" />
                        <small class="text-danger" v-if="errors.discourse_with">{{ errors.discourse_with[0] }}</small>
                    </b-form-group>
                </b-col>

                <!-- Slug -->
                <b-col cols="12" md="6">
                    <b-form-group label="Slug" label-for="slug">
                        <b-form-input id="slug" v-model="form.slug" placeholder="slug گفتومان" />
                        <small class="text-danger" v-if="errors.slug">{{ errors.slug[0] }}</small>
                    </b-form-group>
                </b-col>

                <!-- Category -->
                <b-col cols="12" md="6">
                    <b-form-group label="دسته‌بندی" label-for="discourse_category_id">
                        <Treeselect id="discourse_category_id" :multiple="false" v-model="form.discourse_category_id"
                            :normalizer="normalizer" :options="parentOptions" placeholder="انتخاب دسته‌بندی"
                            :clearable="true" :valueConsistsOf="'ALL'" />
                        <small class="text-danger" v-if="errors.discourse_category_id">{{
                            errors.discourse_category_id[0] }}</small>
                    </b-form-group>
                </b-col>

                <!-- ==================== Guest Selection (NEW) ==================== -->
                <b-col cols="12" md="6">
                    <b-form-group label="انتخاب مهمان" label-for="guest_id">
                        <multiselect
                            v-model="selectedGuest"
                            @search-change="loadGuests"
                            placeholder="جستجوی مهمان..."
                            open-direction="bottom"
                            :options="guestOptions"
                            label="label"
                            track-by="id"
                            :searchable="true"
                            :multiple="false"
                            :close-on-select="true"
                            :show-labels="false"
                            :internal-search="false"
                            :loading="isSearchingGuests"
                        >
                            <template slot="noOptions">جستجو کنید</template>
                            <template slot="noResult">
                                <span v-if="isSearchingGuests">در حال جستجو...</span>
                                <span v-else>موردی یافت نشد</span>
                            </template>
                        </multiselect>
                        <small class="text-danger" v-if="errors.guest_id">{{ errors.guest_id[0] }}</small>
                    </b-form-group>
                </b-col>

                <!-- Video -->
                <b-col cols="12" md="6">
                    <b-form-group label="ادرس ویدیو" label-for="video">
                        <b-form-input id="video" v-model="form.video" />
                        <small class="text-danger" v-if="errors.video">{{ errors.video[0] }}</small>
                    </b-form-group>
                </b-col>

                <!-- ==================== Subjects (NEW) ==================== -->
                <b-col cols="12">
                    <b-form-group label="موضوعات گفتگو">
                        <div class="subjects-input-group">
                            <b-form-input
                                v-model="newSubject"
                                placeholder="موضوع را وارد کنید..."
                                @keydown.enter.prevent="addSubject"
                            />
                            <b-button variant="success" @click="addSubject" :disabled="!newSubject.trim()">
                                <i class="bi bi-plus-lg"></i>
                            </b-button>
                        </div>

                        <!-- نمایش موضوعات اضافه شده -->
                        <div v-if="subjects.length" class="subjects-list mt-2">
                            <span
                                v-for="(subject, index) in subjects"
                                :key="index"
                                class="subject-badge"
                            >
                                {{ subject }}
                                <i class="bi bi-x-circle-fill ms-1" @click="removeSubject(index)"></i>
                            </span>
                        </div>
                        <small class="text-muted d-block mt-1" v-else>
                            هنوز موضوعی اضافه نشده است
                        </small>

                        <small class="text-danger" v-if="errors.subjects">{{ errors.subjects[0] }}</small>
                    </b-form-group>
                </b-col>

                <!-- Image -->
                <b-col cols="12" md="12">
                    <b-form-group label="تصویر (URL)">
                        <VueFileAgent @select="imageLoaded" :maxFiles="1" accept=".jpg,.png,.webp" theme="grid"
                            deletable sortable />
                        <small class="text-danger" v-if="errors.main_image">{{ errors.main_image[0] }}</small>
                    </b-form-group>
                </b-col>

                <!-- Short Description -->
                <b-col cols="12">
                    <b-form-group label="توضیح کوتاه">
                        <b-form-textarea v-model="form.short_description" rows="2" />
                        <small class="text-danger" v-if="errors.short_description">{{ errors.short_description[0]
                        }}</small>
                    </b-form-group>
                </b-col>

                <!-- Description (Editor) -->
                <b-col cols="12">
                    <b-form-group label="توضیحات کامل">
                        <Editor v-model="form.description" />
                        <small class="text-danger" v-if="errors.description">{{ errors.description[0] }}</small>
                    </b-form-group>
                </b-col>

            </b-row>

            <div class="mt-3">
                <b-button type="submit" :disabled="loading" variant="primary">
                    <i class="bi bi-save2"></i>
                    <span class="mx-2">ذخیره</span>
                </b-button>
            </div>
        </b-form>
    </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import axios from 'axios'
import { toast } from 'vue3-toastify'
import 'vue3-toastify/dist/index.css'
import { BForm, BFormGroup, BFormInput, BFormTextarea, BButton, BRow, BCol } from 'bootstrap-vue-3'
import Treeselect from 'vue3-treeselect'
import 'vue3-treeselect/dist/vue3-treeselect.css'
import Multiselect from 'vue-multiselect'
import 'vue-multiselect/dist/vue-multiselect.css'
import Editor from '@/components/shared/editor.vue'
import { displayError } from '@/composable/useError'
import { useAdmin } from '@/stores/modules/admin'

const store = useAdmin();
const checkPermission = store.checkPermission;
let loading = ref(false);

// ==================== فرم اصلی ====================
const form = reactive({
    title: '',
    video: '',
    slug: '',
    discourse_with: '',
    short_description: '',
    description: '',
    main_image: '',
    discourse_category_id: '',
    guest_id: null,
    subjects: '' // در نهایت به صورت رشته با # join میشه
})

const errors = reactive({})

// ==================== Subjects (موضوعات) ====================
const subjects = ref([]);
const newSubject = ref('');

function addSubject() {
    const value = newSubject.value.trim();
    if (!value) return;
    if (subjects.value.includes(value)) {
        toast.warning('این موضوع قبلاً اضافه شده است');
        return;
    }
    subjects.value.push(value);
    newSubject.value = '';
}

function removeSubject(index) {
    subjects.value.splice(index, 1);
}

// ==================== Guest Search (مهمان) ====================
const selectedGuest = ref(null);
const guestOptions = ref([]);
const isSearchingGuests = ref(false);
let guestAbortController = null;

const loadGuests = async (searchQuery) => {
    // کنسل کردن درخواست قبلی
    if (guestAbortController) {
        guestAbortController.abort();
    }
    guestAbortController = new AbortController();

    isSearchingGuests.value = true;

    try {
        const { data } = await axios.get('/guests', {
            params: {
                search: searchQuery ?? '',
                for_select: 1
            },
            signal: guestAbortController.signal
        });

        guestOptions.value = data.data.map(g => ({
            id: g.id,
            label: `${g.full_name}${g.position ? ' - ' + g.position : ''}`
        }));
    } catch (error) {
        if (axios.isCancel(error)) {
            console.log('درخواست قبلی کنسل شد');
        } else {
            toast.error('خطا در جستجوی مهمانان');
        }
    } finally {
        isSearchingGuests.value = false;
    }
}

// ==================== Category ====================
const normalizer = (node) => {
    return {
        id: node.id,
        label: node.title,
        children: node.children
    }
}

const parentOptions = ref([]);
function getParentOption() {
    axios.get("/discourse-categories").then((res) => {
        parentOptions.value = res.data.data
    })
}
getParentOption()

// ==================== Image ====================
function imageLoaded(files) {
    form.main_image = files[0].file
}

// ==================== Submit ====================
const submitForm = async () => {
    Object.keys(errors).forEach(key => delete errors[key])

    // بررسی اینکه حداقل یک موضوع اضافه شده
    if (!subjects.value.length) {
        toast.error('حداقل یک موضوع اضافه کنید');
        return;
    }

    loading.value = true;
    try {
        // join subjects با #
        form.subjects = subjects.value.join('#');
        form.guest_id = selectedGuest.value ? selectedGuest.value.id : '';

        const formData = new FormData()
        for (const key in form) {
            formData.append(key, form[key] ?? '')
        }

        await axios.post('/discourse', formData)
        toast.success('گفتومان با موفقیت ذخیره شد ✅')

        // ریست فرم
        Object.keys(form).forEach(key => (form[key] = ''))
        subjects.value = []
        selectedGuest.value = null

    } catch (err) {
        if (err.response && err.response.status === 422) {
            Object.assign(errors, err.response.data.errors)
            displayError(err.response.data.errors)
        } else {
            toast.error('خطا در ارسال اطلاعات ❌')
        }
    } finally {
        loading.value = false;
    }
}
</script>

<style scoped>
/* ===== Subjects ===== */
.subjects-input-group {
    display: flex;
    gap: 8px;
    align-items: center;
}

.subjects-input-group .form-control {
    flex: 1;
}

.subjects-list {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
}

.subject-badge {
    display: inline-flex;
    align-items: center;
    background: linear-gradient(135deg, #6c5ce7, #a29bfe);
    color: #fff;
    padding: 4px 10px;
    border-radius: 20px;
    font-size: 0.8rem;
    font-weight: 600;
    transition: all 0.2s ease;
}

.subject-badge i {
    cursor: pointer;
    font-size: 0.9rem;
    opacity: 0.85;
    transition: opacity 0.2s ease;
}

.subject-badge i:hover {
    opacity: 1;
}

/* ===== Multiselect ===== */
:deep(.multiselect__tags) {
    border-radius: 8px;
    border-color: #e0e0e0;
    min-height: 40px;
}

:deep(.multiselect__input) {
    padding: 4px;
}

@media (max-width: 767.98px) {
    .subjects-input-group {
        flex-direction: column;
        align-items: stretch;
    }

    .subjects-input-group .btn {
        width: 100%;
    }
}
</style>