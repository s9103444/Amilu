<template>
  <div class="field">
    <div class="label-content">
      <!-- 標籤＋必填／選填小字放一組，靠左；錯誤或唯讀提示靠右 -->
      <!-- label-hidden 只藏標籤，錯誤訊息照常顯示 -->
      <FieldLabel
        :for="inputId"
        :requirement="requirement"
        :class="{ 'visually-hidden': labelHidden }"
        ><slot>{{ defaultLabels[type] }}</slot></FieldLabel
      >
      <span v-if="error" :id="errorId" class="text-note label--error">{{ error }}</span>
      <span v-else-if="readonly" class="text-note label--hint">唯讀，不可修改</span>
    </div>
    <div class="control">
      <span class="nt-unit text-caption-m" v-if="type === 'unit'">NT$</span>
      <input
        :id="inputId"
        ref="customDate"
        :type="type === 'unit' || (type === 'password' && isVisible) ? 'text' : type"
        v-model="input"
        class="input text-caption"
        :class="{
          'input--error': error,
          'input--readonly': readonly,
          'input--has-eye': hasEye,
          'input--unit': type === 'unit',
        }"
        @mousedown="dateOnMouseDown"
        @click="dateOnClick()"
        :placeholder="placeholder ?? defaultPlaceholders[type]"
        :readonly="readonly"
        :maxlength="maxlength"
        :inputmode="inputmode"
        :aria-invalid="!!error"
        :aria-describedby="error ? errorId : undefined"
      />
      <div v-if="type == 'date' && !readonly" class="date-wrapper">
        <img class="icon-calendar" :src="base + 'icons/calendar.svg'" alt="" />
      </div>
      <!-- 【點眼睛時觸發】切換 isVisible → 上面 input 的 :type 跟著在 password／text 之間換 -->
      <!-- type="button"：在 <form> 裡不寫會預設成 submit，點眼睛就送出表單 -->
      <button
        v-if="hasEye"
        type="button"
        class="eye"
        :aria-label="isVisible ? '隱藏密碼' : '顯示密碼'"
        @click="eyeChange"
      >
        <img :src="base + (isVisible ? 'icons/eye-open.svg' : 'icons/eye-closed.svg')" alt="" />
      </button>

      <img v-if="readonly" class="lock" src="/icons/lock.svg" alt="" aria-hidden="true" />
    </div>
  </div>
</template>

<script setup lang="ts">
/*
元件名稱：表單輸入框（標籤＋單行輸入框）
範例：
<FormInput v-model="email" type="email" :error="emailError" />
<FormInput v-model="name">使用者ID</FormInput>
v-model 綁頁面的 ref，輸入的字會同步回去；type 預設 text；
error 傳錯誤訊息文字，有字就在標籤旁顯示並把外框變橘，沒傳或空字串就沒錯誤；
標籤文字預設依 type 決定，也可以用內容覆蓋。
<FormInput v-model="userId" placeholder="請輸入英文與數字">使用者ID</FormInput> ---> 提示字預設依 type 決定，傳 placeholder 就覆蓋。
<FormInput v-model="account" readonly /> ---> 唯讀：灰底、無外框、右側鎖頭，標籤旁顯示「唯讀，不可修改」，
用原生 readonly（不是 disabled），所以仍可選取複製、表單送出時也會帶上。有 error 時以錯誤訊息優先。
<FormInput v-model="nickname" requirement="necessary">暱稱</FormInput> ---> 標籤旁顯示「必填」小字（optional ＝「選填」），同 FormTextarea。
type="password" 時右側自動出現眼睛按鈕，點了切換顯示／隱藏密碼（唯讀時不出現）。
<FormInput v-model="code" :maxlength="3" inputmode="numeric">銀行代碼</FormInput> ---> 限制字數；手機跳出數字鍵盤（仍是文字欄，值是字串）
<FormInput v-model="count" label-hidden>修改次數</FormInput> ---> 標籤只給螢幕閱讀器，畫面上不顯示（外面已經有標題時用）
<FormInput v-model="budget" type="unit">我的預算</FormInput> ---> 左側顯示 NT$，值是字串
<FormInput v-model="date" type="date">日期</FormInput> ---> 原生日期欄，點整個框打開日期選單，值是 'YYYY-MM-DD' 字串
*/
import { computed, ref, useId, useTemplateRef } from 'vue'
import FieldLabel from '@/shared/components/FieldLabel.vue'

