<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'

useHead({ title: 'Корочки.есть | Главная' })

const slides = [
  'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?q=80&w=1200&h=600&fit=crop', // Code
  'https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=1200&h=600&fit=crop', // Design
  'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=1200&h=600&fit=crop', // Data
  'https://images.unsplash.com/photo-1498050108023-c5249f4df085?q=80&w=1200&h=600&fit=crop', // Laptop
]

const currentSlide = ref(0)
let slideInterval: any = null

const nextSlide = () => {
  currentSlide.value = (currentSlide.value + 1) % slides.length
  resetInterval()
}

const prevSlide = () => {
  currentSlide.value = (currentSlide.value - 1 + slides.length) % slides.length
  resetInterval()
}

const setSlide = (index: number) => {
  currentSlide.value = index
  resetInterval()
}

const resetInterval = () => {
  clearInterval(slideInterval)
  slideInterval = setInterval(() => {
    currentSlide.value = (currentSlide.value + 1) % slides.length
  }, 3000)
}

onMounted(() => {
  resetInterval()
})

onUnmounted(() => {
  clearInterval(slideInterval)
})
</script>

<template>
  <div class="min-h-screen bg-slate-950 font-sans antialiased text-gray-100 flex flex-col">
    <!-- Navbar -->
    <header class="bg-slate-900/80 backdrop-blur-xl border-b border-white/10 sticky top-0 z-50">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <div
            class="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
            <svg class="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 14l9-5-9-5-9 5 9 5z" />
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
            </svg>
          </div>
          <span class="text-2xl font-black tracking-tight text-white">Корочки.есть</span>
        </div>
        <div class="flex items-center gap-4">
          <NuxtLink to="/Login"
            class="text-sm font-semibold text-indigo-300 shadow-sm hover:text-white transition-colors duration-300">
            Вход
          </NuxtLink>
          <NuxtLink to="/CreateOrder"
            class="px-5 py-2.5 rounded-full text-sm font-bold text-white bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 shadow-xl shadow-purple-500/20 transform hover:-translate-y-0.5 transition-all duration-300">
            Оформить заявку
          </NuxtLink>
        </div>
      </div>
    </header>

    <main class="flex-grow">
      <!-- Hero Section -->
      <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center relative overflow-hidden">
        <div
          class="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-indigo-900/30 via-slate-950 to-slate-950">
        </div>

        <h1 class="text-5xl md:text-7xl font-extrabold text-white tracking-tight mb-8">
          Дополнительное <br />
          <span class="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500">
            ИТ-образование
          </span>
        </h1>
        <p class="mt-4 text-xl md:text-2xl text-indigo-200/80 max-w-3xl mx-auto leading-relaxed mb-12">
          Платформа для быстрой регистрации и записи на курсы по программированию, базам данных и веб-дизайну.
        </p>

        <!-- Slider Section (TZ requirement) -->
        <div
          class="relative w-full max-w-4xl mx-auto rounded-3xl overflow-hidden shadow-[0_0_50px_rgba(139,92,246,0.15)] border border-white/10 group">
          <!-- Images -->
          <div class="relative h-[250px] sm:h-[400px] md:h-[500px] w-full">
            <TransitionGroup enter-active-class="transition-opacity duration-1000 ease-in-out absolute inset-0"
              enter-from-class="opacity-0" enter-to-class="opacity-100"
              leave-active-class="transition-opacity duration-1000 ease-in-out absolute inset-0"
              leave-from-class="opacity-100" leave-to-class="opacity-0">
              <NuxtImg v-for="(slide, index) in slides" :key="slide" v-show="currentSlide === index" :src="slide"
                format="webp" loading="lazy" alt="Platform slide"
                class="absolute inset-0 w-full h-full object-cover rounded-3xl" />
            </TransitionGroup>

            <!-- Dark Overlay for better control visibility -->
            <div class="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent"></div>
          </div>

          <!-- Controls (Prev/Next) -->
          <button @click="prevSlide"
            class="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 flex items-center justify-center rounded-full bg-black/30 backdrop-blur-md text-white border border-white/20 hover:bg-white/20 transition-all opacity-0 group-hover:opacity-100 scale-90 group-hover:scale-100">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          <button @click="nextSlide"
            class="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 flex items-center justify-center rounded-full bg-black/30 backdrop-blur-md text-white border border-white/20 hover:bg-white/20 transition-all opacity-0 group-hover:opacity-100 scale-90 group-hover:scale-100">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
            </svg>
          </button>

          <!-- Indicators -->
          <div class="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-3">
            <button v-for="(_, index) in slides" :key="index" @click="setSlide(index)"
              class="h-2 rounded-full transition-all duration-500"
              :class="currentSlide === index ? 'w-8 bg-purple-500' : 'w-2 bg-white/40 hover:bg-white/70'">
            </button>
          </div>
        </div>
      </section>

    </main>

    <footer class="bg-slate-900 border-t border-white/10 py-12 text-center text-sm text-gray-500">
      <p>&copy; 2026 Корочки.есть. Учебный проект ГИА.</p>
    </footer>
  </div>
</template>