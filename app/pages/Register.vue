<script setup lang="ts">
import { ref } from 'vue'

useHead({ title: 'Регистрация пользователя' })

const form = ref({
  login: '',
  pass: '',
  First_name: '',
  Last_name: '',
  Surname: '',
  Phone: '',
  Email: ''
})

const loading = ref(false)
const errorMsg = ref('')
const successMsg = ref('')
const showPassword = ref(false)
const router = useRouter()

// --- Phone mask ---
function applyPhoneMask(e: Event) {
  const input = e.target as HTMLInputElement
  let val = input.value.replace(/\D/g, '')

  if (val.startsWith('8') || val.startsWith('9')) {
    if (val.startsWith('9')) val = '7' + val
    else val = '7' + val.slice(1)
  }
  if (!val.startsWith('7') && val.length > 0) val = '7' + val

  val = val.slice(0, 11)

  let result = ''
  if (val.length > 0) result = '+7'
  if (val.length > 1) result += '(' + val.slice(1, 4)
  if (val.length >= 5) result += ')' + val.slice(4, 7)
  if (val.length >= 8) result += '-' + val.slice(7, 9)
  if (val.length >= 10) result += '-' + val.slice(9, 11)

  form.value.Phone = result
  input.value = result
}

// --- Login mask: only latin letters and digits ---
function applyLoginMask(e: Event) {
  const input = e.target as HTMLInputElement
  const filtered = input.value.replace(/[^a-zA-Z0-9]/g, '').slice(0, 8)
  form.value.login = filtered
  input.value = filtered
}

// --- Name mask: only letters (cyrillic or latin) and spaces ---
function applyNameMask(e: Event, field: 'First_name' | 'Last_name' | 'Surname') {
  const input = e.target as HTMLInputElement
  const filtered = input.value.replace(/[^а-яА-ЯёЁ\s-]/g, '') // TZ: strictly cyrillic for FIO
  form.value[field] = filtered
  input.value = filtered
}

async function submitForm() {
  errorMsg.value = ''
  successMsg.value = ''

  if (form.value.login.length === 0) {
    errorMsg.value = 'Пожалуйста, введите логин'
    return
  }
  if (form.value.pass.length === 0) {
    errorMsg.value = 'Пожалуйста, введите пароль'
    return
  }

  loading.value = true

  try {
    const res: any = await $fetch('/api/register', {
      method: 'POST',
      body: form.value
    })

    if (res.success) {
      successMsg.value = 'Пользователь успешно создан! Сейчас вы будете перенаправлены на вход.'
      setTimeout(() => router.push('/Login'), 2000)
    }
  } catch (err: any) {
    errorMsg.value = err.data?.statusMessage || err.message || 'Произошла ошибка при регистрации.'
  } finally {
    loading.value = false
  }
}

</script>

