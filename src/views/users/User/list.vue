<template>
    <div class="users-page container mt-3 mt-md-4 px-2 px-md-3" v-if="checkPermission(['user_view'])">
        <!-- Header -->
        <div class="card mb-2 header-card">
            <div class="card-header">
                <div class="d-flex flex-column flex-sm-row justify-content-between align-items-stretch align-items-sm-center gap-2 mb-2">
                    <h3 class="mb-0 page-title">
                        <i class="bi bi-people-fill"></i>
                        <span>مدیریت یکپارچه کاربران و نقش‌ها</span>
                    </h3>
                    <div class="d-flex flex-wrap gap-2">
                        <router-link
                            v-if="checkPermission(['role_view'])"
                            to="/users/roles"
                            class="btn btn-outline-secondary add-btn"
                        >
                            <i class="bi bi-shield-lock"></i>
                            <span>مدیریت نقش‌ها</span>
                        </router-link>
                        <router-link to="/users/create" class="btn btn-primary add-btn">
                            <i class="bi bi-plus"></i>
                            <span>افزودن کاربر</span>
                        </router-link>
                    </div>
                </div>
            </div>
            <div class="card-body">
                <div class="row g-2 align-items-center">
                    <div class="col-12 col-md-7">
                        <input
                            v-model="filters.search"
                            @input="onSearchInput"
                            type="text"
                            class="form-control search-input"
                            placeholder="جستجو بر اساس نام، موبایل یا کدملی..."
                        />
                    </div>
                    <div class="col-12 col-md-5">
                        <select v-model="filters.roleType" class="form-select search-input">
                            <option value="all">همه کاربران و مدیران ({{ mergedUsers.length }})</option>
                            <option value="managers">مدیران و نقش‌های مدیریتی</option>
                            <option value="customers">مشتریان / کاربران عادی</option>
                        </select>
                    </div>
                </div>
            </div>
        </div>

        <!-- Table -->
        <div class="card">
            <div class="card-body p-2 p-md-3">
                <div v-if="loading" class="text-center my-5">
                    <div class="spinner-border" role="status"></div>
                    <p class="mt-2">در حال بارگذاری...</p>
                </div>

                <div v-else>
                    <!-- ===== نمایش جدول در دسکتاپ ===== -->
                    <div class="table-responsive d-none d-md-block">
                        <table class="table table-bordered table-striped mb-0">
                            <thead>
                                <tr>
                                    <th>شناسه</th>
                                    <th>کاربر</th>
                                    <th>نقش‌ها</th>
                                    <th>موبایل</th>
                                    <th>کدملی</th>
                                    <th>تاریخ تولد</th>
                                    <th>عملیات</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr v-for="user in filteredUsers" :key="user.id">
                                    <td>{{ user.id }}</td>
                                    <td>
                                        <div class="d-flex align-items-center gap-2">
                                            <div class="user-avatar-sm">
                                                <img
                                                    v-if="resolveUserAvatar(user) && !brokenAvatars[user.id]"
                                                    :src="resolveUserAvatar(user)"
                                                    :alt="user.full_name"
                                                    class="user-avatar-img"
                                                    @error="brokenAvatars[user.id] = true"
                                                />
                                                <span v-else>{{ getInitials(user.full_name) }}</span>
                                            </div>
                                            <span class="fw-semibold">{{ user.full_name || 'بدون نام' }}</span>
                                        </div>
                                    </td>
                                    <td>
                                        <div class="d-flex flex-wrap gap-1">
                                            <span
                                                v-for="role in getUserRoleBadges(user)"
                                                :key="role.key"
                                                class="badge rounded-pill"
                                                :class="role.badgeClass"
                                            >
                                                {{ role.label }}
                                            </span>
                                        </div>
                                    </td>
                                    <td dir="ltr" class="text-end">{{ user.mobile }}</td>
                                    <td>{{ user.national_code ?? '-' }}</td>
                                    <td>{{ user.birth_date ?? '-' }}</td>
                                    <td>
                                        <div class="d-flex flex-wrap gap-1">
                                            <router-link :to="`/users/${user.id}/edit`" class="btn btn-sm btn-info">
                                                <i class="bi bi-pen"></i>
                                                <span>ویرایش</span>
                                            </router-link>
                                            <router-link
                                                v-if="checkPermission(['manager_update'])"
                                                :to="`/users/managers/${user.id}/edit`"
                                                class="btn btn-sm btn-warning text-dark"
                                            >
                                                <i class="bi bi-person-badge"></i>
                                                <span>نقش‌ها</span>
                                            </router-link>
                                            <button class="btn btn-sm btn-danger" @click="confirmDelete(user.id)">
                                                <i class="bi bi-trash3-fill"></i>
                                                <span>حذف</span>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                                <tr v-if="filteredUsers.length === 0">
                                    <td colspan="7" class="text-center py-4 text-muted">
                                        کاربری با این مشخصات یافت نشد
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <!-- ===== نمایش کارتی در موبایل ===== -->
                    <div class="d-md-none user-cards">
                        <div
                            v-for="user in filteredUsers"
                            :key="user.id"
                            class="user-card"
                        >
                            <div class="user-card-header">
                                <div class="user-id-badge">#{{ user.id }}</div>
                                <div class="user-avatar-sm">
                                    <img
                                        v-if="resolveUserAvatar(user) && !brokenAvatars[user.id]"
                                        :src="resolveUserAvatar(user)"
                                        :alt="user.full_name"
                                        class="user-avatar-img"
                                        @error="brokenAvatars[user.id] = true"
                                    />
                                    <span v-else>{{ getInitials(user.full_name) }}</span>
                                </div>
                                <div class="user-name">{{ user.full_name || 'بدون نام' }}</div>
                            </div>

                            <div class="d-flex flex-wrap gap-1 mb-2">
                                <span
                                    v-for="role in getUserRoleBadges(user)"
                                    :key="role.key"
                                    class="badge rounded-pill"
                                    :class="role.badgeClass"
                                >
                                    {{ role.label }}
                                </span>
                            </div>

                            <div class="user-card-body">
                                <div class="user-info-row">
                                    <i class="bi bi-phone"></i>
                                    <span class="info-label">موبایل:</span>
                                    <span class="info-value">{{ user.mobile }}</span>
                                </div>
                                <div class="user-info-row">
                                    <i class="bi bi-person-vcard"></i>
                                    <span class="info-label">کدملی:</span>
                                    <span class="info-value">{{ user.national_code ?? '-' }}</span>
                                </div>
                                <div class="user-info-row">
                                    <i class="bi bi-calendar"></i>
                                    <span class="info-label">تاریخ تولد:</span>
                                    <span class="info-value">{{ user.birth_date ?? '-' }}</span>
                                </div>
                            </div>

                            <div class="user-card-actions">
                                <router-link :to="`/users/${user.id}/edit`" class="btn btn-sm btn-info flex-fill">
                                    <i class="bi bi-pen"></i>
                                    <span>ویرایش</span>
                                </router-link>
                                <router-link
                                    v-if="checkPermission(['manager_update'])"
                                    :to="`/users/managers/${user.id}/edit`"
                                    class="btn btn-sm btn-warning text-dark flex-fill"
                                >
                                    <i class="bi bi-person-badge"></i>
                                    <span>نقش‌ها</span>
                                </router-link>
                                <button class="btn btn-sm btn-danger flex-fill" @click="confirmDelete(user.id)">
                                    <i class="bi bi-trash3-fill"></i>
                                    <span>حذف</span>
                                </button>
                            </div>
                        </div>

                        <!-- حالت خالی -->
                        <div v-if="filteredUsers.length === 0" class="text-center py-5 text-muted">
                            <i class="bi bi-inbox fs-1 d-block mb-2"></i>
                            <p>کاربری یافت نشد</p>
                        </div>
                    </div>

                    <!-- Pagination -->
                    <b-pagination
                        v-model="currentPage"
                        :total-rows="users.total"
                        v-if="users.last_page && users.last_page != 1 && filters.roleType === 'all'"
                        :per-page="users.per_page"
                        @Update:modelValue="changePage"
                        align="center"
                        class="mt-3 pagination-responsive"
                    ></b-pagination>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, reactive, onMounted } from "vue";
