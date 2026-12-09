<template>
  <div class="apply-page">
    <div class="page-heading">
      <p class="text-small breadcrumb">首頁／創作者燈箱／委託申請</p>
      <h1 class="text-h2">委託申請</h1>
    </div>
    <p v-if="isLoading" class="text-small hint">載入中…</p>
    <p v-else-if="!info || !selectedItem" class="text-small hint">查無此委託項目</p>
    <div v-else class="apply-body">
      <!-- 左欄：五個區塊（features.md 4.1 單頁五區） -->
      <div class="apply-form">
        <!-- ① 委託項目與規格 -->
        <section class="card" id="apply-step-1">
          <div class="card-heading">
            <StepNumber :number="1" />
            <h2 class="text-h3 card-title">委託項目與規格</h2>
          </div>
          <CommissionItemSelect v-model="selectedItemId" :items="info.items" />
          <div class="field">
            <FieldLabel>畫布方向</FieldLabel>
            <div class="options">
              <OptionButton v-model="orientation" name="orientation" value="直式"
                >直式</OptionButton
              >
              <OptionButton v-model="orientation" name="orientation" value="橫式"
                >橫式</OptionButton
              >
            </div>
          </div>
          <!-- 自訂尺寸、年齡分級：spec 有、Figma 第①區沒畫（2026/12/2 決定照 spec 做），樣式比照畫布方向 -->
          <FormInput v-model="customSize" requirement="optional" placeholder="例：1000×1500px"
            >自訂尺寸</FormInput
          >
          <div class="field">
            <FieldLabel>年齡分級</FieldLabel>
            <div class="options">
              <OptionButton v-model="ageRating" name="age-rating" value="全年齡"
                >全年齡</OptionButton
              >
              <OptionButton v-model="ageRating" name="age-rating" value="R-18">R-18</OptionButton>
            </div>
          </div>
        </section>

        <!-- ② 需求描述 -->
        <section class="card" id="apply-step-2">
          <div class="card-heading">
            <StepNumber :number="2" />
            <h2 class="text-h3 card-title">需求描述</h2>
          </div>
          <FormTextarea v-model="description" requirement="optional" :text-limit="500"
            >補充規格說明</FormTextarea
          >
          <ImageUploadGrid
            v-model="referenceImages"
            :max="5"
            label="參考圖片"
            hint="最多上傳 5 張，每張 5MB 以內"
            optional
            :cover="false"
          />
        </section>

        <!-- ③ 授權範圍 -->
        <section class="card" id="apply-step-3">
          <div class="card-heading">
            <StepNumber :number="3" />
            <h2 class="text-h3 card-title">授權範圍</h2>
          </div>
          <div class="field">
            <FieldLabel requirement="necessary">授權層級</FieldLabel>
            <div class="options">
              <OptionButton v-model="license" name="license" value="個人">個人用途</OptionButton>
              <OptionButton
                v-model="license"
                name="license"
                value="商業"
                :disabled="!selectedItem.commercial_allowed"
                >商業用途</OptionButton
              >
            </div>
            <p v-if="!selectedItem.commercial_allowed" class="text-badge commercial-hint hint">
              * 此項目不開放商用，只能選個人用途。
            </p>
          </div>
          <div class="info-box">
            <div class="field-title">
              <FieldLabel>授權條款摘要</FieldLabel>
              <span class="text-badge readonly-tag">唯讀</span>
            </div>
            <!-- 內容對齊 features.md 4.6 授權層級 -->
            <ul class="text-small terms-list">
              <li>個人授權：不可用於任何營利行為</li>
              <li>商業授權預設非獨家，創作者保留作品集展示權</li>
              <li>不可轉售、轉讓給第三人使用</li>
            </ul>
          </div>
        </section>

        <!-- ④ 預算與時程 -->
        <section class="card" id="apply-step-4">
          <div class="card-heading">
            <StepNumber :number="4" />
            <h2 class="text-h3 card-title">預算與時程</h2>
          </div>
          <dl class="info-box">
            <div class="info-row">
              <dt class="field-title">
                <span class="text-small hint">項目價格</span>
                <span class="text-badge readonly-tag">唯讀</span>
              </dt>
              <dd class="text-small">{{ formatAmount(selectedItem.price) }}+</dd>
            </div>
            <div class="info-row">
              <dt class="field-title">
                <span class="text-small hint">分段方案</span>
                <span class="text-badge readonly-tag">唯讀</span>
              </dt>
              <dd class="text-small">{{ selectedItem.stage_plan_pref }} ({{ stageText }})</dd>
            </div>
            <div class="info-row">
              <dt class="field-title">
                <span class="text-small hint">訂金</span>
                <span class="text-badge readonly-tag">唯讀</span>
              </dt>
              <dd class="text-small">
                {{
                  isNoDeposit
                    ? '不收訂金（一次付清）'
                    : `${info.creator.deposit_percent} (第一階段確認後撥付)`
                }}
              </dd>
            </div>
          </dl>
          <div class="budget-row">
            <FormInput
              type="unit"
              v-model="budget"
              requirement="optional"
              inputmode="numeric"
              :error="budgetError"
              >我的預算</FormInput
            >
            <FormInput type="date" v-model="expectedDate" requirement="optional"
              >預期收稿日期</FormInput
            >
          </div>
        </section>

        <!-- ⑤ 確認委託內容 -->
        <section class="card" id="apply-step-5">
          <div class="card-heading">
            <StepNumber :number="5" />
            <h2 class="text-h3 card-title">確認委託內容</h2>
          </div>
          <ul class="overview">
            <li v-for="row in overviewRows" :key="row.title" class="overview-row">
              <span class="text-caption overview-title">{{ row.title }}</span>
              <span class="text-note hint overview-summary">{{ row.summary }}</span>
              <button type="button" class="text-note overview-edit" @click="scrollToStep(row.step)">
                修改
              </button>
            </li>
          </ul>
          <div class="agree">
            <FormCheckbox v-model="agreed" class="form-checkbox">
              <span class="hint text-note agree-text"
                >我已閱讀並同意<span class="terms-link">《服務條款》與本委託授權條款</span></span
              >
            </FormCheckbox>
          </div>
          <div class="submit">
            <Button class="submit-button" :disabled="!canSubmit || isSubmitting" @click="onSubmit"
              >我要委託</Button
            >
            <p v-if="submitError" class="text-note submit-error">{{ submitError }}</p>
            <p class="text-badge hint">送出後會等待創作者報價，創作者報價前你都可以隨時取消。</p>
          </div>
        </section>
      </div>

      <!-- 右欄：委託摘要（唯讀）；手機版排到表單上面 -->
      <aside class="card summary">
        <div class="creator">
          <UserInfoBar
            :avatar-url="info.creator.avatar_url"
            :name="info.creator.nickname"
            :user-id="info.creator.id"
            layout="horizontal"
          />
          <OpenStatusTag :open="info.creator.is_open" />
        </div>
        <hr class="divider" />
        <div class="summary-item">
          <p class="text-small hint">委託項目</p>
          <ul class="summary-layout">
            <li class="text-small">{{ selectedItem.title }}</li>
            <li class="text-small">{{ formatAmount(selectedItem.price) }}+</li>
            <li class="text-small">
              {{
                isNoDeposit ? '不收訂金（一次付清）' : `預付訂金 ${info.creator.deposit_percent}`
              }}
            </li>
            <li class="text-small">
              <p>{{ selectedItem.stage_plan_pref }}製程</p>
              <p class="text-note hint">{{ stageText }}</p>
            </li>
            <li class="text-small">包含 {{ info.creator.revision_count }} 次修改次數</li>
          </ul>
        </div>
        <hr class="divider" />
        <div class="progress">
          <p class="text-small hint">填寫進度</p>
          <ApplyStepItem
            v-for="(title, index) in STEP_TITLES"
            :key="title"
            :number="index + 1"
            :title="title"
            :reached="index + 1 <= currentStep"
          />
        </div>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
