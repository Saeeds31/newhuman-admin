<template>
  <div class="container py-4" v-if="checkPermission(['product_update'])">
    <div class="card">
      <div class="card-header">
        <h3><i class="bi bi-pencil-square"></i> ویرایش محصول</h3>
      </div>
      <div class="card-body">
        <div class="steps-wrapper">
          <div class="steps-header">
            <div v-for="(step, index) in steps" :key="index" class="step-item"
              :class="{ active: currentStep === index, completed: currentStep > index }">
              <div class="step-circle" @click="goToStep(index)">
                <i :class="step.icon"></i>
                <span class="step-number">{{ index + 1 }}</span>
              </div>
              <div class="step-label">{{ step.label }}</div>
            </div>
          </div>

          <div class="step-content">
            <!-- استپ ۱: اطلاعات اصلی -->
            <div v-if="currentStep === 0" class="step-panel">
              <div class="row">
                <div class="col-md-12 mb-3">
                  <label class="form-label">عنوان <span class="text-danger">*</span></label>
                  <input v-model="form.title" type="text" class="form-control" />
                  <span v-if="errors.title" class="text-danger">{{ errors.title[0] }}</span>
                </div>
                <div class="col-md-6 mb-3">
                  <label class="form-label">نوع محصول <span class="text-danger">*</span></label>
                  <select v-model="form.product_type_id" @change="loadAttributes" class="form-control" required>
                    <option value="">انتخاب کنید</option>
                    <option v-for="type in productTypes" :key="type.id" :value="type.id">{{ type.name }}</option>
                  </select>
                  <span v-if="errors.product_type_id" class="text-danger">{{ errors.product_type_id[0] }}</span>
                </div>
                <div class="col-md-6 mb-3">
                  <label class="form-label">slug <span class="text-danger">*</span></label>
                  <input v-model="form.slug" type="text" class="form-control" />
                  <span v-if="errors.slug" class="text-danger">{{ errors.slug[0] }}</span>
                </div>

                <div class="col-md-6 mb-3">
                  <label class="form-label">نوع محصول <span class="text-danger">*</span></label>
                  <select v-model="form.product_kind" @change="onProductKindChange" class="form-control">
                    <option value="simple">محصول ساده</option>
                    <option value="parent">محصول والد (کانتینر)</option>
                    <option value="child">محصول فرزند</option>
                  </select>
                  <small class="text-muted d-block">
                    <span v-if="form.product_kind === 'simple'">محصول عادی با قیمت مشخص</span>
                    <span v-if="form.product_kind === 'parent'">محصولی که فقط برای گروه‌بندی فرزندان استفاده
                      می‌شود</span>
                    <span v-if="form.product_kind === 'child'">محصولی که به یک والد متصل می‌شود</span>
                  </small>
                  <span v-if="errors.product_kind" class="text-danger">{{ errors.product_kind[0] }}</span>
                </div>

                <div class="col-md-6 mb-3" v-if="form.product_kind === 'child'">
                  <label class="form-label">محصول والد <span class="text-danger">*</span></label>
                  <select v-model="form.parent_id" class="form-control">
                    <option value="">انتخاب کنید</option>
                    <option v-for="parent in parentProducts" :key="parent.id" :value="parent.id">
                      {{ parent.title }}
                    </option>
                  </select>
                  <small class="text-muted">تغییر والد ممکن است باعث تغییر ساختار شود</small>
                  <span v-if="errors.parent_id" class="text-danger">{{ errors.parent_id[0] }}</span>
                </div>

                <div class="col-md-6 mb-3" v-if="form.product_kind === 'child'">
                  <label class="form-label">نوع فرزند <span class="text-danger">*</span></label>
                  <select v-model="form.child_type" class="form-control">
                    <option value="">انتخاب کنید</option>
                    <option value="online">آنلاین</option>
                    <option value="in_person">حضوری</option>
                    <option value="recorded">ضبط شده</option>
                  </select>
                  <span v-if="errors.child_type" class="text-danger">{{ errors.child_type[0] }}</span>
                </div>

                <div class="col-md-6 mb-3">
                  <label class="form-label">وضعیت</label>
                  <select v-model="form.status" class="form-control">
                    <option value="draft">پیش‌نویس</option>
                    <option value="published">منتشر شده</option>
                    <option value="unpublished">منتشر نشده</option>
                  </select>
                </div>

                <div class="col-md-12 mb-3">
                  <label class="form-label">توضیحات</label>
                  <Editor v-model="form.description" />
                  <span v-if="errors.description" class="text-danger">{{ errors.description[0] }}</span>
                </div>

                <div class="col-md-6 mb-3">
                  <label class="form-label">عنوان متا</label>
                  <input v-model="form.meta_title" type="text" class="form-control" />
                </div>

                <div class="col-md-6 mb-3">
                  <label class="form-label">توضیحات متا</label>
                  <textarea v-model="form.meta_description" class="form-control" rows="2"></textarea>
                </div>
              </div>
            </div>

            <!-- استپ ۲: قیمت و تخفیف -->
            <div v-if="currentStep === 1" class="step-panel">
              <div v-if="form.product_kind === 'simple'" class="row">
                <div class="col-md-6 mb-3">
                  <label class="form-label">قیمت (تومان)</label>
                  <input v-model.number="form.price" type="number" class="form-control" min="0" />
                  <span v-if="errors.price" class="text-danger">{{ errors.price[0] }}</span>
                </div>

                <div class="col-md-3 mb-3">
                  <label class="form-label">مقدار تخفیف</label>
                  <input v-model.number="form.discount_value" type="number" class="form-control" min="0" />
                </div>

                <div class="col-md-3 mb-3">
                  <label class="form-label">نوع تخفیف</label>
                  <select v-model="form.discount_type" class="form-control">
                    <option value="">بدون تخفیف</option>
                    <option value="percent">درصدی</option>
                    <option value="fixed">ثابت</option>
                  </select>
                </div>

                <div class="col-md-6 mb-3">
                  <div class="form-check">
                    <input v-model="form.is_free" type="checkbox" class="form-check-input" id="is_free" />
                    <label class="form-check-label" for="is_free">محصول رایگان</label>
                  </div>
                </div>

                <div class="col-md-6 mb-3" v-if="!form.is_free && form.price > 0">
                  <label class="form-label">قیمت نهایی</label>
                  <input :value="numberFormat(finalPrice)" type="text" class="form-control" disabled />
                </div>
              </div>

              <div v-if="form.product_kind === 'child'" class="row">
                <div class="col-md-6 mb-3">
                  <label class="form-label">قیمت (تومان) <span class="text-danger">*</span></label>
                  <input v-model.number="form.child_price" type="number" class="form-control" min="0" />
                  <span v-if="errors.child_price" class="text-danger">{{ errors.child_price[0] }}</span>
                </div>

                <div class="col-md-6 mb-3">
                  <label class="form-label">قیمت تخفیف‌خورده</label>
                  <input v-model.number="form.child_discount_price" type="number" class="form-control" min="0" />
                  <span v-if="errors.child_discount_price" class="text-danger">{{ errors.child_discount_price[0]
                  }}</span>
                </div>

                <div class="col-md-6 mb-3">
                  <div class="form-check">
                    <input v-model="form.is_child_free" type="checkbox" class="form-check-input" id="is_child_free" />
                    <label class="form-check-label" for="is_child_free">این نوع رایگان</label>
                  </div>
                </div>
              </div>

              <div v-if="form.product_kind === 'parent'" class="alert alert-info">
                <i class="bi bi-info-circle"></i>
                محصول والد قیمتی ندارد. قیمت‌ها در محصولات فرزند تعیین می‌شوند.
              </div>
            </div>

            <!-- استپ ۳: تصاویر -->
            <div v-if="currentStep === 2" class="step-panel">
              <div class="row">
                <div class="col-12 mb-3">
                  <label class="form-label">افزودن تصاویر جدید</label>
                  <VueFileAgent @select="imagesLoaded" :maxFiles="10" accept="image/*" theme="grid" deletable
                    sortable />
                  <small class="text-muted">حداکثر ۱۰ تصویر - فرمت‌های مجاز: jpg, png, webp</small>
                  <span v-if="errors.images" class="text-danger d-block">{{ errors.images[0] }}</span>
                </div>

                <div class="col-12" v-if="existingImages.length > 0">
                  <label class="form-label">تصاویر موجود (برای حذف روی × کلیک کنید)</label>
                  <div class="row">
                    <div class="col-md-3 mb-2" v-for="(img, index) in existingImages" :key="img.id || index">
                      <div class="position-relative">
                        <img :src="baseImageAddress + img.path" class="img-fluid rounded"
                          style="height:150px;width:100%;object-fit:cover" />
                        <button type="button" class="btn btn-sm btn-danger position-absolute top-0 end-0 m-1"
                          @click="markImageForDeletion(index)">
                          <i class="bi bi-x"></i>
                        </button>
                        <div class="text-center mt-1">
                          <small>{{ img.is_deleted ? 'در انتظار حذف' : 'ترتیب: ' + (index + 1) }}</small>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div class="col-12" v-if="newImages.length > 0">
                  <label class="form-label">تصاویر جدید</label>
                  <div class="row">
                    <div class="col-md-3 mb-2" v-for="(img, index) in newImages" :key="'new-' + index">
                      <div class="position-relative">
                        <img :src="img.url" class="img-fluid rounded"
                          style="height:150px;width:100%;object-fit:cover" />
                        <button type="button" class="btn btn-sm btn-danger position-absolute top-0 end-0 m-1"
                          @click="removeNewImage(index)">
                          <i class="bi bi-x"></i>
                        </button>
                        <div class="text-center mt-1">
                          <small>جدید</small>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- استپ ۴: ویدیو -->
            <div v-if="currentStep === 3" class="step-panel">
              <div class="row">
                <div class="col-md-12 mb-3">
                  <label class="form-label">عنوان ویدیو <span class="text-danger">*</span></label>
                  <input v-model="form.video_title" type="text" class="form-control" />
                  <span v-if="errors.video_title" class="text-danger">{{ errors.video_title[0] }}</span>
                </div>

                <div class="col-md-12 mb-3">
                  <label class="form-label">توضیح مختصر ویدیو <span class="text-danger">*</span></label>
                  <textarea v-model="form.video_summary" class="form-control"></textarea>
                  <span v-if="errors.video_summary" class="text-danger">{{ errors.video_summary[0] }}</span>
                </div>

                <div class="col-12 mb-3">
                  <label class="form-label">ویدیو</label>
                  <VueFileAgent @select="videoLoaded" :maxFiles="1" accept="video/*" theme="grid" deletable sortable />
                  <small class="text-muted">فرمت‌های مجاز: mp4, avi, mkv</small>
                  <span v-if="errors.video" class="text-danger d-block">{{ errors.video[0] }}</span>
                </div>

                <div class="col-12" v-if="form.video && !videoDeleted">
                  <video :src="baseImageAddress + form.video" controls style="width:100%;max-height:400px"></video>
                  <button class="btn btn-danger btn-sm mt-2" @click="deleteVideo">
                    <i class="bi bi-trash3"></i> حذف ویدیو
                  </button>
                </div>

                <div class="col-12" v-if="videoDeleted">
                  <div class="alert alert-warning">ویدیو برای حذف علامت‌گذاری شده است</div>
                </div>

                <div class="col-12" v-if="newVideo">
                  <video :src="newVideo" controls style="width:100%;max-height:400px"></video>
                  <div class="alert alert-success mt-2">ویدیو جدید برای آپلود آماده است</div>
                </div>
              </div>
            </div>

            <!-- استپ ۵: دسته‌بندی‌ها -->
            <div v-if="currentStep === 4" class="step-panel">
              <div class="row">
                <div class="col-12 mb-3">
                  <label class="form-label">دسته‌بندی‌ها</label>
                  <Treeselect v-model="form.categories" :multiple="true" :options="categoryOptions"
                    :normalizer="normalizer" placeholder="دسته‌بندی‌ها را انتخاب کنید" />
                  <span v-if="errors.categories" class="text-danger">{{ errors.categories[0] }}</span>
                </div>
              </div>
            </div>

            <!-- استپ ۶: ویژگی‌ها -->
            <div v-if="currentStep === 5" class="step-panel">
              <div class="row">
                <div class="col-12 mb-3" v-if="attributes.length === 0">
                  <div class="alert alert-info">برای این نوع محصول ویژگی‌ای تعریف نشده است.</div>
                </div>
                <div class="col-md-6 mb-3" v-for="attr in attributes" :key="attr.id">
                  <label class="form-label">
                    {{ attr.name }}
                    <span class="text-danger" v-if="attr.is_required">*</span>
                  </label>
                  <input v-model="form.attributes[attr.id]" type="text" class="form-control" />
                  <span v-if="errors['attributes.' + attr.id]" class="text-danger">
                    {{ errors['attributes.' + attr.id][0] }}
                  </span>
                </div>
              </div>
            </div>
            <div v-if="currentStep === 6 && form.product_kind == 'parent'" class="step-panel">
              <div class="row">
                <div class="col-md-12 mb-3">
                  <label class="form-label">عنوان پیشنیاز <span class="text-danger">*</span></label>
                  <input v-model="form.prerequisite_title" type="text" class="form-control" />
                  <span v-if="errors.prerequisite_title" class="text-danger">{{ errors.prerequisite_title[0] }}</span>
                </div>

                <div class="col-md-12 mb-3">
                  <label class="form-label">توضیح مختصر پیشنیاز <span class="text-danger">*</span></label>
                  <textarea v-model="form.prerequisite_summary" class="form-control"></textarea>
                  <span v-if="errors.prerequisite_summary" class="text-danger">{{ errors.prerequisite_summary[0]
                  }}</span>
                </div>
                <b-col cols="12">
                  <b-form-group label="پیشنیاز ها">
                    <div class="subjects-input-group">
                      <b-form-input v-model="newPrerequisite" placeholder="پیش نیاز ها را وارد کنید..."
                        @keydown.enter.prevent="addPrerequisite" />
                      <b-button variant="success" @click="addPrerequisite" :disabled="!newPrerequisite.trim()">
                        <i class="bi bi-plus-lg"></i>
                      </b-button>
                    </div>
                    <div v-if="prerequisites.length" class="subjects-list mt-2">
                      <span v-for="(prerequisite, index) in prerequisites" :key="index" class="subject-badge">
                        {{ prerequisite }}
                        <i class="bi bi-x-circle-fill ms-1" @click="removePrerequisite(index)"></i>
                      </span>
                    </div>
                    <small class="text-muted d-block mt-1" v-else>
                      هنوز موضوعی اضافه نشده است
                    </small>

                    <small class="text-danger" v-if="errors.prerequisites">{{ errors.prerequisites[0] }}</small>
                  </b-form-group>
                </b-col>
                <b-col cols="12">
                  <b-form-group label="مناسب برای">
                    <div class="subjects-input-group">
                      <b-form-input v-model="newSuitable_for" placeholder="آیتم ها را وارد کنید..."
                        @keydown.enter.prevent="addSuitable_for" />
                      <b-button variant="success" @click="addSuitable_for" :disabled="!newSuitable_for.trim()">
                        <i class="bi bi-plus-lg"></i>
                      </b-button>
                    </div>
                    <div v-if="suitable_for.length" class="subjects-list mt-2">
                      <span v-for="(suitable, index) in suitable_for" :key="index" class="subject-badge">
                        {{ suitable }}
                        <i class="bi bi-x-circle-fill ms-1" @click="removeSuitable_for(index)"></i>
                      </span>
                    </div>
                    <small class="text-muted d-block mt-1" v-else>
                      هنوز آیتمی اضافه نشده است
                    </small>

                    <small class="text-danger" v-if="errors.suitable_for">{{ errors.suitable_for[0] }}</small>
                  </b-form-group>
                </b-col>
                <div class="col-md-12 mb-3">
                  <label class="form-label">عنوان تغییرات بعد از دوره <span class="text-danger">*</span></label>
                  <input v-model="form.changes_after_course_title" type="text" class="form-control" />
                  <span v-if="errors.changes_after_course_title" class="text-danger">{{
                    errors.changes_after_course_title[0] }}</span>
                </div>
                <div class="col-md-12 mb-3">
                  <label class="form-label">توضیح مختصر تغییرات بعد از دوره <span class="text-danger">*</span></label>
                  <textarea v-model="form.changes_after_course_summary" class="form-control"></textarea>
                  <span v-if="errors.changes_after_course_summary" class="text-danger">{{
                    errors.changes_after_course_summary[0]
                  }}</span>
                </div>
                <b-col cols="12">
                  <b-form-group label="آیتتم های تغییرات">
                    <div class="subjects-input-group">
                      <b-form-input v-model="newChanges_after_course" placeholder="آیتم ها را وارد کنید..."
                        @keydown.enter.prevent="addChanges_after_course" />
                      <b-button variant="success" @click="addChanges_after_course"
                        :disabled="!newChanges_after_course.trim()">
                        <i class="bi bi-plus-lg"></i>
                      </b-button>
                    </div>
                    <div v-if="changes_after_course.length" class="subjects-list mt-2">
                      <span v-for="(change, index) in changes_after_course" :key="index" class="subject-badge">
                        {{ change }}
                        <i class="bi bi-x-circle-fill ms-1" @click="removeChanges_after_course(index)"></i>
                      </span>
                    </div>
                    <small class="text-muted d-block mt-1" v-else>
                      هنوز آیتمی اضافه نشده است
                    </small>

                    <small class="text-danger" v-if="errors.changes_after_course">{{ errors.changes_after_course[0]
                    }}</small>
                  </b-form-group>
                </b-col>

                <div class="col-md-12 mb-3">
                  <label class="form-label">توضیح مختصر فلسفه دوره <span class="text-danger">*</span></label>
                  <textarea v-model="form.course_philosophy" class="form-control"></textarea>
                  <span v-if="errors.course_philosophy" class="text-danger">{{
                    errors.course_philosophy[0]
                  }}</span>
                </div>

              </div>
            </div>

            <!-- استپ ۷: اطلاعات تکمیلی فرزند -->
            <div v-if="currentStep === 6 && form.product_kind === 'child'" class="step-panel">
              <div class="row">
                <div class="col-12 mb-3">
                  <h5>اطلاعات تکمیلی نوع</h5>
                  <hr />
                </div>

                <div class="col-12 mb-3">
                  <label class="form-label">توضیحات مختص این نوع</label>
                  <Editor v-model="form.child_description" />
                </div>

                <div class="col-md-6 mb-3">
                  <label class="form-label">عنوان متا (مختص این نوع)</label>
                  <input v-model="form.child_meta_title" type="text" class="form-control" />
                </div>

                <div class="col-md-6 mb-3">
                  <label class="form-label">توضیحات متا (مختص این نوع)</label>
                  <textarea v-model="form.child_meta_description" class="form-control" rows="2"></textarea>
                </div>

                <div class="col-12">
                  <div class="card">
                    <div class="card-header">
                      <h6>فیلدهای اختصاصی</h6>
                    </div>
                    <div class="card-body">
                      <div v-if="form.child_type === 'online'" class="row">
                        <div class="col-12 mb-3">
                          <label class="form-label">لینک جلسه آنلاین</label>
                          <input v-model="form.meeting_link" type="text" class="form-control"
                            placeholder="https://zoom.us/..." />
                        </div>
                        <div class="col-md-6 mb-3">
                          <label class="form-label">تاریخ شروع</label>
                          <date-picker display-format="jYYYY/jMM/jDD" format="YYYY-MM-DD"
                            v-model="form.start_date"></date-picker>
                        </div>
                        <div class="col-md-6 mb-3">
                          <label class="form-label">تاریخ پایان</label>
                          <date-picker display-format="jYYYY/jMM/jDD" format="YYYY-MM-DD"
                            v-model="form.end_date"></date-picker>
                        </div>
                      </div>

                      <div v-if="form.child_type === 'in_person'" class="row">
                        <div class="col-12 mb-3">
                          <label class="form-label">مکان برگزاری</label>
                          <input v-model="form.location" type="text" class="form-control" placeholder="آدرس کامل" />
                        </div>
                        <div class="col-md-6 mb-3">
                          <label class="form-label">ظرفیت شرکت‌کنندگان</label>
                          <input v-model.number="form.max_attendees" type="number" class="form-control" min="1" />
                        </div>
                        <div class="col-md-6 mb-3">
                          <label class="form-label">تعداد فروش/ثبت‌نام</label>
                          <input v-model.number="form.sold_count" type="number" class="form-control" min="0" />
                        </div>
                        <div class="col-md-6 mb-3">
                          <label class="form-label">تاریخ شروع</label>
                          <date-picker display-format="jYYYY/jMM/jDD" format="YYYY-MM-DD"
                            v-model="form.start_date"></date-picker>
                        </div>
                        <div class="col-md-6 mb-3">
                          <label class="form-label">تاریخ پایان</label>
                          <date-picker display-format="jYYYY/jMM/jDD" format="YYYY-MM-DD"
                            v-model="form.end_date"></date-picker>
                        </div>
                        <div class="col-12 mb-3">
                          <label class="form-label">مهلت ثبت‌نام</label>
                          <date-picker display-format="jYYYY/jMM/jDD" format="YYYY-MM-DD"
                            v-model="form.registration_deadline"></date-picker>
                        </div>
                      </div>

                      <div v-if="form.child_type === 'recorded'" class="row">
                        <div class="col-md-12 mb-3">
                          <label class="form-label">موجودی</label>
                          <input v-model.number="form.stock" type="number" class="form-control" min="0" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- استپ ۸: سوالات متداول -->
            <div v-if="currentStep === 7" class="step-panel">
              <div class="row">
                <div class="col-12 mb-3">
                  <h5>سوالات متداول</h5>
                  <p class="text-muted">سوالات و پاسخ‌های متداول این محصول را مدیریت کنید</p>
                  <hr />
                </div>

                <!-- فرم ایجاد سوال جدید -->
                <div class="col-12 mb-4">
                  <div class="card border-primary">
                    <div class="card-header bg-primary text-white">
                      <h6 class="mb-0"><i class="bi bi-plus-circle"></i> افزودن سوال جدید</h6>
                    </div>
                    <div class="card-body">
                      <div class="row">
                        <div class="col-12 mb-3">
                          <label class="form-label">سوال <span class="text-danger">*</span></label>
                          <input v-model="newFaq.question" type="text" class="form-control"
                            placeholder="متن سوال را وارد کنید..." @keyup.enter="addFaqToProduct" />
                          <span v-if="newFaqErrors.question" class="text-danger">{{ newFaqErrors.question[0] }}</span>
                        </div>
                        <div class="col-12 mb-3">
                          <label class="form-label">پاسخ <span class="text-danger">*</span></label>
                          <textarea v-model="newFaq.answer" class="form-control" rows="3"
                            placeholder="متن پاسخ را وارد کنید..."></textarea>
                          <span v-if="newFaqErrors.answer" class="text-danger">{{ newFaqErrors.answer[0] }}</span>
                        </div>
                        <div class="col-12">
                          <button class="btn btn-success" type="button" @click="addFaqToProduct">
                            <i class="bi bi-plus"></i> افزودن به لیست
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- لیست سوالات اضافه شده -->
                <div class="col-12">
                  <div v-if="selectedFaqs.length === 0" class="alert alert-info">
                    <i class="bi bi-info-circle"></i>
                    هنوز سوالی برای این محصول ثبت نشده است.
                  </div>

                  <div v-else class="faq-list">
                    <div v-for="(faq, index) in selectedFaqs" :key="faq.id || ('new-' + index)"
                      class="faq-item card mb-2">
                      <div class="card-body">
                        <div class="d-flex justify-content-between align-items-start">
                          <div class="flex-grow-1">
                            <div class="d-flex align-items-center mb-1">
                              <span class="badge bg-secondary me-2">{{ index + 1 }}</span>
                              <strong>{{ faq.question }}</strong>
                              <span v-if="faq.id" class="badge bg-info ms-2" style="font-size:10px;">ذخیره شده</span>
                              <span v-else class="badge bg-warning text-dark ms-2" style="font-size:10px;">جدید</span>
                            </div>
                            <p class="text-muted mb-0 small">{{ faq.answer }}</p>
                          </div>
                          <div class="btn-group-vertical btn-group-sm ms-2">
                            <button class="btn btn-outline-secondary" type="button" @click="moveFaqUp(index)"
                              :disabled="index === 0" title="بالا">
                              <i class="bi bi-arrow-up"></i>
                            </button>
                            <button class="btn btn-outline-secondary" type="button" @click="moveFaqDown(index)"
                              :disabled="index === selectedFaqs.length - 1" title="پایین">
                              <i class="bi bi-arrow-down"></i>
                            </button>
                            <button class="btn btn-outline-danger" type="button" @click="removeFaqFromProduct(index)"
                              title="حذف">
                              <i class="bi bi-trash3"></i>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- استپ ۹: فایل‌های محصول (گروه‌بندی شده با سرفصل) -->
            <div v-if="currentStep === 8" class="step-panel">
              <div class="row">
                <div class="col-md-12 mb-3">
                  <label class="form-label">توضیح مختصر فایل های دوره <span class="text-danger">*</span></label>
                  <textarea v-model="form.course_files_summary" class="form-control"></textarea>
                  <span v-if="errors.course_files_summary" class="text-danger">{{
                    errors.course_files_summary[0]
                  }}</span>
                </div>

                <div class="col-12 mb-3">
                  <h5>فایل‌های محصول</h5>
                  <p class="text-muted">فایل‌ها را در قالب سرفصل‌های مختلف گروه‌بندی کنید</p>
                  <hr />
                </div>

                <!-- نمایش سرفصل‌ها -->
                <div class="col-12" v-for="(chapter, cIndex) in chapters" :key="cIndex">
                  <div class="card mb-3">
                    <div class="card-header bg-light">
                      <div class="d-flex justify-content-between align-items-center">
                        <div class="d-flex align-items-center flex-grow-1">
                          <span class="badge bg-primary me-2">{{ cIndex + 1 }}</span>
                          <input v-model="chapter.title" type="text" class="form-control form-control-sm me-2"
                            placeholder="عنوان سرفصل (مثلاً: مقدمه)" style="max-width:400px" />
                          <span class="badge bg-secondary">{{ chapter.files.length }} فایل</span>
                        </div>
                        <button class="btn btn-sm btn-outline-danger" @click="removeChapter(cIndex)"
                          title="حذف سرفصل">
                          <i class="bi bi-trash3"></i> حذف سرفصل
                        </button>
                      </div>
                    </div>
                    <div class="card-body">
                      <!-- جدول فایل‌های این سرفصل -->
                      <div v-if="chapter.files.length > 0" class="table-responsive">
                        <table class="table table-bordered table-sm">
                          <thead class="table-light">
                            <tr>
                              <th style="width:50px">#</th>
                              <th>عنوان</th>
                              <th>آدرس فایل</th>
                              <th style="width:80px">رایگان</th>
                              <th style="width:100px">وضعیت</th>
                              <th style="width:80px">عملیات</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr v-for="(file, fIndex) in chapter.files" :key="file.id || ('new-' + fIndex)"
                              :class="{ 'table-warning': file.is_deleted }">
                              <td class="text-center">{{ fIndex + 1 }}</td>
                              <td>
                                <input v-model="file.title" type="text" class="form-control form-control-sm"
                                  placeholder="عنوان فایل" :disabled="file.is_deleted" />
                              </td>
                              <td>
                                <input v-model="file.path" type="text" class="form-control form-control-sm"
                                  placeholder="آدرس فایل" :disabled="file.is_deleted" />
                              </td>
                              <td class="text-center">
                                <input v-model="file.is_free" type="checkbox" :disabled="file.is_deleted" />
                              </td>
                              <td class="text-center">
                                <span v-if="file.is_deleted" class="badge bg-warning text-dark">در انتظار حذف</span>
                                <span v-else-if="file.id" class="badge bg-info" style="font-size:10px;">ذخیره شده</span>
                                <span v-else class="badge bg-success" style="font-size:10px;">جدید</span>
                              </td>
                              <td class="text-center">
                                <button v-if="!file.is_deleted" class="btn btn-sm btn-danger"
                                  @click="markFileForDeletion(cIndex, fIndex)" title="علامت‌گذاری برای حذف">
                                  <i class="bi bi-x"></i>
                                </button>
                                <button v-else class="btn btn-sm btn-secondary" @click="markFileForDeletion(cIndex, fIndex)"
                                  title="لغو حذف">
                                  <i class="bi bi-arrow-counterclockwise"></i>
                                </button>
                                <button v-if="!file.id" class="btn btn-sm btn-danger mt-1"
                                  @click="removeFileFromChapter(cIndex, fIndex)" title="حذف کامل">
                                  <i class="bi bi-trash3"></i>
                                </button>
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                      <div v-else class="text-muted small mb-2">
                        <i class="bi bi-info-circle"></i> هنوز فایلی در این سرفصل اضافه نشده است
                      </div>

                      <!-- فرم افزودن فایل به این سرفصل -->
                      <div class="border p-3 rounded bg-light">
                        <h6 class="small mb-2"><i class="bi bi-plus-circle"></i> افزودن فایل به این سرفصل</h6>
                        <div class="row">
                          <div class="col-md-4 mb-2">
                            <input v-model="chapter.newFile.title" type="text" class="form-control form-control-sm"
                              placeholder="عنوان فایل (اختیاری)" />
                          </div>
                          <div class="col-md-5 mb-2">
                            <input v-model="chapter.newFile.path" type="text" class="form-control form-control-sm"
                              placeholder="آدرس فایل را وارد کنید" @keyup.enter="addFileToChapter(cIndex)" />
                          </div>
                          <div class="col-md-1 mb-2">
                            <div class="form-check">
                              <input v-model="chapter.newFile.is_free" type="checkbox" class="form-check-input"
                                :id="'edit_free_' + cIndex" />
                              <label class="form-check-label small" :for="'edit_free_' + cIndex">رایگان</label>
                            </div>
                          </div>
                          <div class="col-md-2 mb-2">
                            <button class="btn btn-sm btn-success w-100" @click="addFileToChapter(cIndex)"
                              :disabled="!chapter.newFile.path">
                              <i class="bi bi-plus"></i> افزودن
                            </button>
                          </div>
                        </div>
                        <small class="text-muted">آدرس فایل را از بخش مدیریت فایل‌ها کپی کنید</small>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- دکمه افزودن سرفصل جدید -->
                <div class="col-12">
                  <button class="btn btn-primary" @click="addChapter" type="button">
                    <i class="bi bi-plus-circle"></i> افزودن سرفصل جدید
                  </button>
                </div>

                <div class="col-12 mt-2">
                  <span v-if="errors.product_files" class="text-danger d-block">{{ errors.product_files[0] }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- دکمه‌های ناوبری -->
        <div class="d-flex justify-content-between mt-4">
          <button class="btn btn-secondary" @click="prevStep" :disabled="currentStep === 0">
            <i class="bi bi-arrow-right"></i> قبلی
          </button>
          <div>
            <button class="btn btn-danger me-2" @click="cancelForm">
              <i class="bi bi-x"></i> انصراف
            </button>
            <button v-if="currentStep < steps.length - 1" class="btn btn-primary" @click="nextStep">
              بعدی <i class="bi bi-arrow-left"></i>
            </button>
            <button v-else class="btn btn-success" :disabled="loading" @click="submitForm">
              <i class="bi bi-save2"></i> بروزرسانی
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
import { useRoute, useRouter } from 'vue-router';
import { useAdmin } from '@/stores/modules/admin';
import Treeselect from 'vue3-treeselect';
import 'vue3-treeselect/dist/vue3-treeselect.css';
import Editor from '@/components/shared/editor.vue';

const store = useAdmin();
const checkPermission = store.checkPermission;
const route = useRoute();
const router = useRouter();
const productId = route.params.id;
const baseImageAddress = window.baseImageAddress;

const loading = ref(false);
const currentStep = ref(0);
const steps = ref([
  { label: 'اطلاعات اصلی', icon: 'bi-info-circle' },
  { label: 'قیمت', icon: 'bi-coin' },
  { label: 'تصاویر', icon: 'bi-images' },
  { label: 'ویدیو', icon: 'bi-play-circle' },
  { label: 'دسته‌بندی', icon: 'bi-tags' },
  { label: 'ویژگی‌ها', icon: 'bi-list-ul' },
  { label: 'اطلاعات تکمیلی', icon: 'bi-gear' },
  { label: 'سوالات متداول', icon: 'bi-question-circle' },
  { label: 'فایل‌ها', icon: 'bi-file-earmark' }
]);

const productTypes = ref([]);
const categoryOptions = ref([]);
const attributes = ref([]);
const parentProducts = ref([]);
const errors = ref({});
const existingImages = ref([]);
const newImages = ref([]);
const newVideo = ref(null);
const videoDeleted = ref(false);

// ========== FAQ ==========
const selectedFaqs = ref([]);
const newFaq = ref({
  question: '',
  answer: '',
});
const newFaqErrors = ref({});

// ========== فایل‌ها با سرفصل ==========
const chapters = ref([
  {
    title: '',
    sort_order: 0,
    files: [],
    newFile: { title: '', path: '', is_free: false }
  }
]);

const form = ref({
  product_type_id: '',
  slug: '',

  video_title: '',
  video_summary: '',
  prerequisite_title: '',
  prerequisite_summary: '',
  course_philosophy: '',
  course_files_summary: '',

  title: '',
  description: '',
  status: 'draft',
  product_kind: 'simple',
  parent_id: null,
  child_type: null,
  price: 0,
  discount_value: null,
  discount_type: null,
  is_free: false,
  child_price: null,
  child_discount_price: null,
  child_description: '',
  child_meta_title: '',
  child_meta_description: '',
  child_thumbnail: '',
  is_child_free: false,
  child_discount_value: null,
  child_discount_type: null,
  child_coupon_code: '',
  meeting_link: '',
  location: '',
  max_attendees: null,
  stock: null,
  sold_count: 0,
  start_date: null,
  end_date: null,
  registration_deadline: null,
  is_variation_active: true,
  show_in_front: true,
  sort_order: 0,
  display_order: 0,
  sku: '',
  meta_title: '',
  meta_description: '',
  categories: [],
  attributes: {},
  video: null
});

const normalizer = node => ({ id: node.id, label: node.title, children: node.all_children });

const finalPrice = computed(() => {
  if (form.value.is_free) return 0;
  let price = form.value.price || 0;
  if (form.value.discount_value && form.value.discount_value > 0) {
    if (form.value.discount_type === 'percent') {
      price = price - (price * form.value.discount_value / 100);
    } else {
      price = price - form.value.discount_value;
    }
    return Math.max(0, price);
  }
  return price;
});

function numberFormat(value) {
  if (!value && value !== 0) return '۰';
  return new Intl.NumberFormat('fa-IR').format(value);
}

function goToStep(index) {
  if (index <= currentStep.value) {
    currentStep.value = index;
  }
}

function nextStep() {
  if (currentStep.value < steps.value.length - 1) {
    currentStep.value++;
  }
}

function prevStep() {
  if (currentStep.value > 0) {
    currentStep.value--;
  }
}

function cancelForm() {
  router.push('/products');
}

function onProductKindChange() {
  if (form.value.product_kind !== 'child') {
    form.value.parent_id = null;
    form.value.child_type = null;
    form.value.child_price = null;
    form.value.child_discount_price = null;
  }
}

let newPrerequisite = ref('');
let prerequisites = ref([])
function addPrerequisite() {
  const value = newPrerequisite.value.trim();
  if (!value) return;
  if (prerequisites.value.includes(value)) {
    toast.warning('این موضوع قبلاً اضافه شده است');
    return;
  }
  prerequisites.value.push(value);
  newPrerequisite.value = '';
}
function removePrerequisite(index) {
  prerequisites.value.splice(index, 1);
}
// 
let newSuitable_for = ref('');
let suitable_for = ref([])
function addSuitable_for() {
  const value = newSuitable_for.value.trim();
  if (!value) return;
  if (suitable_for.value.includes(value)) {
    toast.warning('این موضوع قبلاً اضافه شده است');
    return;
  }
  suitable_for.value.push(value);
  newSuitable_for.value = '';
}
function removeSuitable_for(index) {
  suitable_for.value.splice(index, 1);
}
// 
let newChanges_after_course = ref('');
let changes_after_course = ref([])
function addChanges_after_course() {
  const value = newChanges_after_course.value.trim();
  if (!value) return;
  if (changes_after_course.value.includes(value)) {
    toast.warning('این موضوع قبلاً اضافه شده است');
    return;
  }
  changes_after_course.value.push(value);
  newChanges_after_course.value = '';
}
function removeChanges_after_course(index) {
  changes_after_course.value.splice(index, 1);
}

async function loadProduct() {
  try {
    const { data } = await axios.get(`/products/${productId}`);
    const product = data.data;

    if (product.prerequisites) {
      prerequisites.value = product.prerequisites
        .split('#')
        .map(s => s.trim())
        .filter(s => s.length > 0);
    }
    if (product.suitable_for) {
      suitable_for.value = product.suitable_for
        .split('#')
        .map(s => s.trim())
        .filter(s => s.length > 0);
    }
    if (product.changes_after_course) {
      changes_after_course.value = product.changes_after_course
        .split('#')
        .map(s => s.trim())
        .filter(s => s.length > 0);
    }

    form.value = {
      product_type_id: product.product_type_id,
      slug: product.slug,
      video_title: product.video_title,
      video_summary: product.video_summary,
      prerequisite_title: product.prerequisite_title,
      prerequisite_summary: product.prerequisite_summary,
      course_philosophy: product.course_philosophy,
      course_files_summary: product.course_files_summary,

      title: product.title,
      description: product.description,
      status: product.status,
      product_kind: product.product_kind,
      parent_id: product.parent_id || null,
      child_type: product.child_type || null,
      price: product.price || 0,
      discount_value: product.discount_value || null,
      discount_type: product.discount_type || null,
      is_free: product.is_free || false,
      child_price: product.child_price || null,
      child_discount_price: product.child_discount_price || null,
      child_description: product.child_description || '',
      child_meta_title: product.child_meta_title || '',
      child_meta_description: product.child_meta_description || '',
      child_thumbnail: product.child_thumbnail || '',
      is_child_free: product.is_child_free || false,
      child_discount_value: product.child_discount_value || null,
      child_discount_type: product.child_discount_type || null,
      child_coupon_code: product.child_coupon_code || '',
      meeting_link: product.meeting_link || '',
      location: product.location || '',
      max_attendees: product.max_attendees || null,
      stock: product.stock || null,
      sold_count: product.sold_count || 0,
      start_date: product.start_date || null,
      end_date: product.end_date || null,
      registration_deadline: product.registration_deadline || null,
      is_variation_active: product.is_variation_active !== undefined ? product.is_variation_active : true,
      show_in_front: product.show_in_front !== undefined ? product.show_in_front : true,
      sort_order: product.sort_order || 0,
      display_order: product.display_order || 0,
      sku: product.sku || '',
      meta_title: product.meta_title || '',
      meta_description: product.meta_description || '',
      categories: product.categories?.map(c => c.id) || [],
      attributes: {},
      video: product.video || null
    };

    existingImages.value = product.images?.map(img => ({
      ...img,
      is_deleted: false
    })) || [];

    // ========== فایل‌ها را بر اساس chapter_title گروه‌بندی کن ==========
    if (product.files && product.files.length > 0) {
      const grouped = {};
      product.files.forEach(file => {
        const key = file.chapter_title || '__no_chapter__';
        if (!grouped[key]) {
          grouped[key] = {
            title: file.chapter_title || '',
            sort_order: file.chapter_sort_order || 0,
            files: [],
            newFile: { title: '', path: '', is_free: false }
          };
        }
        grouped[key].files.push({
          ...file,
          is_deleted: false
        });
      });

      chapters.value = Object.values(grouped)
        .sort((a, b) => a.sort_order - b.sort_order)
        .map((c, i) => {
          c.sort_order = i;
          c.files.sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
          return c;
        });

      if (chapters.value.length === 0) {
        chapters.value.push({
          title: '',
          sort_order: 0,
          files: [],
          newFile: { title: '', path: '', is_free: false }
        });
      }
    }

    // ========== FAQ موجود محصول ==========
    if (Array.isArray(product.faqs)) {
      selectedFaqs.value = product.faqs
        .map(f => ({
          id: f.id,
          question: f.question,
          answer: f.answer,
          sort_order: f.pivot?.sort_order ?? 0,
        }))
        .sort((a, b) => a.sort_order - b.sort_order)
        .map((f, i) => ({ ...f, sort_order: i }));
    }

    await loadAttributes();

    if (product.attribute_values) {
      product.attribute_values.forEach(attr => {
        form.value.attributes[attr.product_attribute_id] = attr.value;
      });
    }
  } catch (err) {
    toast.error('خطا در بارگذاری محصول');
    router.push('/products');
  }
}

async function loadProductTypes() {
  try {
    const { data } = await axios.get('/product-types');
    productTypes.value = data.data.data;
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

async function loadParentProducts() {
  try {
    const { data } = await axios.get('/products', {
      params: { product_kind: 'parent' }
    });
    parentProducts.value = data.data.data;
  } catch (err) {
    console.error(err);
  }
}

async function loadAttributes() {
  if (!form.value.product_type_id) {
    attributes.value = [];
    return;
  }
  try {
    const { data } = await axios.get(`/product-types/${form.value.product_type_id}/attributes`);
    attributes.value = data.data;
  } catch (err) {
    console.error(err);
  }
}

// ========== FAQ Methods ==========
function addFaqToProduct() {
  newFaqErrors.value = {};

  if (!newFaq.value.question || !newFaq.value.question.trim()) {
    newFaqErrors.value.question = ['متن سوال الزامی است'];
    return;
  }
  if (!newFaq.value.answer || !newFaq.value.answer.trim()) {
    newFaqErrors.value.answer = ['متن پاسخ الزامی است'];
    return;
  }

  if (selectedFaqs.value.some(f => f.question.trim() === newFaq.value.question.trim())) {
    toast.warning('این سوال قبلاً اضافه شده است');
    return;
  }

  selectedFaqs.value.push({
    question: newFaq.value.question.trim(),
    answer: newFaq.value.answer.trim(),
    sort_order: selectedFaqs.value.length,
  });

  newFaq.value = { question: '', answer: '' };
  toast.success('سوال به لیست اضافه شد');
}

function removeFaqFromProduct(index) {
  selectedFaqs.value.splice(index, 1);
  selectedFaqs.value.forEach((f, i) => f.sort_order = i);
}

function moveFaqUp(index) {
  if (index === 0) return;
  const temp = selectedFaqs.value[index - 1];
  selectedFaqs.value[index - 1] = selectedFaqs.value[index];
  selectedFaqs.value[index] = temp;
  selectedFaqs.value.forEach((f, i) => f.sort_order = i);
}

function moveFaqDown(index) {
  if (index === selectedFaqs.value.length - 1) return;
  const temp = selectedFaqs.value[index + 1];
  selectedFaqs.value[index + 1] = selectedFaqs.value[index];
  selectedFaqs.value[index] = temp;
  selectedFaqs.value.forEach((f, i) => f.sort_order = i);
}

// ========== Chapters / Files Methods ==========
function addChapter() {
  chapters.value.push({
    title: '',
    sort_order: chapters.value.length,
    files: [],
    newFile: { title: '', path: '', is_free: false }
  });
}

function removeChapter(index) {
  const chapter = chapters.value[index];
  const hasFiles = chapter.files.length > 0;
  if (hasFiles) {
    if (!confirm('این سرفصل شامل فایل است. آیا از حذف آن مطمئن هستید؟')) return;
  }
  chapters.value.splice(index, 1);
  chapters.value.forEach((c, i) => c.sort_order = i);
  if (chapters.value.length === 0) {
    addChapter();
  }
}

function addFileToChapter(chapterIndex) {
  const chapter = chapters.value[chapterIndex];
  if (!chapter.newFile.path) {
    toast.warning('آدرس فایل را وارد کنید');
    return;
  }

  chapter.files.push({
    title: chapter.newFile.title || chapter.newFile.path.split('/').pop() || 'فایل بدون عنوان',
    description: '',
    path: chapter.newFile.path,
    is_free: chapter.newFile.is_free,
    sort_order: chapter.files.length,
    is_deleted: false
    // بدون id → یعنی جدید
  });

  chapter.newFile = { title: '', path: '', is_free: false };
  toast.success('فایل اضافه شد');
}

function removeFileFromChapter(chapterIndex, fileIndex) {
  const file = chapters.value[chapterIndex].files[fileIndex];
  // اگر فایل ذخیره شده باشد اجازه حذف کامل نده (باید markFileForDeletion)
  if (file.id) {
    toast.warning('برای حذف فایل ذخیره شده، از دکمه × استفاده کنید');
    return;
  }
  chapters.value[chapterIndex].files.splice(fileIndex, 1);
  chapters.value[chapterIndex].files.forEach((f, i) => f.sort_order = i);
}

function markFileForDeletion(chapterIndex, fileIndex) {
  const file = chapters.value[chapterIndex].files[fileIndex];
  if (file.id) {
    file.is_deleted = !file.is_deleted;
  }
}

// ========== Images / Video ==========
function imagesLoaded(files) {
  for (const file of files) {
    const reader = new FileReader();
    reader.onload = (e) => {
      newImages.value.push({
        file: file.file,
        url: e.target.result,
        name: file.file.name
      });
    };
    reader.readAsDataURL(file.file);
  }
}

function markImageForDeletion(index) {
  const image = existingImages.value[index];
  if (image.id) {
    image.is_deleted = !image.is_deleted;
  }
}

function removeNewImage(index) {
  newImages.value.splice(index, 1);
}

function videoLoaded(files) {
  if (files.length === 0) return;
  const file = files[0].file;
  const reader = new FileReader();
  reader.onload = (e) => {
    newVideo.value = e.target.result;
    form.value.video = file;
    videoDeleted.value = false;
  };
  reader.readAsDataURL(file);
}

function deleteVideo() {
  videoDeleted.value = true;
  form.value.video = null;
  newVideo.value = null;
  toast.info('ویدیو برای حذف علامت‌گذاری شد');
}

// ========== Submit ==========
async function submitForm() {
  errors.value = {};
  loading.value = true;

  try {
    const formData = new FormData();

    // اطلاعات پایه
    formData.append('product_type_id', form.value.product_type_id);
    formData.append('slug', form.value.slug);
    formData.append('video_title', form.value.video_title);

    formData.append('prerequisites', prerequisites.value.join('#'));
    formData.append('suitable_for', suitable_for.value.join('#'));
    formData.append('changes_after_course', changes_after_course.value.join('#'));
    formData.append('video_summary', form.value.video_summary);
    formData.append('prerequisite_title', form.value.prerequisite_title);
    formData.append('prerequisite_summary', form.value.prerequisite_summary);
    formData.append('course_philosophy', form.value.course_philosophy);
    formData.append('course_files_summary', form.value.course_files_summary);

    formData.append('title', form.value.title);
    formData.append('description', form.value.description || '');
    formData.append('status', form.value.status);
    formData.append('product_kind', form.value.product_kind);
    formData.append('parent_id', form.value.parent_id || '');
    formData.append('child_type', form.value.child_type || '');
    formData.append('meta_title', form.value.meta_title || '');
    formData.append('meta_description', form.value.meta_description || '');

    // قیمت
    formData.append('price', form.value.price || 0);
    formData.append('discount_value', form.value.discount_value || '');
    formData.append('discount_type', form.value.discount_type || '');
    formData.append('is_free', form.value.is_free ? 1 : 0);

    // قیمت فرزند
    formData.append('child_price', form.value.child_price || '');
    formData.append('child_discount_price', form.value.child_discount_price || '');
    formData.append('is_child_free', form.value.is_child_free ? 1 : 0);
    formData.append('child_discount_value', form.value.child_discount_value || '');
    formData.append('child_discount_type', form.value.child_discount_type || '');
    formData.append('child_coupon_code', form.value.child_coupon_code || '');

    // اطلاعات تکمیلی فرزند
    formData.append('child_description', form.value.child_description || '');
    formData.append('child_meta_title', form.value.child_meta_title || '');
    formData.append('child_meta_description', form.value.child_meta_description || '');
    formData.append('child_thumbnail', form.value.child_thumbnail || '');

    // فیلدهای اختصاصی
    formData.append('meeting_link', form.value.meeting_link || '');
    formData.append('location', form.value.location || '');
    formData.append('max_attendees', form.value.max_attendees || '');
    formData.append('stock', form.value.stock || '');
    formData.append('sold_count', form.value.sold_count || 0);
    formData.append('start_date', form.value.start_date || '');
    formData.append('end_date', form.value.end_date || '');
    formData.append('registration_deadline', form.value.registration_deadline || '');
    formData.append('is_variation_active', form.value.is_variation_active ? 1 : 0);
    formData.append('show_in_front', form.value.show_in_front ? 1 : 0);
    formData.append('sort_order', form.value.sort_order || 0);
    formData.append('display_order', form.value.display_order || 0);
    formData.append('sku', form.value.sku || '');

    // دسته‌بندی‌ها
    formData.append('categories', JSON.stringify(form.value.categories));

    // ویژگی‌ها
    formData.append('attributes', JSON.stringify(form.value.attributes));

    // ========== سوالات متداول ==========
    formData.append('faqs', JSON.stringify(
      selectedFaqs.value.map((f, i) => ({
        id: f.id || null,
        question: f.question,
        answer: f.answer,
        sort_order: i,
      }))
    ));

    // تصاویر حذف شده
    const deletedImageIds = existingImages.value
      .filter(img => img.is_deleted && img.id)
      .map(img => img.id);

    if (deletedImageIds.length > 0) {
      formData.append('deleted_images', JSON.stringify(deletedImageIds));
    }

    // تصاویر جدید
    if (newImages.value.length > 0) {
      for (const img of newImages.value) {
        formData.append('images[]', img.file);
      }
    }

    // ========== فایل‌ها با سرفصل ==========
    // فایل‌های موجود (ویرایش شده)
    const updatedFiles = [];
    const deletedFileIds = [];
    const newFiles = [];

    chapters.value.forEach((chapter, cIndex) => {
      chapter.files.forEach((file, fIndex) => {
        if (file.id) {
          // فایل ذخیره شده
          if (file.is_deleted) {
            deletedFileIds.push(file.id);
          } else {
            updatedFiles.push({
              id: file.id,
              title: file.title,
              path: file.path,
              is_free: file.is_free ? 1 : 0,
              sort_order: fIndex,
              chapter_title: chapter.title || '',
              chapter_sort_order: cIndex
            });
          }
        } else {
          // فایل جدید (بدون id)
          newFiles.push({
            title: file.title,
            path: file.path,
            is_free: file.is_free ? 1 : 0,
            sort_order: fIndex,
            chapter_title: chapter.title || '',
            chapter_sort_order: cIndex
          });
        }
      });
    });

    if (updatedFiles.length > 0) {
      formData.append('updated_files', JSON.stringify(updatedFiles));
    }

    if (deletedFileIds.length > 0) {
      formData.append('deleted_files', JSON.stringify(deletedFileIds));
    }

    if (newFiles.length > 0) {
      newFiles.forEach((file, index) => {
        formData.append(`new_files[${index}][title]`, file.title || '');
        formData.append(`new_files[${index}][path]`, file.path);
        formData.append(`new_files[${index}][is_free]`, file.is_free ? 1 : 0);
        formData.append(`new_files[${index}][sort_order]`, file.sort_order);
        formData.append(`new_files[${index}][chapter_title]`, file.chapter_title || '');
        formData.append(`new_files[${index}][chapter_sort_order]`, file.chapter_sort_order);
      });
    }

    // ویدیو
    if (form.value.video && typeof form.value.video === 'object') {
      formData.append('video', form.value.video);
    }

    if (videoDeleted.value) {
      formData.append('delete_video', '1');
    }

    await axios.post(`/products/${productId}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      params: { _method: 'PUT' }
    });

    toast.success('محصول با موفقیت بروزرسانی شد!');
    router.push('/products');
  } catch (e) {
    if (e.response?.data?.errors) {
      errors.value = e.response.data.errors;
      if (errors.value.title || errors.value.product_type_id || errors.value.product_kind || errors.value.parent_id || errors.value.child_type) {
        currentStep.value = 0;
      } else if (errors.value.price || errors.value.child_price || errors.value.child_discount_price) {
        currentStep.value = 1;
      } else if (errors.value.images) {
        currentStep.value = 2;
      } else if (errors.value.categories) {
        currentStep.value = 4;
      } else if (errors.value.attributes) {
        currentStep.value = 5;
      } else if (errors.value.child_description || errors.value.meeting_link || errors.value.location || errors.value.max_attendees) {
        currentStep.value = 6;
      } else if (Object.keys(errors.value).some(k => k.startsWith('faqs'))) {
        currentStep.value = 7;
      } else if (errors.value.product_files || errors.value.deleted_files ||
        Object.keys(errors.value).some(k => k.startsWith('new_files') || k.startsWith('updated_files'))) {
        currentStep.value = 8;
      }
    }
    toast.error('خطا در بروزرسانی محصول');
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  loadProductTypes();
  loadCategories();
  loadParentProducts();
  loadProduct();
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
  margin-bottom: 30px;
  position: relative;
}

.steps-header::before {
  content: '';
  position: absolute;
  top: 25px;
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
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: #dee2e6;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s;
}

.step-item.active .step-circle {
  background: #0d6efd;
  color: white;
  box-shadow: 0 0 0 5px rgba(13, 110, 253, 0.2);
}

.step-item.completed .step-circle {
  background: #198754;
  color: white;
}

.step-circle .step-number {
  display: none;
}

.step-label {
  margin-top: 8px;
  font-size: 12px;
  font-weight: 500;
  color: #6c757d;
  text-align: center;
}

.step-item.active .step-label {
  color: #0d6efd;
  font-weight: 600;
}

.step-item.completed .step-label {
  color: #198754;
}

.step-content {
  background: white;
  border-radius: 8px;
  padding: 20px;
  min-height: 300px;
}

.step-panel {
  animation: fadeIn 0.3s;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.faq-list .faq-item {
  border: 1px solid #e9ecef;
  transition: all 0.2s;
}

.faq-list .faq-item:hover {
  border-color: #0d6efd;
  box-shadow: 0 2px 8px rgba(13, 110, 253, 0.1);
}

.faq-list .btn-group-vertical .btn {
  padding: 4px 8px;
  font-size: 12px;
}

@media (max-width: 768px) {
  .steps-header {
    flex-wrap: wrap;
    gap: 10px;
  }

  .steps-header::before {
    display: none;
  }

  .step-circle {
    width: 40px;
    height: 40px;
    font-size: 14px;
  }

  .step-label {
    font-size: 10px;
  }
}
</style>