import axios from "axios";
import Swal from "sweetalert2";
import { useRoute, useRouter } from "vue-router";
import { useAdmin } from '@/stores/modules/admin';

const store = useAdmin();
const checkPermission = store.checkPermission;
const router = useRouter();
const route = useRoute();

const users = ref({ data: [], total: 0, last_page: 1, per_page: 20 });
const managersList = ref([]);
const currentAdminUser = ref(null);
const loading = ref(false);
const filters = ref({ search: "", roleType: "all" });
const currentPage = ref(1);
const brokenAvatars = reactive({});
const bridgeAvatars = reactive({});

let abortController = null;
let searchTimer = null;

const getInitials = (name) => {
    const clean = String(name || "").trim();
    return clean ? clean.charAt(0) : "ک";
};

const normalizeAvatar = (raw) => {
    if (!raw || typeof raw !== "string") return "";
    const val = raw.trim();
    if (!val) return "";
    if (/^(https?:\/\/|data:image\/|blob:)/i.test(val)) return val;
    const clean = val.replace(/^\/+/, "");
    return clean.startsWith("storage_public/")
        ? `https://api.ehsanamirian.com/${clean}`
        : `https://api.ehsanamirian.com/storage_public/${clean}`;
};

const resolveUserAvatar = (user) => {
    if (user?.id && bridgeAvatars[user.id]) return bridgeAvatars[user.id];
    const direct = user?.avatar_url || user?.avatar || user?.photo || "";
    return direct ? normalizeAvatar(direct) : "";
};