/*
頁面：委託申請（/orders/new?item=:itemId，Figma 593:6219，features.md 4.1）
第 1 輪（2026/12/2）：排版面，欄位綁頁面自己的 ref
第 2 輪（2026/12/2）：項目、創作者資料改讀 fetchApplyInfo
第 3～5 輪（2026/12/3）：預算、日期欄；不可商用鎖「個人」；第⑤區總覽即時算
第 6 輪（2026/12/3）：右欄填寫進度依捲動位置變化
第 7 輪（2026/12/3）：送出申請（createOrder）
第 8 輪（2026/12/5）：草稿自動存進 IndexedDB、打開時填回、換項目時 confirm、送出後刪除（features.md 4.1「草稿」）
流程見 docs/progress.md「委託申請頁」
*/
import { ref, onMounted, computed, watch, nextTick, onUnmounted } from 'vue'
import StepNumber from '@/shared/components/StepNumber.vue'
import OptionButton from '@/shared/components/OptionButton.vue'
import FieldLabel from '@/shared/components/FieldLabel.vue'
import FormInput from '@/shared/components/FormInput.vue'
import FormTextarea from '@/shared/components/FormTextarea.vue'
import FormCheckbox from '@/shared/components/FormCheckbox.vue'
import ImageUploadGrid from '@/shared/components/ImageUploadGrid.vue'
import UserInfoBar from '@/shared/components/UserInfoBar.vue'
import OpenStatusTag from '@/shared/components/OpenStatusTag.vue'
import Button from '@/shared/components/Button.vue'
import CommissionItemSelect from '@/features/order/components/CommissionItemSelect.vue'
import ApplyStepItem from '@/features/order/components/ApplyStepItem.vue'
import type { UploadImage } from '@/shared/types/upload'
import { useRoute, useRouter } from 'vue-router'
import type { ApplyDraft, ApplyInfo } from '@/features/order/types'
import { createOrder, fetchApplyInfo } from '@/features/order/api'
import { formatAmount } from '@/shared/utils/formatAmount'
import { useAuthStore } from '@/features/account/store'
import { saveApplyDraft, loadApplyDraft, clearApplyDraft } from '@/features/order/applyDraft'

