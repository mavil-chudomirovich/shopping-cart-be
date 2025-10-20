//chức năng file này là định nghĩa lại các thư viện trong máy mình nếu cần

import { Request } from 'express'
import { TokenPayLoad } from './models/requests/users.requests'
declare module 'express' {
  interface Request {
    decode_authorization?: TokenPayLoad
    decode_refresh_token?: TokenPayLoad
    decode_email_verify_token?: TokenPayLoad
    decode_forgot_password_token?: TokenPayLoad
  }
}
