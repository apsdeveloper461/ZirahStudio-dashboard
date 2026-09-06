const API_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '') || 'http://localhost:4000'

export type Category = {
  id: string
  name: string
  slug: string
  description: string
  parent_id: string | null
  parent_name: string | null
  image_url: string | null
  banner_url: string | null
  status: string
  show_in_menu: boolean
  show_in_home: boolean
  sort_order: number
  created_at: string
  subcategories: number
  product_count: number
}

export type CategoryPayload = {
  name: string
  slug?: string
  description?: string
  parent_id?: string | null
  image_url?: string | null
  banner_url?: string | null
  status?: string
  show_in_menu?: boolean
  show_in_home?: boolean
  sort_order?: number
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {}),
    },
  })

  const body = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(body.error || 'Request failed')
  }
  return body as T
}

export function fetchCategories(type: 'all' | 'parent' | 'sub' = 'all') {
  return request<{ items: Category[] }>(`/api/categories?type=${type}`)
}

export function fetchCategory(id: string) {
  return request<{ item: Category }>(`/api/categories/${id}`)
}

export function createCategory(payload: CategoryPayload) {
  return request<{ item: Category }>('/api/categories', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateCategory(id: string, payload: CategoryPayload) {
  return request<{ item: Category }>(`/api/categories/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })
}

export async function uploadImage(file: File, folder = 'categories') {
  const signed = await request<{ signedUrl: string; url: string }>(
    '/api/uploads/sign',
    {
      method: 'POST',
      body: JSON.stringify({
        fileName: file.name,
        contentType: file.type || 'application/octet-stream',
        folder,
      }),
    },
  )
  const put = await fetch(signed.signedUrl, {
    method: 'PUT',
    headers: { 'Content-Type': file.type || 'application/octet-stream' },
    body: file,
  })
  if (!put.ok) throw new Error('Could not upload file')
  return signed.url
}

export function deleteCategory(id: string) {
  return request<{ ok: boolean }>(`/api/categories/${id}`, {
    method: 'DELETE',
  })
}

export function bulkCategories(
  ids: string[],
  action: 'activate' | 'deactivate' | 'delete',
) {
  return request<{ ok: boolean; count: number; status?: string }>(
    '/api/categories/bulk',
    {
      method: 'POST',
      body: JSON.stringify({ ids, action }),
    },
  )
}

export function reorderCategories(items: { id: string; sort_order: number }[]) {
  return request<{ ok: boolean }>('/api/categories/reorder', {
    method: 'PATCH',
    body: JSON.stringify({ items }),
  })
}

export function formatCategoryDate(iso: string) {
  return new Date(iso).toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

export type ProductColor = {
  name: string
  value: string
}

export type Product = {
  id: string
  name: string
  slug: string
  sku: string | null
  description: string
  short_description: string
  category_id: string | null
  category_ids: string[]
  category_links: { id: string; name: string; slug: string; parent_id: string | null }[]
  category_slugs: string[]
  parent_slugs: string[]
  category_name: string | null
  category_slug: string | null
  parent_category_name: string | null
  parent_category_slug: string | null
  image_url: string | null
  images: string[]
  videos: string[]
  video_url: string | null
  price: number
  sale_price: number | null
  cost_price: number | null
  stock: number
  stock_status: string
  low_stock_threshold: number
  allow_backorders: boolean
  status: string
  sizes: string[]
  size_bands: string[]
  size_letters: string[]
  pack_qty: number | null
  pack_display: 'unit' | 'pack' | null
  social_content?: string
  ads_content?: string
  dropship_url?: string
  colors: ProductColor[]
  features: string[]
  highlights: string[]
  details: string[]
  fabric_care: string[]
  brand: string
  material: string
  gender: string
  return_policy: string
  is_new: boolean
  is_best_seller: boolean
  show_in_home: boolean
  meta_title: string
  meta_description: string
  meta_keywords: string
  sort_order: number
  created_at: string
  rating: number
  review_count: number
  sold_count: number
  viewing_count: number
  fake_reviews: ProductReview[]
}

export type ProductReview = {
  name: string
  rating: number
  comment: string
  images?: string[]
  created_at?: string
}

export type ProductPayload = {
  name: string
  slug?: string
  sku?: string | null
  description?: string
  short_description?: string
  category_id?: string | null
  category_ids?: string[]
  image_url?: string | null
  images?: string[]
  videos?: string[]
  video_url?: string | null
  price?: number
  sale_price?: number | null
  cost_price?: number | null
  stock?: number
  stock_status?: string
  low_stock_threshold?: number
  allow_backorders?: boolean
  status?: string
  sizes?: string[] | { bands: string[]; letters: string[] }
  size_bands?: string[]
  size_letters?: string[]
  pack_qty?: number | null
  pack_display?: 'unit' | 'pack' | null
  social_content?: string | null
  ads_content?: string | null
  dropship_url?: string | null
  colors?: ProductColor[]
  features?: string[]
  highlights?: string[]
  details?: string[]
  fabric_care?: string[]
  brand?: string
  material?: string
  gender?: string
  return_policy?: string
  is_new?: boolean
  is_best_seller?: boolean
  show_in_home?: boolean
  meta_title?: string
  meta_description?: string
  meta_keywords?: string
  sort_order?: number
  rating?: number
  review_count?: number
  sold_count?: number
  viewing_count?: number
  fake_reviews?: ProductReview[]
}

export function fetchProducts() {
  return request<{ items: Product[] }>('/api/products?admin=1')
}

export function fetchProduct(id: string) {
  return request<{ item: Product }>(`/api/products/${id}?admin=1`)
}

export function createProduct(payload: ProductPayload) {
  return request<{ item: Product }>('/api/products', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateProduct(id: string, payload: ProductPayload) {
  return request<{ item: Product }>(`/api/products/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })
}

export function deleteProduct(id: string) {
  return request<{ ok: boolean }>(`/api/products/${id}`, {
    method: 'DELETE',
  })
}

export const formatProductDate = formatCategoryDate

export const categoryTones = [
  '#fce7f3',
  '#ede9fe',
  '#ffedd5',
  '#dcfce7',
  '#e0f2fe',
  '#f3f4f6',
]

export function categoryTone(name: string) {
  let hash = 0
  for (const char of name) hash = (hash + char.charCodeAt(0)) % categoryTones.length
  return categoryTones[hash]
}

export type PaymentSettings = {
  codEnabled: boolean
  bankEnabled: boolean
  bankName: string
  bankAccountNumber: string
  bankAccountHolder: string
  bankDiscount: number
}

export type StoreSettings = PaymentSettings & {
  siteName: string
  tagline: string
  email: string
  phone: string
  currency: string
  timezone: string
  dateFormat: string
  timeFormat: string
  logoUrl: string
  faviconUrl: string
  live: boolean
  maintenance: boolean
  maintenanceMsg: string
  adminName: string
  adminEmail: string
  adminPhone: string
  allowRegister: boolean
  emailVerify: boolean
  guestCheckout: boolean
  productReviews: boolean
  inventory: boolean
  lowStock: boolean
  footer: string
  trackingId: string
  storeAddress: string
  storeCity: string
  storeProvince: string
  storeCountry: string
  defaultShip: number
  freeShipMin: number
  leopard: boolean
  tcs: boolean
  taxOn: boolean
  taxRate: number
  fromEmail: string
  smtpHost: string
  smtpPort: string
  smsProvider: string
  smsSender: string
  facebook: string
  instagram: string
  tiktok: string
  metaTitle: string
  metaDesc: string
}

export function fetchPaymentSettings() {
  return request<{ item: PaymentSettings }>('/api/settings/payment')
}

export function updatePaymentSettings(payload: Partial<PaymentSettings>) {
  return request<{ item: PaymentSettings }>('/api/settings/payment', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })
}