const auth = useAuthStore()
const userId = auth.currentUser?.id
const STEP_TITLES = ['委託項目與規格', '需求描述', '授權範圍', '預算與時程', '確認委託內容']

// ① 委託項目與規格
const orientation = ref<'直式' | '橫式'>('直式')
const customSize = ref('')
const ageRating = ref<'全年齡' | 'R-18'>('全年齡')
// ② 需求描述
const description = ref('')
const referenceImages = ref<UploadImage[]>([])
// ③ 授權範圍
const license = ref<'個人' | '商業'>('個人')
// ④ 預算與時程（選填）
const budget = ref('')
// 預算選填：空白不算錯；有填就要是大於 0 的整數
const budgetError = computed(() =>
  budget.value === '' || /^[1-9]\d*$/.test(budget.value) ? '' : '請輸入大於 0 的整數',
)
const expectedDate = ref('')
// ⑤ 同意條款
const agreed = ref(false)
const route = useRoute()
const router = useRouter()
const info = ref<ApplyInfo | null>(null)
const isLoading = ref(true)
const selectedItemId = ref('')

// 第⑤區總覽：①～④任何一欄改變時自動重算
const overviewRows = computed(() => {
  const item = selectedItem.value
  const creator = info.value?.creator
  if (!item || !creator) return [] // 還在載入，或查無項目

  // 說明最多 500 字，摘要只放前 20 字
  const text = description.value.trim()
  const shortText = text.length > 20 ? `${text.slice(0, 20)}...` : text

  return [
    {
      step: 1,
      title: '1　委託項目與規格',
      summary: joinParts([item.title, orientation.value, customSize.value.trim(), ageRating.value]),
    },
    {
      step: 2,
      title: '2　需求描述',
      summary: joinParts([shortText || '未填說明', `參考圖 ${referenceImages.value.length} 張`]),
    },
    { step: 3, title: '3　授權範圍', summary: `${license.value}用途` },
    {
      step: 4,
      title: '4　預算與時程',
      summary: joinParts([
        `項目價格 ${formatAmount(item.price)}+`,
        budget.value && !budgetError.value ? `我的預算 ${formatAmount(Number(budget.value))}` : '',
        expectedDate.value ? `預期收稿 ${expectedDate.value.replaceAll('-', ' / ')}` : '',
        item.stage_plan_pref,
        isNoDeposit.value ? '不收訂金（一次付清）' : `訂金 ${creator.deposit_percent}`,
      ]),
    },
  ]
})

// 把幾段文字用「｜」接起來，空字串（沒填的）跳過
function joinParts(parts: string[]) {
  return parts.filter((part) => part !== '').join('｜')
}

