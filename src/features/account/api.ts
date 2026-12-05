// account 功能的「後端呼叫」：頁面一律呼叫這裡，不直接 import mocks（structure.md 3.2）
// 現在比對假資料，後端好了改成呼叫 POST /auth/login（api.md 草案），頁面不用動
// 真正的比對在後端：前端送原始密碼（走 HTTPS），後端用 password_hash 裡存的鹽驗證；假資料的 password_hash 放明碼，所以這裡直接 ===
import { MOCK_USERS } from '@/mocks/user'

let sentPhone: string | null = null
let sentCode: string | null = null

// 【流程②：LoginPage 檢查欄位通過後呼叫】email＋密碼對得上就回傳帳號 ID，對不上回傳 null
export async function login(email: string, password: string): Promise<string | null> {
  const user = MOCK_USERS.find((row) => email === row.email && password === row.password_hash)
  return user?.id ?? null
}

// 【流程②：RegisterPage 檢查欄位通過後呼叫】模擬 POST /auth/register（api.md 2.1）
// ID 或 email 重複就回傳是哪一個（先查 ID），成功把新帳號加進 MOCK_USERS、回傳 null；暱稱可重複（ACC-01）
// 一定要 push 進 MOCK_USERS：auth.loginAs 是去那裡找人，沒加進去會登不進去
export async function register(
  email: string,
  id: string,
  nickname: string,
  password: string,
): Promise<'id_taken' | 'email_taken' | null> {
  const hasId = MOCK_USERS.some((row) => row.id === id)
  const hasEmail = MOCK_USERS.some((row) => row.email === email)
  if (hasId) return 'id_taken'
  if (hasEmail) return 'email_taken'

  MOCK_USERS.push({
    id: id,
    email: email,
    nickname: nickname,
    avatar_url: null,
    bio: null,
    password_hash: password,
    phone_verified: false,
    phone_number: null,
    account_status: '正常',
    lock_reason: null,
    deleted_at: null,
  })
  return null
}

// 【手機驗證：按「發送驗證碼」時呼叫】模擬 POST /phone-verifications（api.md 2.1）
// demo 不寄簡訊：產生 6 碼後記在上面的 sentPhone／sentCode（模擬後端的記憶），再回傳給頁面顯示
export async function sendPhoneCode(phone: string): Promise<string> {
  const cleaned = phone.replace(/[\s-]/g, '') // 去掉所有空白和 -：0912 345 678、0912-345-678 都變成 0912345678
  if (!cleaned) {
    throw new Error('手機號碼格式不正確')
  }
  // 產生 6 碼：0～999999 的整數，不足 6 位前面補 0（42 → 000042）
  const code = String(Math.floor(Math.random() * 1000000)).padStart(6, '0')
  sentPhone = cleaned
  sentCode = code
  return code
}

// 【手機驗證：按「完成驗證」時呼叫】模擬 POST /phone-verifications/confirm（api.md 2.1）
// 號碼和碼都要跟最後一次發送的一樣；寫回登入者由頁面做（同 updateProfile 的分工）
export async function confirmPhoneCode(phone: string, code: string): Promise<boolean> {
  const cleaned = phone.replace(/[\s-]/g, '') // 清理方式要和 sendPhoneCode 一樣，兩邊才比得起來
  return cleaned === sentPhone && code.trim() === sentCode
}
