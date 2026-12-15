<template>
  <div class="failed-page" v-if="isReady"></div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/features/account/store'

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()
const isReady = ref(false)
const orderId = String(route.params.orderId)

onMounted(async () => {
  const me = auth.currentUser
  if (!me) {
    router.replace(`/orders/${orderId}`)
    return
  }
})
</script>

<style lang="scss" scoped></style>