const syncBridgeAvatar = async (user) => {
    const uid = user?.id;
    if (!uid || bridgeAvatars[uid]) return;
    try {
        const res = await fetch(`http://localhost:3001/api/user/avatar?userId=${encodeURIComponent(uid)}&phone=${encodeURIComponent(user?.mobile || "")}`);
        if (!res.ok) return;
        const data = await res.json();
        if (data?.avatar) {
            bridgeAvatars[uid] = data.avatar;
            brokenAvatars[uid] = false;
        }
    } catch {
        // ignore if local frontend bridge is offline
    }
};

const isManagerUser = (user) => {
    const roles = Array.isArray(user?.roles) ? user.roles : [];
    if (roles.some((r) => r?.slug && r.slug !== "customer")) return true;
    return Boolean(user?._isManager);
};

const getUserRoleBadges = (user) => {
    const roles = Array.isArray(user?.roles) ? user.roles : [];
    if (roles.length > 0) {
        return roles.map((r, idx) => {
            const slug = String(r?.slug || "").toLowerCase();
            let badgeClass = "bg-secondary text-white";
            if (slug === "superadmin" || slug === "admin") {
                badgeClass = "bg-danger text-white";
            } else if (slug !== "customer") {
                badgeClass = "bg-primary text-white";
            } else {
                badgeClass = "bg-light text-dark border";
            }
            return {
                key: r?.id ?? `${user.id}-${idx}`,
                label: r?.name || r?.slug || "کاربر",
                badgeClass,
            };
        });
    }
    if (user?._isManager) {
        return [{ key: "mgr", label: "مدیر سیستم", badgeClass: "bg-primary text-white" }];
    }
    return [{ key: "cust", label: "مشتری / کاربر عادی", badgeClass: "bg-light text-dark border" }];
};

const mergedUsers = computed(() => {
    const map = new Map();
    const customerRows = Array.isArray(users.value?.data) ? users.value.data : [];

    for (const u of customerRows) {
        if (u?.id != null) {
            map.set(Number(u.id), { ...u });
        }
    }

    for (const m of managersList.value || []) {
        if (m?.id == null) continue;
        const id = Number(m.id);
        const existing = map.get(id) || {};
        map.set(id, {
            ...existing,
            ...m,
            roles: (Array.isArray(m.roles) && m.roles.length > 0) ? m.roles : (existing.roles || []),
            _isManager: true,
        });
    }

    if (currentAdminUser.value?.id != null) {
        const id = Number(currentAdminUser.value.id);
        const existing = map.get(id) || {};
        map.set(id, {
            ...existing,
            ...currentAdminUser.value,
            roles: (Array.isArray(currentAdminUser.value.roles) && currentAdminUser.value.roles.length > 0)
                ? currentAdminUser.value.roles
                : (existing.roles || []),
            _isManager: true,
        });
    }

    return Array.from(map.values()).sort((a, b) => Number(a.id) - Number(b.id));
});

const filteredUsers = computed(() => {
    const q = String(filters.value.search || "").trim().toLowerCase();
    return mergedUsers.value.filter((u) => {
        if (filters.value.roleType === "managers" && !isManagerUser(u)) return false;
        if (filters.value.roleType === "customers" && isManagerUser(u)) return false;
        if (!q) return true;
        const name = String(u.full_name || "").toLowerCase();
        const mobile = String(u.mobile || "").toLowerCase();
        const ncode = String(u.national_code || "").toLowerCase();
        return name.includes(q) || mobile.includes(q) || ncode.includes(q);
    });
});

