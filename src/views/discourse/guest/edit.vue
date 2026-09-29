<template>
  <div v-if="checkPermission(['discourse_update'])" class="container py-4">
    <b-card>
      <h5 class="mb-3">ویرایش مهمان</h5>
      <b-form @submit.prevent="handleSubmit">
        <b-row>
          <!-- Full Name -->
          <b-col cols="12" md="6">
            <b-form-group label="نام کامل" label-for="full_name">
              <b-form-input id="full_name" v-model="form.full_name" placeholder="نام کامل مهمان" />
              <small v-if="errors.full_name" class="text-danger">{{ errors.full_name[0] }}</small>
            </b-form-group>
          </b-col>

          <!-- Position -->
          <b-col cols="12" md="6">
            <b-form-group label="سمت" label-for="position">
              <b-form-input id="position" v-model="form.position" placeholder="سمت یا عنوان شغلی" />
              <small v-if="errors.position" class="text-danger">{{ errors.position[0] }}</small>
            </b-form-group>
          </b-col>

          <!-- Avatar -->
          <b-col cols="12" md="12">
            <b-form-group label="تصویر پروفایل" label-for="avatar">
              <VueFileAgent @update:raw-model-value="imageLoaded" :raw-model-value="oldImage" :maxFiles="1"
                accept=".jpg,.png,.webp,.jpeg" theme="grid" deletable sortable>
              </VueFileAgent>

              <small v-if="errors.avatar" class="text-danger">{{ errors.avatar[0] }}</small>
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
            <i class="bi bi-save2"></i>
            <span class="mx-2">
              ویرایش
              مهمان
            </span>
          </b-button>
        </div>
      </b-form>
    </b-card>
  </div>
</template>

<script setup>
import { reactive, ref, onMounted } from 'vue'
import axios from 'axios'
import { toast } from 'vue3-toastify'
import 'vue3-toastify/dist/index.css'
import { BForm, BFormGroup, BFormInput, BFormTextarea, BButton, BCard, BRow, BCol } from 'bootstrap-vue-3'
import { useRoute } from 'vue-router'
import { useAdmin } from '@/stores/modules/admin'

const store = useAdmin();
const checkPermission = store.checkPermission;
let loading = ref(false);
const route = useRoute();
const oldImage = ref([]);

const form = reactive({
  full_name: '',
  position: '',
  avatar: [],
  biography: ''
})

const errors = reactive({})

onMounted(async () => {
  loading.value = true;
  try {
    // GET اطلاعات مهمان
    const res = await axios.get(`/guests/${route.params.id}`)
    if (res.data.avatar)
      oldImage.value =
        [{
          name: res.data.avatar.split('/').pop(),
          size: 0,
          type: 'image/jpeg',
          ext: res.data.avatar.split('.').pop(),
          url: `${baseImageAddress}${res.data.avatar}`,
        }];

    Object.assign(form, res.data);
  } catch (err) {
    console.log(err);
    toast.error('خطا در دریافت اطلاعات مهمان ❌')
  } finally {
    loading.value = false;
  }
})

function imageLoaded(files) {
  if (files.length) {
    form.avatar = files[0].file
  } else {
    form.avatar = '';
  }
}

const handleSubmit = async () => {
  Object.keys(errors).forEach(k => delete errors[k])
  try {
    const formData = new FormData()
    for (const key in form) {
      if (key != 'avatar') formData.append(key, form[key] ?? '')
    }
    formData.append("_method", "PUT");

    if (form.avatar && typeof form.avatar !== 'string') {
      formData.append("avatar", form.avatar);
    }
    await axios.post(`/guests/${route.params.id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    toast.success('مهمان با موفقیت ویرایش شد ✅');
  } catch (err) {
    if (err.response?.status === 422) {
      Object.assign(errors, err.response.data.errors)
      toast.error('خطاهای فرم را بررسی کنید ❌')
    } else {
      toast.error('خطا در ارسال اطلاعات ❌')
    }
  }
}
</script>