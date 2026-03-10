<script setup lang="ts">
import { ref } from 'vue'

definePageMeta({
  middleware: 'auth'
})
useHead({ title: 'Оформление заявки' })

const form = ref({
  id_cours: '',
  start_date: '',
  payment_method: 'Наличными'
})

// Validation masks
function applyDateMask(e: Event) {
  const input = e.target as HTMLInputElement
  let val = input.value.replace(/\D/g, '').slice(0, 8)

  let result = ''
  if (val.length > 0) result += val.slice(0, 2)
  if (val.length >= 2) result += '.' + val.slice(2, 4)
  if (val.length >= 4) result += '.' + val.slice(4, 8)

  form.value.start_date = result
  input.value = result
}

const { data: courses, pending: loadingCourses } = useFetch('/api/courses')

const loading = ref(false)
const errorMsg = ref('')
const successMsg = ref('')

async function submitOrder() {
  errorMsg.value = ''
  successMsg.value = ''

  if (form.value.start_date.length !== 10) {
    errorMsg.value = 'Введите корректную дату в формате ДД.ММ.ГГГГ'
    return
  }

  loading.value = true

  try {
    const res: any = await $fetch('/api/orders/create', {
      method: 'POST',
      body: form.value
    })

    if (res.success) {
      successMsg.value = 'Заявка успешно оформлена!'
      setTimeout(() => navigateTo('/MyOrders'), 2000)
    }
  } catch (err: any) {
    errorMsg.value = err.data?.statusMessage || 'Ошибка при создании заявки'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-indigo-800 p-4">
    <div class="max-w-3xl mx-auto pt-12 pb-8">
      <div class="flex items-center justify-between mb-8">
        <h1 class="text-3xl font-extrabold text-white">Формирование заявки</h1>
        <NuxtLink to="/MyOrders" class="text-indigo-200 hover:text-white transition-colors">
          Мои заявки →
        </NuxtLink>
      </div>

      <div class="bg-white/10 backdrop-blur-xl rounded-3xl p-8 border border-white/20 shadow-2xl">
        <form @submit.prevent="submitOrder" class="space-y-6">
          <!-- Course Selection -->
          <div>
            <label class="block text-sm font-medium text-indigo-100 mb-2">Наименование курса</label>
            <div v-if="loadingCourses" class="text-indigo-300 animate-pulse text-sm">Загрузка картотеки курсов...</div>
            <select v-else v-model="form.id_cours" required
              class="w-full px-4 py-3 bg-slate-800/80 border border-indigo-300/30 rounded-xl focus:ring-2 focus:ring-purple-400 text-white transition-all">
              <option value="" disabled class="text-gray-400">Выберите курс из списка</option>
              <option v-for="course in courses" :key="course.id_cours" :value="course.id_cours">
                {{ course.course_name }}
              </option>
            </select>
          </div>

          <!-- Date -->
          <div>
            <label class="block text-sm font-medium text-indigo-100 mb-2">Желаемая дата начала обучения</label>
            <input type="text" :value="form.start_date" @input="applyDateMask" required placeholder="ДД.ММ.ГГГГ"
              class="w-full px-4 py-3 bg-white/5 border border-indigo-300/30 rounded-xl focus:ring-2 focus:ring-purple-400 text-white placeholder-indigo-300/50 transition-all font-mono" />
          </div>

          <!-- Payment Method -->
          <div>
            <label class="block text-sm font-medium text-indigo-100 mb-2">Удобный способ оплаты</label>
            <div class="flex flex-col gap-3 sm:flex-row sm:gap-6">
              <label
                class="flex items-center gap-3 cursor-pointer p-4 rounded-xl border border-white/10 hover:bg-white/5 transition-colors">
                <input type="radio" value="Наличными" v-model="form.payment_method" name="payment"
                  class="w-5 h-5 text-purple-500 bg-slate-800 border-gray-600 focus:ring-purple-500 focus:ring-2" />
                <span class="text-white">Наличными</span>
              </label>
              <label
                class="flex items-center gap-3 cursor-pointer p-4 rounded-xl border border-white/10 hover:bg-white/5 transition-colors">
                <input type="radio" value="Переводом по номеру телефона" v-model="form.payment_method" name="payment"
                  class="w-5 h-5 text-purple-500 bg-slate-800 border-gray-600 focus:ring-purple-500 focus:ring-2" />
                <span class="text-white">Переводом по номеру телефона</span>
              </label>
            </div>
          </div>

          <!-- Messages -->
          <div v-if="errorMsg" class="p-4 rounded-xl bg-red-500/10 border border-red-500/50 text-red-200 text-sm">
            {{ errorMsg }}
          </div>
          <div v-if="successMsg"
            class="p-4 rounded-xl bg-green-500/10 border border-green-500/50 text-green-200 text-sm">
            {{ successMsg }}
          </div>

          <!-- Submit -->
          <div class="pt-4">
            <button type="submit" :disabled="loading"
              class="w-full py-4 rounded-xl font-bold text-white bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all transform hover:-translate-y-1 shadow-xl disabled:opacity-50">
              {{ loading ? 'Отправка заявки...' : 'Отправить заявку' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>
