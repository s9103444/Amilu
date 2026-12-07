<template>
  <div class="verify-phone">
    <div class="page-heading">
      <p v-if="route.query.from === 'order'" class="text-small breadcrumb">
        首頁／委託申請頁／手機驗證
      </p>
      <p v-else class="text-small breadcrumb">首頁／開通創作者模式／手機驗證</p>
      <h1 class="text-h2">手機驗證</h1>
    </div>
    <InfoBox v-if="route.query.from === 'order'"
      >驗證完成後會回到委託申請頁，你填的內容都還在，同意條款需要重新勾選。</InfoBox
    >
    <InfoBox
      >Demo 為模擬驗證：按「發送驗證碼」後，驗證碼會直接顯示在下方提示中，不會真的寄簡訊。</InfoBox
    >
    <!-- 白色卡片包住兩個欄位（Figma 白底圓角卡） -->
    <section class="card">
      <div class="phone-content">
        <FormInput
          class="phone-input"
          v-model="phone"
          :maxlength="10"
          inputmode="numeric"
          :error="phoneError"
          placeholder="請輸入手機號碼"
          >手機號碼</FormInput
        >
        <Button
          class="verify-btn"
          size="sm"
          width="hug"
          variant="secondary"
          :disabled="countdown > 0"
          @click="handleSend()"
          >{{ sendLabel }}</Button
        >
        <!-- 發過碼才顯示；demo 直接把碼秀出來（features.md 1.2） -->
        <span v-if="demoCode !== ''" class="text-note demo-code"
          >驗證碼已發送。Demo 模擬驗證碼：{{ demoCode }}</span
        >
      </div>
      <FormInput
        class="verify-input"
        v-model="verifyCode"
        :maxlength="6"
        inputmode="numeric"
        :error="codeError"
        >驗證碼</FormInput
      >
    </section>
    <div class="check-layout">
      <Button variant="outline" width="hug" @click="router.push(backTo)">返回</Button>
      <!-- 送出驗證碼、且驗證碼欄有輸入之前反灰（features.md 1.2） -->
      <Button class="confirm" :disabled="!isVerify" @click="handleSubmit()">完成驗證</Button>
    </div>
  </div>
</template>

<script setup lang="ts">
/*
頁面：手機驗證（/verify-phone?from=activate，features.md 1.2）
兩個入口共用：開通 Step1、第一次送出委託；?from= 決定完成或返回後回哪一頁
*/
import { ref, computed, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import InfoBox from '@/shared/components/InfoBox.vue'
import FormInput from '@/shared/components/FormInput.vue'
import Button from '@/shared/components/Button.vue'
import { useAuthStore } from '@/features/account/store'
import { sendPhoneCode, confirmPhoneCode } from '@/features/account/api'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

// 用 ref 不用 defineModel：這是路由直接打開的頁面，沒有父元件用 v-model 傳值進來
const phone = ref(auth.currentUser?.phone_number ?? '') // 已有號碼就預填，可以改
const verifyCode = ref('')
const demoCode = ref('') // 發送後拿到的模擬驗證碼；'' ＝還沒發過
const phoneError = ref('') // 號碼欄紅字；'' ＝沒有錯
const codeError = ref('') // 驗證碼欄紅字；'' ＝沒有錯
const countdown = ref(0) // 重新發送還要等幾秒；0 ＝不用等，發送鈕可以按
const regex = /^09\d{8}$/
let timer: ReturnType<typeof setInterval> | undefined // 倒數計時器的編號，停掉時要用

// 「完成驗證」能不能按：發過碼、而且驗證碼欄有輸入（features.md 1.2）
const isVerify = computed(() => demoCode.value !== '' && verifyCode.value !== '')
// 發送鈕上的字：先看倒數（倒數中 demoCode 也有值，要先攔下來），再看發過沒
const sendLabel = computed(() => {
  if (countdown.value > 0) return `重新發送（${countdown.value} 秒）`
  if (demoCode.value !== '') return '重新發送'
  return '發送驗證碼'
})

// 驗證完成或按「返回」要回哪一頁：從開通頁來就回開通頁，之後委託入口再加別的 from 值
const backTo = computed(() => {
  if (route.query.from === 'activate') return '/me/activate'
  if (route.query.from === 'order' && typeof route.query.item === 'string')
    return `/orders/new?item=${route.query.item}&step=5`
  return '/'
})

// 【流程①：按「發送驗證碼」／「重新發送」】清理號碼 → 檢查格式 → 拿模擬碼 → 開始倒數 60 秒
async function handleSend() {
  const cleaned = phone.value.replace(/[\s-]/g, '') // 去掉空白和 -，和 api.ts 的清理方式一樣
  phoneError.value = regex.test(cleaned) ? '' : '手機號碼輸入不正確'
  if (phoneError.value) return
  // 結果要放進上面的 ref，模板的提示文字、isVerify、sendLabel 才會跟著變
  demoCode.value = await sendPhoneCode(cleaned)
  countdown.value = 60
  // 每 1000 毫秒減 1；到 0 停掉，發送鈕的 disabled（countdown > 0）就解除
  timer = setInterval(() => {
    countdown.value--
    if (countdown.value <= 0) {
      clearInterval(timer)
    }
  }, 1000)
}

// 【流程②：按「完成驗證」】比對驗證碼 → 錯就顯示紅字 → 對就寫回登入者，回原頁（開通頁會重抓，Step1 打勾）
async function handleSubmit() {
  codeError.value = ''
  const cleaned = phone.value.replace(/[\s-]/g, '')
  const passed = await confirmPhoneCode(cleaned, verifyCode.value)
  if (!passed) {
    codeError.value = '驗證碼錯誤，請重新輸入'
    return
  }
  auth.updateCurrentUser({ phone_number: cleaned, phone_verified: true })
  router.push(backTo.value)
}

// 【離開頁面時】倒數還沒跑完就換頁的話，停掉計時器，不留下還在跑的計時器
onUnmounted(() => clearInterval(timer))
</script>

<style lang="scss" scoped>
// 版心同開通頁：寬 888 置中，每一塊上下間距 32
.verify-phone {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  max-width: 888px;
  margin: 0 auto;
  padding-block: var(--space-6);
}

.page-heading {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  color: var(--color-text-primary);

  h1,
  p {
    margin: 0;
  }
}

.breadcrumb {
  color: var(--color-text-secondary);
}

// 白色卡片：樣式同接案設定頁的 .card
.card {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: var(--space-5);
  border-radius: var(--radius-card);
  background: var(--color-bg-card);
}

.phone-content {
  display: flex;
  align-items: flex-end;
  flex-wrap: wrap;
  gap: 10px;
  .phone-input {
    width: 280px;
  }
  .verify-btn {
    margin-bottom: 6px;
  }
}

// 佔滿整列，才會固定掉到號碼欄下面，不會擠在按鈕旁邊
.demo-code {
  flex-basis: 100%;
  color: var(--color-text-secondary);
}

.verify-input {
  max-width: 280px;
}

.check-layout {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: var(--space-2);
}

.confirm {
  width: 200px;
}
</style>