// 【點⑤某一列的「修改」時觸發】捲到那一區；step 是 1～4
function scrollToStep(step: number) {
  document.getElementById(`apply-step-${step}`)?.scrollIntoView({ behavior: 'smooth' })
}

// 右欄填寫進度：目前捲到第幾區（1～5）
const currentStep = ref(1)

// 【捲動時、資料載入完時觸發】區塊頂端到視窗高度一半就算捲到，編號最大的那個是目前的區塊
function updateCurrentStep() {
  const middle = window.innerHeight / 2
  let step = 1
  STEP_TITLES.forEach((_, index) => {
    const section = document.getElementById(`apply-step-${index + 1}`)
    if (section && section.getBoundingClientRect().top <= middle) step = index + 1
  })
  currentStep.value = step
}

onMounted(async () => {
  window.addEventListener('scroll', updateCurrentStep, { passive: true })
  const itemId = route.query.item
  if (typeof itemId === 'string') {
    info.value = await fetchApplyInfo(itemId)
    selectedItemId.value = itemId
    if (userId) {
      const draft = await loadApplyDraft(userId)
      if (draft && draft.item_id === itemId) {
        fillFormFromDraft(draft)
      } else if (draft) {
        const ok = window.confirm(
          '你有一筆還沒送出的委託申請，要改成申請這一筆嗎？（按「確定」會刪除原本還沒送出的內容；按「取消」會回到原本那筆申請）',
        )
        if (ok) {
          await clearApplyDraft(userId)
        } else {
          router.replace({ query: { item: draft.item_id } })
          info.value = await fetchApplyInfo(draft.item_id)
          selectedItemId.value = draft.item_id
          fillFormFromDraft(draft)
        }
      }
    }
  }
  isLoading.value = false
  await nextTick() // 等五個區塊真的畫到畫面上，才量得到位置
  updateCurrentStep()
  //【從手機驗證頁回來時呼叫】
  if (route.query.step === '5') scrollToStep(Number(route.query.step)) //頁面上的step 5
  canSaveDraft = true
})

// 【讀到同一個項目的草稿時觸發】把草稿內容填回①～④區（同意條款不存，所以不填）
// 項目不用填：只有草稿的項目等於網址的項目時才會呼叫，onMounted 已經設好 selectedItemId
function fillFormFromDraft(draft: ApplyDraft) {
  orientation.value = draft.canvas_orientation
  customSize.value = draft.custom_size
  ageRating.value = draft.age_rating
  description.value = draft.spec_note
  license.value = draft.license_level
  budget.value = draft.budget
  expectedDate.value = draft.expected_date
  // 草稿只存 File；預覽用的 blob: 網址重新整理後就失效，所以每張重新產生一個
  referenceImages.value = draft.reference_images.map((file) => ({
    file,
    url: URL.createObjectURL(file),
  }))
}

// 【離開頁面時觸發】停止聽捲動，不然到別頁捲動還會一直呼叫
onUnmounted(() => {
  window.removeEventListener('scroll', updateCurrentStep)
})

// 目前選中的那一筆項目：info 抓到資料、或在①換項目（selectedItemId 變）時自動重算；找不到是 undefined
const selectedItem = computed(() =>
  info.value?.items.find((item) => item.item_id === selectedItemId.value),
)
// 【在①換項目時觸發】換到不可商用的項目，已選的「商業」改回「個人」（features.md 4.1）
watch(selectedItem, (item) => {
  if (item && !item.commercial_allowed) license.value = '個人'
})
// 分段方案的階段順序：④和右欄共用，換項目時自動重算
const stageText = computed(() =>
  selectedItem.value?.stage_plan_pref === '三點分段'
    ? '草稿 > 精稿 > 完稿'
    : '草稿 > 線稿 > 彩稿 > 精稿 > 完稿',
)
// 創作者設「無需先支付」時，畫面顯示「不收訂金（一次付清）」（features.md 訂金比例）
const isNoDeposit = computed(() => info.value?.creator.deposit_percent === '無需先支付')

// 【勾同意、改預算時自動重算】能不能送出：有勾同意、預算沒有錯誤、創作者接案中
const canSubmit = computed(
  () => agreed.value && !budgetError.value && info.value?.creator.is_open === true,
)
const isSubmitting = ref(false) // 送出中，按鈕反灰，防連按送兩次
const submitError = ref('') // 送出失敗時顯示的文字