const base = import.meta.env.BASE_URL
const defaultLabels = {
  text: '標籤',
  email: 'email',
  password: '密碼',
  unit: '',
  date: '',
}
const defaultPlaceholders = {
  text: '請輸入於此',
  email: '請輸入信箱帳號',
  password: '請輸入密碼',
  unit: '請輸入數字金額',
  date: '請選擇日期',
}

const props = withDefaults(
  defineProps<{
    type?: 'text' | 'email' | 'password' | 'unit' | 'date'
    error?: string
    readonly?: boolean
    placeholder?: string
    requirement?: 'necessary' | 'optional' // 標籤旁的小字：necessary ＝「必填」、optional ＝「選填」，不傳就不顯示
    maxlength?: number // 最多幾個字，對齊資料表欄位長度
    inputmode?: 'numeric' | 'text' // numeric ＝ 手機跳數字鍵盤
    labelHidden?: boolean // 標籤只給螢幕閱讀器，畫面不顯示
  }>(),
  {
    type: 'text',
  },
)
// 密碼現在是否顯示成明碼；false ＝ 顯示成點點（預設）
const isVisible = ref(false)
// 只有可編輯的密碼欄才有眼睛：唯讀時右側已經放鎖頭
const hasEye = computed(() => props.type === 'password' && !props.readonly)

const input = defineModel<string>()

// 每個實例各自一組唯一 id：label 的 for 對上 input 的 id，錯誤訊息用 aria-describedby 連到 input
const inputId = useId()
const errorId = `${inputId}-error`

function eyeChange() {
  isVisible.value = !isVisible.value
}
const customDateEl = useTemplateRef<HTMLInputElement>('customDate')
// 【按下滑鼠時觸發，比 click 早】擋掉瀏覽器「把焦點放到年／月／日那一格」的預設動作，那一格才不會反藍
// 只擋滑鼠：用 Tab 移進來仍會反藍，鍵盤使用者才知道現在改哪一格
function dateOnMouseDown(event: MouseEvent) {
  if (props.type !== 'date' || props.readonly) return
  event.preventDefault()
}
// 【點輸入框時觸發】只有日期欄、而且不是唯讀，才打開日期選單
function dateOnClick() {
  if (props.type !== 'date' || props.readonly) return
  customDateEl.value?.showPicker()
}
</script>

<style lang="scss" scoped>
// 畫面上看不到、螢幕閱讀器仍會念（不用 display: none，那樣連閱讀器也讀不到）
.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
.field {
  display: flex;
  flex-direction: column;
  width: 100%;
  gap: 6px;
}
.label-content {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 4px;
}
.control {
  position: relative;
  display: flex;
  align-items: center;
}
.lock {
  position: absolute;
  top: 50%;
  right: 14px;
  transform: translateY(-50%);
  pointer-events: none;
}
// 眼睛按鈕：位置同鎖頭。兩張圖尺寸不同（20／18），按鈕固定 20×20 置中，切換時才不會跳動
.eye {
  position: absolute;
  top: 50%;
  right: 14px;
  transform: translateY(-50%);
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  padding: 0;
  border: none;
  background: none;
  cursor: pointer;
}
.input {
  outline: none;
  display: flex;
  height: 48px;
  padding: 8px 14px;
  align-items: center;
  gap: 14px;
  align-self: stretch;
  border-radius: 10px;
  border: 1px solid var(--color-border);
  background: var(--color-bg-subtle);
  width: 100%;
  cursor: pointer;
  line-height: 1.6;
  &::placeholder {
    color: var(--color-placeholder);
  }
}
.input:not(.input--error, .input--readonly):focus {
  border: 1px solid var(--color-text-secondary);
}
.input--error {
  border: 2px solid var(--color-error-border);
}
// 有眼睛時右側留位置（14 邊距＋20 按鈕＋8 間距），長密碼才不會被眼睛蓋住
.input--has-eye {
  padding-right: 42px;
}
// 唯讀：灰底、外框透明（不是移除，才不會讓框大小跳動）、右側留位置給鎖頭
.input--readonly {
  padding-right: 42px;
  border-color: transparent;
  background: var(--color-bg-field-readonly);
  color: var(--color-text-secondary);
}
.label--error {
  color: var(--color-error);
}
.label--hint {
  color: var(--color-text-secondary);
}
.nt-unit {
  position: absolute;
  margin-left: 10px;
  color: var(--color-text-secondary);
}
.input--unit {
  padding-left: 44px;
}
.date-wrapper {
  position: absolute;
  right: 10px;
  pointer-events: none;
}

.icon-calendar {
  width: 20px;
  height: 20px;
  margin-top: 6px;
  cursor: pointer;
}
.input::-webkit-calendar-picker-indicator {
  display: none;
}
</style>
