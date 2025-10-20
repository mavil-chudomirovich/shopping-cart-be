// file này lưu hàm dùng để tạo ra 1 token
import jwt, { JwtPayload } from 'jsonwebtoken'
import dotenv from 'dotenv'
import { TokenPayLoad } from '~/models/requests/users.requests'
dotenv.config()

export const signToken = ({
  payload,
  privateKey,
  options = { algorithm: 'HS256' }
}: {
  payload: string | Buffer | object
  privateKey: string
  options?: jwt.SignOptions
}) => {
  return new Promise<string>((resolve, reject) => {
    jwt.sign(payload, privateKey, options, (error, token) => {
      if (error) throw reject(error)
      else return resolve(token as string) // k có lỗi đâu đừng có lo :>
    })
  })
}

//làm hàm giúp ktra 1 token có đúng với chữ ký hay không
// nếu đúng thì trả ra payload đang có trong token đó
export const verifyToken = ({ token, privateKey }: { token: string; privateKey: string }) => {
  return new Promise<TokenPayLoad>((resolve, reject) => {
    jwt.verify(token, privateKey, (error, decode) => {
      //error chổ này là verifyError|JsonWebTokenError
      //decode ở đây chính là payload, là cái nội dung mình cất vào jwt
      if (error) throw reject(error)
      else return resolve(decode as TokenPayLoad)
    })
  })
}
