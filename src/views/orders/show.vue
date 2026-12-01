<template>
    <b-container fluid class="py-4" v-if="checkPermission(['order_view'])">
        <b-row>
            <!-- ستون جزئیات سفارش -->
            <b-col cols="12" lg="4">
                <b-card header="جزئیات سفارش" class="mb-3">
                    <ul class="list-unstyled mb-0">
                        <li><strong>مشتری:</strong> {{ order.user?.full_name || "-" }}</li>
                        <li v-if="order.user?.mobile"><strong>موبایل مشتری:</strong> <span dir="ltr">{{ order.user.mobile }}</span></li>
                        <template v-if="hasShippingInfo">
                            <li><strong>نام گیرنده:</strong> {{ order.receiver_name || order.address?.receiver_name || order.user?.full_name || "-" }}</li>
                            <li><strong>شماره تماس گیرنده:</strong> <span dir="ltr">{{ order.receiver_mobile || order.address?.phone || order.user?.mobile || "-" }}</span></li>
                            <li v-if="resolvedProvinceCity"><strong>استان / شهر:</strong> {{ resolvedProvinceCity }}</li>
                            <li><strong>کد پستی:</strong> <span dir="ltr">{{ order.postal_code || order.address?.postal_code || "-" }}</span></li>
                            <li><strong>نشانی پستی:</strong> {{ resolvedShippingAddress }}</li>
                        </template>
                        <li><strong>روش حمل / تحویل:</strong> {{ resolvedShippingMethod }}</li>
                        <li><strong>روش پرداخت:</strong> {{ paymentMethods[order.payment_method] || order.payment_method || "-" }}</li>
                        <li v-if="Number(order.wallet_payment) > 0"><strong>پرداخت از کیف پول:</strong> {{ formatPrice(order.wallet_payment) }}</li>
                        <li v-if="Number(order.online_payment) > 0"><strong>پرداخت آنلاین:</strong> {{ formatPrice(order.online_payment) }}</li>
                    </ul>
                </b-card>
            </b-col>
            <!-- ستون خلاصه سفارش -->
            <b-col cols="12" lg="4">
                <b-card header="خلاصه سفارش" class="mb-3">
                    <ul class="list-unstyled mb-0">
                        <li><strong>جمع جزء:</strong> {{ formatPrice(order.subtotal) }}</li>
                        <li><strong>تخفیف:</strong> {{ formatPrice(order.discount_amount) }}</li>
                        <li><strong>هزینه ارسال:</strong> {{ resolvedShippingCostLabel }}</li>
                        <li class="mt-2">
                            <strong class="h5">جمع کل:</strong>
                            <span class="h5">{{ formatPrice(order.total) }}</span>
                        </li>
                    </ul>
                </b-card>
            </b-col>
            <!-- ستون وضعیت‌ها -->
            <b-col cols="12" lg="4">
                <b-card header="وضعیت‌ها" class="mb-3">
                    <b-form-group label="وضعیت سفارش" label-for="order-status">
                        <b-form-select id="order-status" v-model="order.status" :options="orderStatusOptions" />
                    </b-form-group>

                    <b-form-group label="وضعیت پرداخت" label-for="payment-status">
                        <b-form-select id="payment-status" disabled v-model="order.payment_status"
                            :options="paymentStatusOptions" />
                    </b-form-group>

                    <b-button variant="primary" block class="mt-3" @click="updateOrder">
                        ذخیره تغییرات
                    </b-button>
                </b-card>
            </b-col>
        </b-row>
        <b-row>
            <!-- ستون آیتم‌های سفارش -->
            <b-col cols="12" lg="12">
                <b-card header="آیتم‌های سفارش">
                    <div class="card-body table-responsive">
                        <table class="table table-bordered align-middle text-center">
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>محصول</th>
                                    <th>تصویر</th>
                                    <th>تعداد</th>
                                    <th>قیمت واحد (تومان)</th>
                                    <th>مجموع (تومان)</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr v-for="(item, index) in displayItems" :key="item.id || index">
                                    <td>{{ index + 1 }}</td>
                                    <td>{{ getProductTitle(item) }}</td>
                                    <td>
                                        <img
                                            v-if="getProductImage(item)"
                                            :src="getProductImage(item)"
                                            :alt="getProductTitle(item)"
                                            style="width: 56px; height: 56px; object-fit: cover; border-radius: 8px;"
                                        />
                                        <span v-else class="text-muted">-</span>
                                    </td>
                                    <td>{{ Number(item.quantity || 1).toLocaleString("fa-IR") }}</td>
                                    <td>{{ Number(item.price || 0).toLocaleString("fa-IR") }}</td>
                                    <td>{{ Number((item.quantity || 1) * (item.price || 0)).toLocaleString("fa-IR") }}</td>
                                </tr>
                                <tr v-if="displayItems.length === 0">
                                    <td colspan="6" class="text-center text-muted">آیتمی برای این سفارش ثبت نشده است</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </b-card>
            </b-col>
        </b-row>
    </b-container>
</template>

<script setup>
import { ref, computed, onMounted } from "vue"
import axios from "axios"
import { toast } from "vue3-toastify"
import "vue3-toastify/dist/index.css"
import { useRoute } from "vue-router"

import { useAdmin } from '@/stores/modules/admin';
const store = useAdmin();
const checkPermission = store.checkPermission;
const route = useRoute();
const order = ref({ items: [] })

