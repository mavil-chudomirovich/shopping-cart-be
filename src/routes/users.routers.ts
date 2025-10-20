import express, { Request, Response } from 'express'
import {
  changePasswordController,
  forgotPasswordController,
  getmeController,
  loginController,
  logoutController,
  refreshTokenController,
  registerController,
  resendVerifyEmailController,
  resetPasswordController,
  updateMeController,
  verifyEmailTokenController,
  verifyForgotPasswordTokenController
} from '~/controller/users.controllers'
import { filterMiddleware } from '~/middlewares/common.middlewares'
import {
  accessTokenValidator,
  changePasswordValidator,
  emailVerifyTokenValidator,
  forgotPasswordTokenValidator,
  forgotPasswordValidator,
  loginValidator,
  refreshTokenValidator,
  registerValidator,
  resetPasswordValidator,
  updateMeValidator
} from '~/middlewares/users.middlewares'
import { UpdateMeReqBody } from '~/models/requests/users.requests'
import { WrapAsync } from '~/utils/handlers'

//dựng userRouter
const userRouter = express.Router()
//setup middleware cho userRouter

//handler
// các req và res ở đây đều là 1
//handler nằm ở giữa là middleware, có callback nhận vào next để chuyển qua hàm tiếp theo
//        nằm ở cuối là controller, muốn vào được thằng controller thì phải đi qua mấy thằng middleware
//nếu middleware mà thiếu next thì nó sẽ đứng quài luôn chứ k qua mấy hàm tiếp theo
//app dùng userRouter

/*
desc: Register a new user
path: /register
method: post
body:{
    name: string,
    email: string,
    password: string,
    confirm_password: string,
    date_of_birth: string có cấu trúc ISO8601
}
*/
userRouter.post('/register', registerValidator, WrapAsync(registerController))

/*
//next nếu có nội dung bên trong thì nó đi một phát tới error handler lun
    //vậy throw vs next khác nhau chổ nào, next có thể chạy trong môi trường bất đồng bộ(async) đc
    //còn throw thì k thể chạy trong môi trường bất đồng bộ
    //nếu muốn throw xài đc thì phải bỏ nó vô try catch, trong catch thì bỏ err đó vô cái next cho nó đi

    //Mình thấy next ngon nhưng khi sv bị lỗi thì nó luôn luôn xài throw, chúng ta k đc chê cơ chế try catch next :>

    //Ở tầng middle ware thì chúng ta k sợ j hết vì nó k chơi vs database nên nó cũng sẽ k có hàm async đâu mà sợ
    cứ throw thoải mái

    còn ở controller thì nó chs vs database nhiều nên có async nhiều lắm nên tập xài cơ chế try catch next đi
*/

/*desc: login
path: users/login
method: post
body:{
    email: string
    password: string
}

*/

userRouter.post('/login', loginValidator, WrapAsync(loginController))

/*desc: logout
pathL users/logout
method: post
header: {
    Authorization: 'Bearer <accress_token>'
}
body:{
    refresh_token: string
}
*/
userRouter.post('/logout', accessTokenValidator, refreshTokenValidator, WrapAsync(logoutController))

/*desc: verify email
Khi người dùng nhấn vào link có trong email của họ
thì evt (email verify token) sẽ gửi lên server be thông qua req.query
path: users/verify-email/?email_verify_token=string
method: get
*/
userRouter.get(
  '/verify-email/', //
  emailVerifyTokenValidator, //chổ này check validate thoi
  WrapAsync(verifyEmailTokenController) //chổ này mới kiểm tra, xác thưc
)

/*desc: resend email verify token
người dùng sẽ dùng chức năng này khi làm mất, lạc email
phải đăng nhập thì mới cho verify
header{
    Authorization" 'Bearer <access_token>'
}
method: post

*/
userRouter.post(
  '/resend-verify-email',
  accessTokenValidator, //
  WrapAsync(resendVerifyEmailController)
)

/*desc: forgot password
Khi quê mật khẩu thì dùng chức năng này
path: users/forgot-password
method: post
body:{
  email: string
}
*/
userRouter.post(
  '/forgot-password',
  forgotPasswordValidator, //
  WrapAsync(forgotPasswordController)
)

/*desc: verify forgot password password token
kiểm tra mã verify forgot password token có còn hiệu lực k
path: users/verify-forgot-password
method: post
body: {
  forgot_password_token: string
}
*/
userRouter.post(
  '/verify-forgot-password', //
  forgotPasswordTokenValidator, //kiểm tra forgot_password_token
  WrapAsync(verifyForgotPasswordTokenController) // xử lý logic verify forgot password token
)

/*desc: reset password
path: users/reset-password
method: post
body:{
  password: string,
  confirm_password: string,
  forgot_password_token: string,
}
*/
userRouter.post(
  '/reset-password',
  forgotPasswordTokenValidator, //kiểm tra forgot_password_token
  resetPasswordValidator, //kiểm tra password, confirm_password, forgot_password_token
  WrapAsync(resetPasswordController) // xử lí logic
)
/*des: get-me
lấy thông tin của chính mình
path: user/me
method: post
headers: {
  Authorization: 'Bearer <access_token>'

}
*/
userRouter.post(
  '/me',
  accessTokenValidator, //
  WrapAsync(getmeController)
)
/*des: update profile của user
path: '/me'
method: patch
Header: {Authorization: Bearer <access_token>}
body: {
  name?: string
  date_of_birth?: Date
  bio?: string // optional
  location?: string // optional
  website?: string // optional
  username?: string // optional
  avatar?: string // optional
  cover_photo?: string // optional}
*/

userRouter.patch(
  '/me',
  //cần 1 hàm sàn lọc req.body ở đây
  filterMiddleware<UpdateMeReqBody>([
    'name',
    'date_of_birth',
    'bio',
    'location',
    'website',
    'avatar',
    'username',
    'cover_photo'
  ]),
  accessTokenValidator, //
  updateMeValidator,
  WrapAsync(updateMeController)
)

/*desc: change-password
đổi mật khẩu
path: users/change-password
headers: {
Authorization: 'Bearer <access token>'
}
body: {
  old_password: string,
  password: string,
  confirm_password: string
}
*/
userRouter.put(
  '/change-password', //
  accessTokenValidator,
  changePasswordValidator,
  WrapAsync(changePasswordController)
)

/*desc: refresh token
chức năng này dùng khi ac hết hạn, cần lấy về ac mới (quà tặng kèm là rf mới)
path: user/refresh-token
method: post
body: {
  refresh_token: string
}
*/
userRouter.post(
  '/refresh-token',
  refreshTokenValidator, //
  WrapAsync(refreshTokenController)
)
export default userRouter
