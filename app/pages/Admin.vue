<script setup lang="ts">
import { computed, ref } from 'vue';

definePageMeta({
  middleware: 'admin'
})
useHead({ title: 'Админ-панель | Заявки' })

interface Order {
  id_order: number;
  date: string;
  start_date: string | null;
  payment_method: string | null;
  feedback: string | null;
  id_status: number;
  status_name: string;
  id_user: number;
  login: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string | null;
  course_name: string;
  id_cours: number;
}

const { data: orders, refresh, pending } = useFetch<Order[]>('/api/admin/orders')

const STATUS_MAP: Record<number, { label: string; color: string }> = {
  1: { label: 'Новая', color: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40' },
  2: { label: 'Идет обучение', color: 'bg-blue-500/20 text-blue-300 border-blue-500/40' },
  3: { label: 'Обучение завершено', color: 'bg-green-500/20 text-green-300 border-green-500/40' },
}

const updatingId = ref<number | null>(null)

// Toast System
const toastMsg = ref('')
const toastVisible = ref(false)
const toastType = ref<'success' | 'error'>('success')

function showToast(msg: string, isError = false) {
  toastMsg.value = msg
  toastType.value = isError ? 'error' : 'success'
  toastVisible.value = true
  setTimeout(() => { toastVisible.value = false }, 3000)
}

// Filter / sort / pagination
const search = ref('')
const filterStatus = ref('')
const currentPage = ref(1)
const itemsPerPage = 5

const filteredOrders = computed(() => {
  if (!orders.value) return []
  return orders.value.filter(o => {
    const matchSearch = !search.value || [o.login, o.first_name, o.last_name, o.email, o.course_name]
      .some(f => f?.toLowerCase().includes(search.value.toLowerCase()))
    const matchStatus = !filterStatus.value || o.id_status === Number(filterStatus.value)
    return matchSearch && matchStatus
  })
})

const totalPages = computed(() => Math.ceil(filteredOrders.value.length / itemsPerPage))

const paginatedOrders = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage
  return filteredOrders.value.slice(start, start + itemsPerPage)
})

// Reset to page 1 on filter
watch([search, filterStatus], () => { currentPage.value = 1 })

async function changeStatus(order: Order, newStatusStr: string) {
  if (!newStatusStr) return
  const newStatus = Number(newStatusStr)
  updatingId.value = order.id_order
  try {
    const response: any = await $fetch('/api/admin/update-status', {
      method: 'POST',
      body: { id_order: order.id_order, id_status: newStatus }
    })

    // Update local state directly so we don't have to fully re-fetch immediately for UI snappy-ness
    order.id_status = newStatus
    order.status_name = STATUS_MAP[newStatus]?.label || 'Обновлено'

    showToast(`Статус заявки #${order.id_order} изменен`)
  } catch (e: any) {
    showToast('Ошибка: ' + (e.data?.statusMessage || e.message), true)
  } finally {
    updatingId.value = null
  }
}

async function logout() {
  await $fetch('/api/auth/logout', { method: 'POST' })
  navigateTo('/Login')
}

function formatDate(d: string) {
  return new Date(d).toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}
</script>