// 【按「我要委託」時觸發】確認 → 整理資料 → 送出 → 成功就去約稿管理
async function onSubmit() {
  if (!canSubmit.value || isSubmitting.value) return
  // 【還沒手機驗證時】說明版 confirm → 立刻存草稿 → 去驗證頁，不送出（features.md 4.1、ACC-06）
  if (!auth.currentUser?.phone_verified) {
    if (
      !window.confirm(
        '確定要送出委託申請嗎？第一次委託需要先驗證手機。你填的內容已經存好，驗證完會帶你回到這頁，再確認一次就能送出。',
      )
    )
      return

    clearTimeout(draftTimer)
    if (userId) await saveApplyDraft(userId, buildDraft())
    router.push({ path: '/verify-phone', query: { from: 'order', item: selectedItemId.value } })
    return
  }

  if (!window.confirm('確定要送出委託申請嗎？')) return

  isSubmitting.value = true
  submitError.value = ''
  try {
    const result = await createOrder({
      item_id: selectedItemId.value,
      canvas_orientation: orientation.value,
      custom_size: customSize.value.trim() || null,
      age_rating: ageRating.value,
      spec_note: description.value.trim() || null,
      license_level: license.value,
      budget: budget.value ? Number(budget.value) : null,
      expected_date: expectedDate.value || null,
      reference_images: referenceImages.value
        .map((image) => image.file)
        .filter((file): file is File => file !== null),
    })
    if (!result.ok) {
      submitError.value = result.message
      return
    }
    clearTimeout(draftTimer)
    if (userId) await clearApplyDraft(userId)
    router.push(`/orders/${result.order_id}`)
  } finally {
    isSubmitting.value = false
  }
}

let draftTimer: ReturnType<typeof setTimeout> | undefined // 存草稿的計時器，放外面下次觸發才拿得到上一次的
let canSaveDraft = false // onMounted 讀完草稿才打開，避免空白表單蓋掉舊草稿

// 【停止輸入 0.5 秒後、或去驗證手機前呼叫】把①～④現在的樣子組成一份草稿
function buildDraft(): ApplyDraft {
  return {
    item_id: selectedItemId.value,
    canvas_orientation: orientation.value,
    custom_size: customSize.value,
    age_rating: ageRating.value,
    spec_note: description.value,
    license_level: license.value,
    budget: budget.value,
    expected_date: expectedDate.value,
    reference_images: referenceImages.value
      .map((image) => image.file)
      .filter((file): file is File => file !== null),
  }
}

// 【①～④欄位或項目改變時觸發】停止輸入 0.5 秒後存草稿（不含同意條款）
watch(
  [
    selectedItemId,
    orientation,
    customSize,
    ageRating,
    description,
    referenceImages,
    license,
    budget,
    expectedDate,
  ],
  () => {
    clearTimeout(draftTimer)

    if (!userId) return
    if (selectedItemId.value === '') return
    if (!canSaveDraft) return
    const draft = buildDraft()

    draftTimer = setTimeout(() => {
      saveApplyDraft(userId, draft)
    }, 500)
  },
)
</script>

<style lang="scss" scoped>
@use '@/styles/breakpoints' as bp;

.apply-page {
  display: flex;
  flex-direction: column;
  gap: var(--space-4); // 頁首到主體 32（Figma 593:6249）
  padding-block: var(--space-6);
  color: var(--color-text-primary);
}

.page-heading {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);

  h1,
  p {
    margin: 0;
  }
}

// 灰字：麵包屑、欄位旁說明、唯讀值的標題
.breadcrumb,
.hint {
  color: var(--color-text-secondary);
}

// 主體：手機上下排（摘要在上），平板以上左右排；左右間距 24（Figma 593:6253）
.apply-body {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);

  @include bp.tablet-up {
    flex-direction: row;
    align-items: flex-start;
  }
}

// 左欄：五張卡片，間距 32；吃掉右欄以外的寬度
.apply-form {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--space-4);
  min-width: 0; // 內容太寬時允許縮，不撐破版面
}

// 白色卡片（同接案設定頁）：桌機內距 40、手機 24
.card {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: var(--space-3);
  border-radius: var(--radius-card);
  background: var(--color-bg-card);
  scroll-margin-top: var(--space-3); // 點「修改」捲過來時，上方留一點空隙

  @include bp.tablet-up {
    padding: var(--space-5);
  }
}

