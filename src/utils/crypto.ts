import { createHash } from 'crypto'
import dotenv from 'dotenv'
dotenv.config()
//tạo hàm nhận vào content mã hóa thành sha256
function sha256(content: string) {
  return createHash('sha256').update(content).digest('hex') //tạo ra 1 đoạn hash từ sha256 và thêm 1 đoạn content
}

//tạo hàm nhận vào password và mã hóa sha256
export function hashPassword(password: string) {
  return sha256(password + process.env.PASSWORD_SECRET)
}