<template>
  <div class="min-h-screen bg-slate-950 text-gray-100 font-sans antialiased relative">

    <!-- Toast Notification -->
    <Transition enter-active-class="transition duration-300 ease-out transform"
      enter-from-class="-translate-y-4 opacity-0" enter-to-class="translate-y-0 opacity-100"
      leave-active-class="transition duration-200 ease-in transform" leave-from-class="translate-y-0 opacity-100"
      leave-to-class="-translate-y-4 opacity-0">
      <div v-if="toastVisible" class="fixed top-4 right-4 z-50 rounded-xl shadow-2xl p-4 border flex items-center gap-3"
        :class="toastType === 'success' ? 'bg-green-900/90 border-green-500/50 text-green-100' : 'bg-red-900/90 border-red-500/50 text-red-100'">
        <svg v-if="toastType === 'success'" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
        </svg>
        <svg v-else class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
        </svg>
        <span class="font-medium text-sm">{{ toastMsg }}</span>
      </div>
    </Transition>

    <!-- Header -->
    <header class="bg-slate-900/80 border-b border-white/10 backdrop-blur-xl sticky top-0 z-10">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
        <div class="flex items-center gap-3">
          <div
            class="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
            <span class="font-bold text-white text-xs">АДМ</span>
          </div>
          <h1 class="text-lg font-bold text-white tracking-wide">Система управления заявками</h1>
        </div>
        <div class="flex items-center gap-4">
          <button @click="logout"
            class="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-red-600/20 hover:bg-red-600/40 border border-red-500/40 text-red-300 text-xs font-bold transition-all">
            Завершить сеанс
          </button>
        </div>
      </div>
    </header>

    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <!-- Stats -->
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        <div class="bg-white/5 border border-white/10 rounded-2xl p-4" v-for="(stat, i) in [
          { label: 'Всего заявок', value: orders?.length ?? 0, color: 'text-white' },
          { label: 'Новые', value: orders?.filter(o => o.id_status === 1).length ?? 0, color: 'text-indigo-400' },
          { label: 'В процессе', value: orders?.filter(o => o.id_status === 2).length ?? 0, color: 'text-blue-400' },
          { label: 'Завершены', value: orders?.filter(o => o.id_status === 3).length ?? 0, color: 'text-green-400' },
        ]" :key="i">
          <p class="text-xs text-gray-400 mb-1">{{ stat.label }}</p>
          <p class="text-2xl font-bold" :class="stat.color">{{ stat.value }}</p>
        </div>
      </div>

      <!-- Filters -->
      <div class="flex flex-col md:flex-row justify-between items-end md:items-center gap-4 mb-6">
        <div class="flex flex-col sm:flex-row gap-3 w-full md:w-auto flex-1">
          <div class="relative flex-1 max-w-md">
            <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none"
              stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0" />
            </svg>
            <input v-model="search" type="text" placeholder="Поиск (имя, логин, курс)..."
              class="w-full pl-9 pr-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all" />
          </div>
          <select v-model="filterStatus"
            class="px-4 py-2 rounded-xl bg-slate-800 border border-white/10 text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all">
            <option value="">Все статусы</option>
            <option value="1">Новая</option>
            <option value="2">Идет обучение</option>
            <option value="3">Обучение завершено</option>
          </select>
        </div>
        <button @click="() => refresh()"
          class="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-gray-300 text-sm hover:bg-white/10 transition-all flex items-center gap-2">
          <svg class="w-4 h-4" :class="{ 'animate-spin': pending }" fill="none" stroke="currentColor"
            viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Обновить
        </button>
      </div>

      <!-- Loading / Empty -->
      <div v-if="pending" class="flex items-center justify-center py-20 text-indigo-400">
        Загрузка заявок...
      </div>
      <div v-else-if="!filteredOrders.length" class="text-center py-20 text-gray-500">
        Заявок не найдено.
      </div>

      <!-- Orders Table -->
      <div v-else class="overflow-x-auto rounded-2xl border border-white/10 shadow-2xl bg-white/[0.02]">
        <table class="w-full text-sm">
          <thead class="bg-black/20 text-gray-400 uppercase text-[10px] sm:text-xs tracking-widest font-bold">
            <tr>
              <th class="px-4 py-4 text-left">Студент</th>
              <th class="px-4 py-4 text-left">Курс / Оплата</th>
              <th class="px-4 py-4 text-left">Статус</th>
              <th class="px-4 py-4 text-left">Управление</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-white/5">
            <tr v-for="order in paginatedOrders" :key="order.id_order" class="hover:bg-white/[0.04] transition-colors">

              <td class="px-4 py-4 align-top">
                <div class="font-bold text-white text-sm">{{ order.last_name }} {{ order.first_name }}</div>
                <div class="text-xs text-indigo-300 font-mono mt-0.5">@{{ order.login }}</div>
                <div class="text-xs text-gray-400 mt-2">{{ order.email }}</div>
                <div class="text-xs text-gray-400">{{ order.phone || '—' }}</div>
              </td>

              <td class="px-4 py-4 align-top">
                <div class="font-medium text-pink-300 mb-2 leading-tight max-w-[200px]">{{ order.course_name }}</div>
                <div class="text-[11px] text-gray-400 space-y-1">
                  <p><span class="opacity-70">Старт:</span> <span class="text-white">{{ order.start_date || 'Не указан'
                      }}</span></p>
                  <p><span class="opacity-70">Оплата:</span> <span class="text-white">{{ order.payment_method || 'Не указан' }}</span></p>
                  <p><span class="opacity-70">Создано:</span> {{ formatDate(order.date) }}</p>
                </div>
              </td>

              <td class="px-4 py-4 align-top">
                <span
                  class="inline-flex items-center px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider border"
                  :class="STATUS_MAP[order.id_status]?.color">
                  {{ STATUS_MAP[order.id_status]?.label ?? 'Неизвестно' }}
                </span>

                <div v-if="order.feedback" class="mt-4">
                  <span class="text-[10px] text-gray-500 uppercase tracking-widest mb-1 block">Отзыв</span>
                  <p
                    class="text-xs text-indigo-200 italic border-l-2 border-indigo-500/50 pl-2 bg-indigo-500/10 py-1 pr-2 rounded-r-md">
                    "{{ order.feedback }}"
                  </p>
                </div>
              </td>

              <td class="px-4 py-4 align-top">
                <div class="flex items-center gap-2 max-w-[200px]">
                  <select :disabled="updatingId === order.id_order" :value="order.id_status"
                    @change="changeStatus(order, ($event.target as HTMLSelectElement).value)"
                    class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/20 text-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all disabled:opacity-50">
                    <option value="1">Перевести в: Новая</option>
                    <option value="2">Перевести в: Идет обучение</option>
                    <option value="3">Перевести в: Обучение завершено</option>
                  </select>
                  <svg v-if="updatingId === order.id_order" class="animate-spin shrink-0 w-4 h-4 text-purple-400"
                    fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                    <path class="opacity-75" fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div v-if="totalPages > 1"
        class="mt-6 flex items-center justify-between bg-white/5 border border-white/10 rounded-2xl px-6 py-3">
        <span class="text-sm text-gray-400">
          Страница <span class="font-bold text-white">{{ currentPage }}</span> из <span class="font-bold text-white">{{
            totalPages }}</span>
        </span>
        <div class="flex gap-2">
          <button @click="currentPage--" :disabled="currentPage === 1"
            class="px-4 py-2 rounded-xl bg-slate-800 text-white text-sm font-medium hover:bg-slate-700 disabled:opacity-30 disabled:hover:bg-slate-800 transition-colors">
            Назад
          </button>
          <button @click="currentPage++" :disabled="currentPage === totalPages"
            class="px-4 py-2 rounded-xl bg-slate-800 text-white text-sm font-medium hover:bg-slate-700 disabled:opacity-30 disabled:hover:bg-slate-800 transition-colors">
            Вперед
          </button>
        </div>
      </div>

    </main>
  </div>
</template>
