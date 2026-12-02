// 上傳燈箱的一張圖：file 送出用、url 預覽用
// 新選的圖：file 是使用者電腦裡的檔案、url 是 blob: 暫時網址；編輯時帶入的舊圖：已經在伺服器上，file 是 null、url 是一般網址
export type UploadImage = { file: File | null; url: string }