<template>
  <div
    class="min-h-screen bg-slate-900 bg-gradient-to-br from-indigo-900 via-purple-900 to-black flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 font-sans antialiased text-gray-100">
    <div
      class="sm:mx-auto sm:w-full sm:max-w-xl border border-white/20 bg-white/10 backdrop-blur-xl p-8 rounded-3xl shadow-2xl">
      <div class="text-center mb-8">
        <h1
          class="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600 tracking-tight">
          Создание аккаунта
        </h1>
        <p class="mt-2 text-sm text-indigo-200">
          Заполните данные для начала обучения на платформе
        </p>
      </div>

      <form class="space-y-6" @submit.prevent="submitForm">
        <div class="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-2">

          <!-- First Name -->
          <div>
            <label for="first_name" class="block text-sm font-medium text-indigo-100">Имя (только кириллица)</label>
            <div class="mt-1">
              <input id="first_name" :value="form.First_name" @input="applyNameMask($event, 'First_name')" type="text"
                required autocomplete="given-name"
                class="appearance-none block w-full px-3 py-2 border border-white/20 rounded-xl shadow-sm bg-white/5 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all sm:text-sm"
                placeholder="Иван" />
            </div>
          </div>

          <!-- Last Name -->
          <div>
            <label for="last_name" class="block text-sm font-medium text-indigo-100">Фамилия (только кириллица)</label>
            <div class="mt-1">
              <input id="last_name" :value="form.Last_name" @input="applyNameMask($event, 'Last_name')" type="text"
                required autocomplete="family-name"
                class="appearance-none block w-full px-3 py-2 border border-white/20 rounded-xl shadow-sm bg-white/5 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all sm:text-sm"
                placeholder="Иванов" />
            </div>
          </div>

          <!-- Surname -->
          <div class="sm:col-span-2">
            <label for="surname" class="block text-sm font-medium text-indigo-100">Отчество (если есть)</label>
            <div class="mt-1">
              <input id="surname" :value="form.Surname" @input="applyNameMask($event, 'Surname')" type="text"
                autocomplete="additional-name"
                class="appearance-none block w-full px-3 py-2 border border-white/20 rounded-xl shadow-sm bg-white/5 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all sm:text-sm"
                placeholder="Иванович" />
            </div>
          </div>

          <!-- Phone with mask -->
          <div>
            <label for="phone" class="block text-sm font-medium text-indigo-100">Телефон (11 цифр)</label>
            <div class="mt-1">
              <input id="phone" type="tel" :value="form.Phone" @input="applyPhoneMask" required autocomplete="tel"
                class="appearance-none block w-full px-3 py-2 border border-white/20 rounded-xl shadow-sm bg-white/5 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all sm:text-sm"
                placeholder="8(999)000-00-00" maxlength="18" />
            </div>
          </div>

          <!-- Email -->
          <div>
            <label for="email" class="block text-sm font-medium text-indigo-100">Email *</label>
            <div class="mt-1">
              <input id="email" v-model="form.Email" type="email" required autocomplete="email"
                class="appearance-none block w-full px-3 py-2 border border-white/20 rounded-xl shadow-sm bg-white/5 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all sm:text-sm"
                placeholder="ivan@example.com" />
            </div>
          </div>

          <!-- Login with mask -->
          <div>
            <label for="login" class="block text-sm font-medium text-indigo-100 flex justify-between">
              <span>Логин</span>
              <span class="text-indigo-300 font-normal">({{ form.login.length }}/8)</span>
            </label>
            <div class="mt-1">
              <input id="login" type="text" :value="form.login" @input="applyLoginMask" required maxlength="8"
                class="appearance-none block w-full px-3 py-2 border border-white/20 rounded-xl shadow-sm bg-white/5 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all sm:text-sm"
                placeholder="Ivan123" autocomplete="username" />
            </div>
          </div>

          <!-- Password -->
          <div>
            <label for="password" class="block text-sm font-medium text-indigo-100 flex justify-between">
              <span>Пароль</span>
              <span class="text-indigo-300 font-normal">(макс. 6 симв.)</span>
            </label>
            <div class="mt-1 relative">
              <input id="password" v-model="form.pass" :type="showPassword ? 'text' : 'password'" required maxlength="6"
                class="appearance-none block w-full px-3 py-2 pr-10 border border-white/20 rounded-xl shadow-sm bg-white/5 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all sm:text-sm"
                placeholder="********" autocomplete="new-password" />
              <button type="button" @click="showPassword = !showPassword"
                class="absolute inset-y-0 right-0 flex items-center pr-3 text-indigo-300 hover:text-white transition-colors duration-200">
                <svg v-if="!showPassword" xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none"
                  viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path stroke-linecap="round" stroke-linejoin="round"
                    d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24"
                  stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round"
                    d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.542-7a9.97 9.97 0 012.223-3.592M6.7 6.7A9.98 9.98 0 0112 5c4.478 0 8.268 2.943 9.542 7a9.97 9.97 0 01-4.043 5.088M15 12a3 3 0 11-6 0" />
                  <path stroke-linecap="round" stroke-linejoin="round" d="M3 3l18 18" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        <!-- Messages -->
        <div v-if="errorMsg" class="rounded-xl bg-red-500/10 border border-red-500/50 p-4">
          <p class="text-sm text-red-200 text-center">{{ errorMsg }}</p>
        </div>

        <div v-if="successMsg" class="rounded-xl bg-green-500/10 border border-green-500/50 p-4">
          <p class="text-sm text-green-200 text-center">{{ successMsg }}</p>
        </div>

        <!-- Submit -->
        <div>
          <button type="submit" id="create-user-btn" :disabled="loading"
            class="w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-xl shadow-lg text-sm font-bold text-white bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all transform hover:-translate-y-1 disabled:opacity-50">
            {{ loading ? 'Проверка данных...' : 'Создать пользователя' }}
          </button>
        </div>
      </form>

      <div class="mt-6 text-center">
        <NuxtLink to="/Login" class="text-sm font-medium text-pink-300 hover:text-pink-200 transition-colors">
          Уже зарегистрированы? Войти
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
