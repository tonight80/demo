<script setup lang="ts">
import { ref } from 'vue';

definePageMeta({
  middleware: 'auth'
})
useHead({ title: 'Мои заявки' })

interface Order {
  id_order: number;
  date: string;
  start_date: string;
  payment_method: string;
  feedback: string | null;
  course_name: string;
  status_name: string;
  id_status: number;
}

const { data, pending, refresh } = useFetch<{ success: boolean; orders: Order[] }>('/api/orders/my')

const reviewTarget = ref<Order | null>(null)
const reviewText = ref('')
const submittingReview = ref(false)

async function submitReview() {
  if (!reviewTarget.value || !reviewText.value.trim()) return

  submittingReview.value = true
  try {
    await $fetch('/api/orders/review', {
      method: 'POST',
      body: {
        id_order: reviewTarget.value.id_order,
        feedback: reviewText.value
      }
    })
    reviewTarget.value.feedback = reviewText.value
    reviewTarget.value = null
    reviewText.value = ''
    refresh()
  } catch (err) {
    alert('Ошибка при отправке отзыва')
  } finally {
    submittingReview.value = false
  }
}

async function logout() {
  await $fetch('/api/auth/logout', { method: 'POST' })
  navigateTo('/Login')
}
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-indigo-800 p-4">
    <div class="max-w-5xl mx-auto pt-12 pb-8">

      <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
        <h1 class="text-3xl font-extrabold text-white">Мои заявки на обучение</h1>
        <div class="flex items-center gap-4">
          <NuxtLink to="/CreateOrder"
            class="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white font-medium border border-white/20 transition-all">
            + Новая заявка
          </NuxtLink>
          <button @click="logout" class="text-red-300 hover:text-red-200 font-medium transition-colors">Выход</button>
        </div>
      </div>

      <div v-if="pending" class="text-indigo-200 animate-pulse text-lg">Загрузка данных...</div>

      <div v-else-if="!data?.orders || data.orders.length === 0"
        class="bg-white/5 backdrop-blur-md rounded-3xl p-12 text-center border border-white/10 shadow-xl">
        <h3 class="text-xl text-white font-medium mb-2">У вас пока нет заявок</h3>
        <p class="text-indigo-200 mb-6">Самое время выбрать интересный курс и начать обучение!</p>
        <NuxtLink to="/CreateOrder"
          class="inline-flex items-center justify-center px-6 py-3 rounded-xl font-bold text-white bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 transition-transform hover:-translate-y-1 shadow-lg">
          Найти курс
        </NuxtLink>
      </div>

      <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div v-for="order in data.orders" :key="order.id_order"
          class="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 shadow-xl hover:bg-white/15 transition-all">

          <div class="flex justify-between items-start mb-4">
            <h3 class="text-lg font-bold text-white leading-tight">{{ order.course_name }}</h3>
            <span class="px-3 py-1 text-xs font-bold rounded-full" :class="{
              'bg-gray-500/20 text-gray-300 border border-gray-500/50': order.id_status === 1,
              'bg-blue-500/20 text-blue-300 border border-blue-500/50': order.id_status === 2,
              'bg-green-500/20 text-green-300 border border-green-500/50': order.id_status === 3
            }">
              {{ order.status_name }}
            </span>
          </div>

          <div class="space-y-2 text-sm text-indigo-100 mb-6">
            <p><span class="opacity-60">Дата начала:</span> {{ order.start_date || 'Не указана' }}</p>
            <p><span class="opacity-60">Способ оплаты:</span> {{ order.payment_method || 'Не указан' }}</p>
            <p class="text-xs opacity-50">Создано: {{ new Date(order.date).toLocaleDateString('ru-RU') }}</p>
          </div>

          <!-- Feedback Section -->
          <div class="mt-4 pt-4 border-t border-white/10">
            <div v-if="order.id_status === 3">
              <div v-if="order.feedback"
                class="bg-white/5 rounded-lg p-3 text-sm text-indigo-100 italic border border-white/10">
                "{{ order.feedback }}"
              </div>
              <div v-else>
                <button v-if="reviewTarget?.id_order !== order.id_order" @click="reviewTarget = order"
                  class="text-sm text-pink-300 hover:text-pink-200 font-medium">
                  Оставить отзыв о курсе
                </button>
                <div v-else class="space-y-3">
                  <textarea v-model="reviewText" rows="3" placeholder="Поделитесь вашими впечатлениями..."
                    class="w-full p-3 rounded-lg bg-slate-800/80 border border-indigo-300/30 text-white text-sm focus:ring-2 focus:ring-purple-400"></textarea>
                  <div class="flex gap-2">
                    <button @click="submitReview" :disabled="submittingReview"
                      class="px-4 py-2 text-sm font-semibold text-white bg-purple-500 rounded-lg hover:bg-purple-600 disabled:opacity-50">
                      Отправить
                    </button>
                    <button @click="reviewTarget = null"
                      class="px-4 py-2 text-sm font-medium text-indigo-200 hover:text-white">Отмена</button>
                  </div>
                </div>
              </div>
            </div>
            <div v-else class="text-xs text-indigo-300/60 flex items-center gap-1">
              <span>Отзыв можно оставить после завершения обучения</span>
            </div>
          </div>

        </div>
      </div>
    </div>
  </div>
</template>