// 卡片標題：步驟編號＋區塊名，間距 12
.card-heading {
  display: flex;
  align-items: center;
  gap: 12px;
}

// Figma 用 H3 的 Medium，比 .text-h3 預設的 bold 細一階（同接案設定頁）
.card-title {
  margin: 0;
  font-weight: var(--font-weight-medium);
}

// 一個欄位：標題列和內容間距 12
.field {
  display: flex;
  flex-direction: column;
  gap: 4px;
  p {
    margin: 0;
  }
}

// 欄位標題列：標題＋小字（必填、唯讀標籤）並排，間距 8
.field-title {
  display: flex;
  align-items: center;
  gap: 4px;

  p {
    margin: 0;
  }
}

.options {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

// 「唯讀」小膠囊（Figma 593:6368）
.readonly-tag {
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--color-bg-main);
  color: var(--color-text-secondary);
}

// 淺灰資訊框：授權條款摘要、項目資訊（Figma 593:6365、593:6376）
.info-box {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  margin: 0;
  padding: 20px;
  border-radius: 12px;
  background: var(--color-bg-subtle);
}

// 條款摘要：前面用「・」，照 Figma
.terms-list {
  margin: 0;
  padding: 0;
  list-style: none;
  color: var(--color-text-secondary);

  li::before {
    content: '・';
  }
}

// 項目資訊一列：左標題＋唯讀標籤、右值；列距 12
dl.info-box {
  gap: 12px;
}

.info-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-1) var(--space-2);

  dd {
    margin: 0;
  }
}

// 我的預算、預期收稿日期：平板以上並排，間距 24
.budget-row {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);

  > * {
    flex: 1;
    min-width: 0;
  }

  @include bp.tablet-up {
    flex-direction: row;
  }
}

// 第⑤區總覽：外框圓角 12，每列底線分隔（Figma 593:6419）
.overview {
  margin: 0;
  padding: 0;
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: 12px;
  list-style: none;
}

.overview-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-1) var(--space-3);
  padding: var(--space-2) 20px;

  & + & {
    border-top: 1px solid var(--color-border);
  }

  @include bp.tablet-up {
    flex-wrap: nowrap;
  }
}
.submit-error {
  color: var(--color-error);
}
// 區塊名固定寬 180，摘要吃剩下的寬
.overview-title {
  flex-shrink: 0;
  width: 180px;
}

.overview-summary {
  flex: 1;
  min-width: 0;
}

.overview-edit {
  flex-shrink: 0;
  padding: 0;
  border: none;
  background: none;
  color: var(--color-text-primary);
  cursor: pointer;
  transition: color 0.2s ease;
}

// 條款文字：FormCheckbox 外層是 caption 字級，裡面的小字是行內元素時會對齊大字的底線、看起來偏下
// 改成 block 就有自己的一行高度，才會真的跟方框置中
.agree-text {
  display: block;
}

.terms-link {
  text-decoration: underline;
}

// 送出：按鈕置中、Figma 寬 400，下方說明
.submit {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  text-align: center;

  p {
    margin: 0;
  }
}

// 前面加 .submit 提高權重，才蓋得過 Button 自己的 width: 100%
.submit .submit-button {
  width: 100%;
  max-width: 400px;
}

// 右欄摘要卡：內距 32、區塊間距 24；手機排到表單上面（order 數字小的在前）
.summary {
  order: -1;
  gap: var(--space-3);
  padding: var(--space-3);

  @include bp.tablet-up {
    position: sticky;
    top: 20px;
    order: 0;
    flex-shrink: 0;
    width: 300px;
    padding: var(--space-4);
  }

  @include bp.desktop-up {
    width: 420px;
  }

  p {
    margin: 0;
  }
}

.creator {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-1);
}

.divider {
  width: 100%;
  height: 1px;
  margin: -4px;
  border: none;
  background: var(--color-border-light);
}

.summary-item,
.progress {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}
.summary-layout {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-block: 0;
  margin-left: -22px;
  li::marker {
    color: var(--color-required);
    font-size: 1em;
  }
}
.progress {
  gap: 12px;
}

@media (hover: hover) {
  .overview-edit:hover {
    color: var(--color-text-secondary);
  }
}
.commercial-hint {
  display: inline-block;
  height: fit-content;
  padding-left: 2px;
  padding-top: 8px;
}
</style>