export function fetchStoreSettings() {
  return request<{ item: StoreSettings }>('/api/settings', { cache: 'no-store' })
}

export function updateStoreSettings(payload: Partial<StoreSettings>) {
  return request<{ item: StoreSettings }>('/api/settings', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })
}

export type AdminOrderItem = {
  id: string
  productId?: string
  name: string
  image?: string
  size: string
  color: string
  price: number
  qty: number
  dropshipUrl?: string
}

export type AdminOrder = {
  id: string
  orderNumber: string
  customerName: string
  email: string
  phone: string
  address: string
  city: string
  paymentMethod: string
  paymentStatus: string
  paymentVerified: boolean
  status: string
  subtotal: number
  shipping: number
  discount: number
  total: number
  payerName: string
  transactionId: string
  screenshotUrl: string
  verifyBy: string | null
  verifiedAt: string | null
  note: string
  trackingNumber: string
  courier: string
  createdAt: string
  profit?: number
  items: AdminOrderItem[]
}

export function fetchAdminOrders() {
  return request<{ items: AdminOrder[] }>('/api/orders')
}

export function updateAdminOrder(
  id: string,
  payload: {
    status?: string
    trackingNumber?: string
    courier?: string
    note?: string
    customerName?: string
    email?: string
    phone?: string
    address?: string
    city?: string
    paymentMethod?: string
    shipping?: number
    discount?: number
    profit?: number
    items?: { id: string; name?: string; size?: string; color?: string; price?: number; qty?: number }[]
  },
) {
  return request<{ item: AdminOrder }>(`/api/orders/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })
}

export function deleteAdminOrder(id: string) {
  return request<{ ok: boolean; orderNumber?: string }>(`/api/orders/${id}`, {
    method: 'DELETE',
  })
}

export function verifyAdminOrder(id: string) {
  return request<{ item: AdminOrder }>(`/api/orders/${id}/verify`, {
    method: 'PATCH',
  })
}

export type ShopCustomer = {
  id: string
  name: string
  email: string
  phone: string
  isGuest?: boolean
  createdAt?: string
  address?: string
  city?: string
  orders?: {
    id: string
    orderNumber: string
    date: string
    status: string
    total: number
    payment: string
    items: string
    coupon?: string
    address?: string
    city?: string
  }[]
  reviews?: {
    product: string
    rating: number
    date: string
    comment: string
  }[]
  pendingReviews?: {
    product: string
    purchasedOn: string
    orderId: string
  }[]
  categories?: { name: string; count: number }[]
}

export type AdminNotification = {
  id: string
  type: 'order' | 'customer' | 'user' | 'review' | 'coupon' | 'contact'
  title: string
  detail: string
  href: string
  createdAt: string
}

export function fetchAdminNotifications() {
  return request<{
    items: AdminNotification[]
    counts: {
      orders: number
      customers: number
      users: number
      coupons: number
      reviews: number
      messages: number
    }
  }>('/api/notifications')
}

export type AdminCoupon = {
  id: string
  code: string
  eventName: string
  name: string
  description: string
  type: 'Percentage' | 'Fixed Amount' | 'Free Shipping'
  value: number
  appliesTo: 'All Products' | 'Selected Products'
  eligibility: 'All Customers' | 'Selected Customers'
  minOrder: number | null
  maxDiscount: number | null
  usageLimit: number | null
  used: number
  perCustomer: number | null
  startDate: string
  endDate: string
  active: boolean
  status: string
  productIds: string[]
  products: { id: string; name: string }[]
  customerIds: string[]
  customers: { id: string; name: string; email?: string; phone?: string }[]
}

export function fetchCustomers() {
  return request<{ items: ShopCustomer[] }>('/api/customers')
}

export function fetchCoupons() {
  return request<{ items: AdminCoupon[] }>('/api/coupons')
}

export function createCoupon(payload: Record<string, unknown>) {
  return request<{ item: AdminCoupon }>('/api/coupons', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateCoupon(id: string, payload: Record<string, unknown>) {
  return request<{ item: AdminCoupon }>(`/api/coupons/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })
}