const orderStatusOptions = [
    { value: "pending", text: "در انتظار" },
    { value: "reserved", text: "رزرو شده" },
    { value: "processing", text: "در حال پردازش" },
    { value: "shipped", text: "ارسال شده" },
    { value: "completed", text: "تکمیل شده" },
    { value: "canceled", text: "لغو شده" },
    { value: "cancelled", text: "لغو شده" },
    { value: "returned", text: "مرجوع شده" },
]

const paymentMethods = {
    online: "پرداخت آنلاین",
    wallet: "کیف پول",
    hybrid: "ترکیبی (کیف پول + آنلاین)",
    cod: "پرداخت در محل",
}

const paymentStatusOptions = [
    { value: "pending", text: "در انتظار پرداخت" },
    { value: "paid", text: "پرداخت شده" },
    { value: "failed", text: "ناموفق" },
    { value: "refunded", text: "برگشت داده شده" },
]

const hasShippingInfo = computed(() => {
    const o = order.value || {}
    return Boolean(o.shipping_address || o.postal_code || o.receiver_name || o.address || o.province_id || o.city_id)
})

const resolvedProvinceCity = computed(() => {
    const o = order.value || {}
    const prov = o.province?.name || o.address?.province?.name || ""
    const city = o.city?.name || o.address?.city?.name || ""
    return [prov, city].filter(Boolean).join(" - ")
})

const resolvedShippingAddress = computed(() => {
    const o = order.value || {}
    if (o.shipping_address) return o.shipping_address
    if (o.address) {
        return [o.address.province?.name, o.address.city?.name, o.address.address_line]
            .filter(Boolean)
            .join(" - ")
    }
    return "-"
})

const resolvedShippingMethod = computed(() => {
    const o = order.value || {}
    const title = o.shipping_method_title || o.shipping_method?.title || o.shipping_method?.name
    if (title) {
        if (o.shipping_pricing_type === "cod") return `${title} (پس‌کرایه / پرداخت در محل)`
        if (o.shipping_pricing_type === "free") return `${title} (رایگان)`
        return title
    }
    if (o.shipping_address || o.postal_code) return "ارسال پستی"
    const pType = o.product?.product_type?.slug || o.product?.productType?.slug || ""
    if (pType === "printed-book") return "نسخه دیجیتال (PDF)"
    return "تحویل آنلاین / دیجیتال"
})

const resolvedShippingCostLabel = computed(() => {
    const o = order.value || {}
    if (o.shipping_pricing_type === "cod") {
        return "پس‌کرایه (پرداخت درب منزل)"
    }
    if (o.shipping_pricing_type === "free") {
        return "رایگان"
    }
    return formatPrice(o.shipping_cost)
})

const displayItems = computed(() => {
    const o = order.value || {}
    if (Array.isArray(o.items) && o.items.length > 0) {
        return o.items
    }
    if (o.product) {
        const qty = Math.max(1, Number(o.quantity || 1))
        const totalSubtotal = Number(o.subtotal ?? o.total ?? 0)
        const unitPrice = totalSubtotal > 0
            ? Math.round(totalSubtotal / qty)
            : Number(o.product.final_price || o.product.sale_price || o.product.price || 0)

        return [{
            id: `direct-${o.id}`,
            product: o.product,
            quantity: qty,
            price: unitPrice,
            main_image: o.product.main_image || o.product.image || null,
        }]
    }
    return []
})

const fetchOrder = async () => {
    try {
        const { data } = await axios.get(`/orders/${route.params.id}`)
        order.value = data.data
    } catch (e) {
        toast.error("خطا در گرفتن اطلاعات سفارش")
    }
}

const updateOrder = async () => {
    try {
        let fd = new FormData();
        fd.append("status", order.value.status)
        await axios.post(`/orders-change-status/${order.value.id}`, fd)
        toast.success("سفارش با موفقیت بروزرسانی شد")
    } catch (e) {
        toast.error("خطا در بروزرسانی سفارش")
    }
}

onMounted(fetchOrder)

function getProductTitle(item) {
    const product = item.product || {}
    let title = product.title || "محصول"
    const pType = product.product_type?.slug || product.productType?.slug || ""
    if (pType === "printed-book") {
        let meta = product.book_meta
        if (typeof meta === "string") {
            try { meta = JSON.parse(meta) } catch { meta = {} }
        }
        const fmt = meta?.format || (order.value?.shipping_address ? "printed" : "pdf")
        title += fmt === "pdf" ? " [نسخه دیجیتال PDF]" : " [نسخه چاپی]"
    }
    if (item.variant && Array.isArray(item.variant.values) && item.variant.values.length) {
        title += ` [${item.variant.values.map(att => att.value).join("-")}]`
    }
    return title
}

function getProductImage(item) {
    const rawImg = item.main_image || item.product?.main_image || item.product?.image || ""
    if (!rawImg) return ""
    if (rawImg.startsWith("http://") || rawImg.startsWith("https://")) {
        return rawImg
    }
    const cleanPath = rawImg.replace(/^\/+/, "")
    if (cleanPath.startsWith("storage/")) {
        return `https://api.ehsanamirian.com/${cleanPath}`
    }
    return `https://api.ehsanamirian.com/storage/${cleanPath}`
}

const formatPrice = (val) => {
    if (!val) return "0 تومان"
    return new Intl.NumberFormat("fa-IR").format(val) + " تومان"
}
</script>

<style scoped>
ul li {
    margin-bottom: 0.5rem;
}
</style>