const getUsers = async (page = 1) => {
    loading.value = true;

    if (abortController) {
        abortController.abort();
    }
    abortController = new AbortController();

    try {
        const [usersRes, managersRes, adminInfoRes] = await Promise.allSettled([
            axios.get("/users", {
                params: {
                    page,
                    search: filters.value.search,
                },
                signal: abortController.signal,
            }),
            axios.get("/user-managers", {
                params: {
                    search: filters.value.search,
                },
                signal: abortController.signal,
            }),
            axios.get("/admin-info", {
                signal: abortController.signal,
            }),
        ]);

        if (usersRes.status === "fulfilled") {
            users.value = usersRes.value.data;
            currentPage.value = usersRes.value.data.current_page || 1;
        }
        if (managersRes.status === "fulfilled") {
            const mData = managersRes.value.data;
            managersList.value = Array.isArray(mData) ? mData : (Array.isArray(mData?.data) ? mData.data : []);
        }
        if (adminInfoRes.status === "fulfilled" && adminInfoRes.value.data?.user) {
            currentAdminUser.value = adminInfoRes.value.data.user;
        }

        mergedUsers.value.forEach((u) => syncBridgeAvatar(u));
    } catch (error) {
        if (!axios.isCancel(error)) {
            console.error("خطا در دریافت کاربران:", error);
        }
    } finally {
        loading.value = false;
    }
};

const onSearchInput = () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
        getUsers(1);
    }, 300);
};

const changePage = (page) => {
    if (page) {
        router.replace({ name: route.name, query: { page } });
        getUsers(page);
    }
};

const confirmDelete = (id) => {
    Swal.fire({
        title: "آیا مطمئن هستید؟",
        text: "این عملیات قابل بازگشت نیست!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "بله، حذف شود",
        cancelButtonText: "انصراف",
    }).then(async (result) => {
        if (result.isConfirmed) {
            await axios.delete(`/users/${id}`);
            getUsers(currentPage.value);
            Swal.fire("حذف شد!", "کاربر موردنظر با موفقیت حذف شد.", "success");
        }
    });
};

onMounted(() => {
    currentPage.value = Number(route.query.page) || 1;
    getUsers(currentPage.value);
});
</script>

<style scoped>
.header-card .card-header {
    padding: 16px 20px;
    background: transparent;
    border-bottom: 2px solid #f8f9fa;
}

.page-title {
    font-weight: 700;
    color: #2d3436;
    font-size: 1.4rem;
    display: flex;
    align-items: center;
    gap: 8px;
}

.add-btn {
    white-space: nowrap;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    justify-content: center;
}

.search-input {
    border-radius: 10px;
    padding: 10px 14px;
    border: 1px solid #e0e0e0;
    transition: all 0.2s ease;
}

.search-input:focus {
    border-color: #6c5ce7;
    box-shadow: 0 0 0 3px rgba(108, 92, 231, 0.1);
}

.user-avatar-sm {
    width: 34px;
    height: 34px;
    border-radius: 50%;
    background: #eef0f7;
    color: #3b4256;
    font-weight: 700;
    font-size: 0.85rem;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    flex-shrink: 0;
}

.user-avatar-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.table {
    margin-bottom: 0;
}

.table thead th {
    background: #f8f9fa;
    font-weight: 600;
    color: #2d3436;
    white-space: nowrap;
    font-size: 0.9rem;
}

.table tbody td {
    vertical-align: middle;
    font-size: 0.9rem;
}

.user-cards {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.user-card {
    background: #fff;
    border: 1px solid #e9ecef;
    border-radius: 12px;
    padding: 14px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.user-card-header {
    display: flex;
    align-items: center;
    gap: 10px;
    padding-bottom: 10px;
    border-bottom: 1px solid #f0f0f0;
    margin-bottom: 10px;
}

.user-id-badge {
    background: linear-gradient(135deg, #6c5ce7, #a29bfe);
    color: white;
    font-size: 0.75rem;
    font-weight: 700;
    padding: 4px 10px;
    border-radius: 20px;
    flex-shrink: 0;
}

.user-name {
    font-weight: 700;
    color: #2d3436;
    font-size: 1rem;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.user-card-body {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-bottom: 12px;
}

.user-info-row {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 0.85rem;
}

.user-info-row i {
    color: #6c5ce7;
    font-size: 0.95rem;
    width: 18px;
    text-align: center;
    flex-shrink: 0;
}

.info-label {
    color: #6c757d;
    flex-shrink: 0;
}

.info-value {
    color: #2d3436;
    font-weight: 600;
    margin-right: auto;
    word-break: break-word;
    text-align: left;
    direction: ltr;
}

.user-card-actions {
    display: flex;
    gap: 6px;
    padding-top: 10px;
    border-top: 1px solid #f0f0f0;
}

.user-card-actions .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    font-size: 0.75rem;
    padding: 6px 8px;
    white-space: nowrap;
}

.pagination-responsive {
    flex-wrap: wrap;
    justify-content: center;
}

@media (max-width: 767.98px) {
    .page-title {
        font-size: 1.15rem;
    }
}

@media (min-width: 768px) {
    .user-cards {
        display: none;
    }
}
</style>