export function deleteCouponApi(id: string) {
  return request<{ ok: boolean }>(`/api/coupons/${id}`, {
    method: 'DELETE',
  })
}

export type AdminReview = {
  id: string
  title: string
  comment: string
  rating: number
  product: string
  productId?: string
  sku: string
  customer: string
  email: string
  phone: string
  verified: boolean
  status: 'Approved' | 'Pending' | 'Disapproved'
  date: string
  time: string
  photos: string[]
  adminNote: string
}

export function fetchAdminReviews() {
  return request<{ items: AdminReview[] }>('/api/reviews')
}

export function updateAdminReview(
  id: string,
  payload: { status?: AdminReview['status']; adminNote?: string },
) {
  return request<{ ok: boolean }>(`/api/reviews/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })
}

export function deleteAdminReview(id: string) {
  return request<{ ok: boolean }>(`/api/reviews/${id}`, {
    method: 'DELETE',
  })
}

export type AdminSale = {
  id: string
  name: string
  description: string
  type: 'Percentage' | 'Fixed Amount' | 'Tiered'
  valueLabel: string
  value: number
  appliesTo: string
  status: 'Active' | 'Scheduled' | 'Expired'
  startDate: string
  endDate: string
  noExpiry: boolean
  used: number
  usageLimit: number | null
  minOrder?: number
  orders: number
  revenue: number
  discountGiven: number
  tone: string
  code?: string
  source?: 'coupon' | 'product' | 'bank'
  startRaw?: string
  endRaw?: string
}

export function fetchAdminSales() {
  return request<{
    items: AdminSale[]
    activity: { title: string; detail: string; date: string }[]
  }>('/api/sales')
}

export type ReportSlice = {
  name: string
  value: number
  percent: number
  color: string
}

export type AdminReports = {
  range: string
  kpis: { title: string; value: string; change: string; up: boolean }[]
  salesSeries: { label: string; value: number }[]
  ordersSeries: { label: string; value: number }[]
  salesByCategory: ReportSlice[]
  salesByPayment: ReportSlice[]
  topProducts: { name: string; orders: number; revenue: number; tone: string }[]
  orderStatus: ReportSlice[]
  customers: { label: string; value: string; change: string; up: boolean }[]
  coupons: { label: string; value: string }[]
  refunds: { label: string; value: string }[]
  refundOrders: { id: string; status: string; total: number; date: string }[]
  summary: { label: string; value: string }[]
}

export function fetchAdminReports() {
  return request<AdminReports>('/api/reports')
}

export type AdminVisitors = {
  range: string
  kpis: { title: string; value: string; change: string; up: boolean }[]
  series: { label: string; value: number }[]
  sources: { name: string; percent: number; color: string }[]
  devices: { name: string; percent: number; color: string }[]
  countries: { name: string; percent: number; visitors: number }[]
  newVsReturning: { name: string; percent: number; color: string }[]
  topPages: { path: string; views: number }[]
  days: {
    date: string
    visitors: number
    unique: number
    sessions: number
    pageViews: number
    duration: string
    bounce: string
    newVisitors: number
    returning: number
  }[]
  live: {
    count: number
    pages: { path: string; count: number }[]
    pulse: number[]
  }
}

export function fetchAdminVisitors() {
  return request<AdminVisitors>('/api/visits')
}

export type AdminContactMessage = {
  id: string
  name: string
  email: string
  subject: string
  subjectLabel: string
  message: string
  status: 'New' | 'Replied'
  reply: string
  repliedAt: string | null
  createdAt: string
}

export function fetchContactMessages() {
  return request<{ items: AdminContactMessage[] }>('/api/contact')
}

export function sendContactReply(id: string, reply: string) {
  return request<{ item: AdminContactMessage; ok: boolean }>(`/api/contact/${id}/reply`, {
    method: 'POST',
    body: JSON.stringify({ reply }),
  })
}

export type FinancePeriod = {
  profit: number
  ads: number
  net: number
}

export type AdSpendItem = {
  id: string
  productId: string
  productName: string
  amount: number
  date: string
  note: string
}

export type FinanceSummary = {
  today: FinancePeriod
  week: FinancePeriod
  month: FinancePeriod
  all: FinancePeriod
  dailySeries: { day: string; profit: number; ads: number }[]
  deliveredProfits: { orderId: string; orderNumber: string; amount: number; day: string }[]
  adsByProduct: { productId: string; productName: string; amount: number }[]
  adsSpend: AdSpendItem[]
}

export function fetchFinance() {
  return request<FinanceSummary>('/api/finance')
}

export function createAdSpend(payload: {
  productId?: string
  productName?: string
  amount: number
  date?: string
  note?: string
}) {
  return request<FinanceSummary & { item: AdSpendItem }>('/api/finance/ads', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function deleteAdSpend(id: string) {
  return request<FinanceSummary>(`/api/finance/ads/${id}`, {
    method: 'DELETE',
  })
}
