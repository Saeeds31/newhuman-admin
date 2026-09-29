<template>
    <div class="container mt-4 bg-gray" v-if="checkPermission(['discourse_store'])">
        <h3 class=" p-2">
            <i class="bi bi-person-plus-fill"></i>
            <span>
                ایجاد مهمان جدید
            </span>
        </h3>
        <b-form @submit.prevent="submitForm">
            <b-row>
                <!-- Full Name -->
                <b-col cols="12" md="6">
                    <b-form-group label="نام کامل" label-for="full_name">
                        <b-form-input id="full_name" v-model="form.full_name" placeholder="نام کامل مهمان" />
                        <small class="text-danger" v-if="errors.full_name">{{ errors.full_name[0] }}</small>
                    </b-form-group>
                </b-col>

                <!-- Position -->
                <b-col cols="12" md="6">
                    <b-form-group label="سمت" label-for="position">
                        <b-form-input id="position" v-model="form.position" placeholder="سمت یا عنوان شغلی" />
                        <small class="text-danger" v-if="errors.position">{{ errors.position[0] }}</small>
                    </b-form-group>
                </b-col>

                <!-- Avatar -->
                <b-col cols="12" md="12">
                    <b-form-group label="تصویر پروفایل">
                        <VueFileAgent @select="imageLoaded" :maxFiles="1" accept=".jpg,.png,.webp,.jpeg" theme="grid"
                            deletable sortable />
                        <small class="text-danger" v-if="errors.avatar">{{ errors.avatar[0] }}</small>
                    </b-form-group>
                </b-col>

                <!-- Biography -->
                <b-col cols="12">
                    <b-form-group label="زندگینامه">
                        <b-form-textarea v-model="form.biography" rows="4" placeholder="زندگینامه مهمان..." />
                        <small class="text-danger" v-if="errors.biography">{{ errors.biography[0] }}</small>
                    </b-form-group>
                </b-col>

            </b-row>

            <div class="mt-3">
                <b-button type="submit" :disabled="loading" variant="primary">
                    <i class="bi bi-save2">
                        ذخیره
                    </i>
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
import { displayError } from '@/composable/useError'
import { useAdmin } from '@/stores/modules/admin'

const store = useAdmin();
const checkPermission = store.checkPermission;
let loading = ref(false);

const form = reactive({
    full_name: '',
    position: '',
    avatar: '',
    biography: ''
})

const errors = reactive({})

function imageLoaded(files) {
    form.avatar = files[0].file
}

const submitForm = async () => {
    Object.keys(errors).forEach(key => delete errors[key])
    loading.value = true;
    try {
        const formData = new FormData()
        for (const key in form) {
            formData.append(key, form[key] ?? '')
        }

        await axios.post('/guests', formData)
        toast.success('مهمان با موفقیت ذخیره شد ✅')
        
        // ریست کردن فرم
        Object.keys(form).forEach(key => (form[key] = ''))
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