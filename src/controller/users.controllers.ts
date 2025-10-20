import { NextFunction, Request, Response } from 'express'
import {
  ChangePasswordReqBody,
  LoginReqBody,
  LogoutReqBody,
  RefreshTokenReqBody,
  RegisterReqBody,
  ResetPasswordReqBody,
  TokenPayLoad,
  UpdateMeReqBody,
  VerifyEmailReqQuery,
  VerifyForgotPasswordTokenReqBody
} from '~/models/requests/users.requests'
import usersServices from '~/services/users.services'
import { ParamsDictionary } from 'express-serve-static-core'
import { ErrorWithStatus } from '~/models/Errors'
import HTTP_STATUS from '~/constants/httpStatus'
import { USERS_MESSAGES } from '~/constants/message'
import { UserVerifyStatus } from '~/constants/enums'

//controller là handler có nhiệm vụ tập kết dữ liệu từ người
//dùng và phân phát vào các service đúng chổ

//dễ hiểu hơn
// controller là nơi tập kết và xử lí logic cho các dữ liệu nhận đc
// trong controller các dữ liệu đều phải clean

//định nghĩa lại req.body cho nó sổ code ra dữ liệu mình muốn
export const registerController = async (req: Request<ParamsDictionary, any, RegisterReqBody>, res: Response) => {
  const { email } = req.body
  //gọi service và tạo user từ email, password trong req.body
  // lưu user đó vào user collection của mongoDB
  //kiểm tra email có bị trùng chưa | email có tồn tại chưa | có ai dùng chưa
  const isDup = await usersServices.checkEmailExist(email) //chơi với database thì chịu khó sờ
  if (isDup) {
    // const customError = new Error('Email has been used')
    // //nếu chổ này quăng lỗi ra luông thì nó sẽ k hiển thị lỗi, vì enumerable nó đang fasle, nó sẽ k duyệt cái mảng đó để in ra lỗi đc, phải mod lại
    // Object.defineProperty(customError, 'message', {
    //   enumerable: true
    // })
    // throw customError
    throw new ErrorWithStatus({
      status: HTTP_STATUS.UNPROCESSABLE_ENTITY, //422
      message: USERS_MESSAGES.EMAIL_ALREADY_EXISTS
    })
  }
  const result = await usersServices.register(req.body) //tự tin đưa hết luôn tại định nghĩa r
  res.status(HTTP_STATUS.CREATED).json({
    message: USERS_MESSAGES.REGISTER_SUCCESS,
    result
  })
}

export const loginController = async (
  req: Request<ParamsDictionary, any, LoginReqBody>,
  res: Response,
  next: NextFunction
) => {
  //cần lấy email và password để tìm xem user nào đang sỡ hữu
  //nấu k có thì user nào ngừng cuộc chơi
  //nếu có thì tạo at và rt
  const { email, password } = req.body
  const result = await usersServices.login({ email, password })
  res.status(HTTP_STATUS.OK).json({
    message: USERS_MESSAGES.LOGIN_SUCCESS,
    result //at rt
  })
}

export const logoutController = async (
  req: Request<ParamsDictionary, any, LogoutReqBody>,
  res: Response,
  next: NextFunction
) => {
  //xem thử user_id trong payload của refresh_token và access_token có giống không?
  const { refresh_token } = req.body
  const { user_id: user_id_at } = req.decode_authorization as TokenPayLoad
  const { user_id: user_id_rf } = req.decode_refresh_token as TokenPayLoad
  if (user_id_at != user_id_rf) {
    throw new ErrorWithStatus({
      status: HTTP_STATUS.UNAUTHORIZED, //401
      message: USERS_MESSAGES.REFRESH_TOKEN_IS_INVALID
    })
  }
  //nếu mà trùng rồi thì mình xem thử refresh_token có đc quyền dùng dịch vụ không ?
  await usersServices.checkRefreshToken({
    user_id: user_id_at,
    refresh_token
  })
  //khi nào có mã đó trong databasse thì mình tiến hành logout (xóa rf khỏi hệ thống)
  await usersServices.logout(refresh_token)

  res.status(HTTP_STATUS.OK).json({
    message: USERS_MESSAGES.LOGOUT_SUCCESS
  })
}

export const verifyEmailTokenController = async (
  req: Request<ParamsDictionary, any, any, VerifyEmailReqQuery>,
  res: Response,
  next: NextFunction
) => {
  const { email_verify_token } = req.query
  const { user_id } = req.decode_email_verify_token as TokenPayLoad
  //khi họ bấm vào link, thì họ sẽ gửi email verify token lên thông qua
  //req.query
  //kiểm tra xem trong database có user nào sỡ hữu là user_id trong payload
  //                            và email_verify_token

  const user = await usersServices.checkEmailVerifyToken({ user_id, email_verify_token })
  //kiểm tra xem user tìm đc bị banned chưa, chưa thì mới verify
  if (user.verify == UserVerifyStatus.Banned) {
    throw new ErrorWithStatus({
      status: HTTP_STATUS.UNAUTHORIZED, //402
      message: USERS_MESSAGES.EMAIL_HAS_BEEN_BANNED
    })
  } else {
    //chưa verify thì mình verify
    const result = await usersServices.verifyEmail(user_id)
    //sau khi verify thì
    res.status(HTTP_STATUS.OK).json({
      message: USERS_MESSAGES.VERIFY_EMAIL_SUCCESS,
      result //ac rf
    })
  }
}

export const resendVerifyEmailController = async (
  req: Request<ParamsDictionary, any, any>,
  res: Response,
  next: NextFunction
) => {
  //dùng user_id tìm user đó
  const { user_id } = req.decode_authorization as TokenPayLoad
  const user = await usersServices.findUserByID(user_id)
  if (!user) {
    throw new ErrorWithStatus({
      status: HTTP_STATUS.NOT_FOUND, //404
      message: USERS_MESSAGES.USER_NOT_FOUND
    })
  }
  if (user.verify == UserVerifyStatus.Verified) {
    throw new ErrorWithStatus({
      status: HTTP_STATUS.OK,
      message: USERS_MESSAGES.EMAIL_HAS_BEEN_VERIFY
    })
  } else if (user.verify == UserVerifyStatus.Banned) {
    throw new ErrorWithStatus({
      status: HTTP_STATUS.UNAUTHORIZED,
      message: USERS_MESSAGES.EMAIL_HAS_BEEN_BANNED
    })
  } else {
    //chưa verify thì resed
    await usersServices.resendEmailVerify(user_id)
    res.status(HTTP_STATUS.OK).json({
      message: USERS_MESSAGES.RESEND_EMAIL_VERIFY_TOKEN_SUCCESS
    })
  }
  //kiểm tra user đó có verify hay bị banned không ?
  //nếu k thì mới resendEmailVerify
}

export const forgotPasswordController = async (
  req: Request<ParamsDictionary, any, any>,
  res: Response,
  next: NextFunction
) => {
  const { email } = req.body
  const hasUser = await usersServices.checkEmailExist(email)
  if (!hasUser) {
    throw new ErrorWithStatus({
      status: HTTP_STATUS.NOT_FOUND,
      message: USERS_MESSAGES.USER_NOT_FOUND
    })
  } else {
    await usersServices.forgotPassword(email)
    res.status(HTTP_STATUS.OK).json({
      message: USERS_MESSAGES.CHECK_EMAIL_TO_RESET_PASSWORD
    })
  }
}

export const verifyForgotPasswordTokenController = async (
  req: Request<ParamsDictionary, any, VerifyForgotPasswordTokenReqBody>,
  res: Response,
  next: NextFunction
) => {
  //vào được đây có nghĩa là forgot_password_token trong body là hợp lệ
  const { forgot_password_token } = req.body
  //lấy thêm usesr_id để tìm xem user có sở hữu forgot_password_token này không
  const { user_id } = req.decode_forgot_password_token as TokenPayLoad
  //kiểm tra xem forgot_password_token có còn trong database này không?
  await usersServices.checkForgotPasswordToken({ user_id, forgot_password_token })
  //nếu qua hàm trên ok thì token hợp lệ
  res.status(HTTP_STATUS.OK).json({
    message: USERS_MESSAGES.VERIFY_FORGOT_PASSWORD_TOKEN_SUCCESS
  })
}
export const resetPasswordController = async (
  req: Request<ParamsDictionary, any, ResetPasswordReqBody>,
  res: Response,
  next: NextFunction
) => {
  //vào được đây có nghĩa là forgot_password_token trong body là hợp lệ
  const { forgot_password_token, password } = req.body
  //lấy thêm usesr_id để tìm xem user có sở hữu forgot_password_token này không
  const { user_id } = req.decode_forgot_password_token as TokenPayLoad
  //kiểm tra xem forgot_password_token có còn trong database này không?
  await usersServices.checkForgotPasswordToken({ user_id, forgot_password_token })
  //nếu qua hàm trên ok thì token hợp lệ thì mình reset password
  await usersServices.resetPassword({ user_id, password })
  res.status(HTTP_STATUS.OK).json({
    message: USERS_MESSAGES.RESET_PASSWORD_SUCCESS
  })
}

export const getmeController = async (
  req: Request<ParamsDictionary, any, any>, //
  res: Response,
  next: NextFunction
) => {
  const { user_id } = req.decode_authorization as TokenPayLoad
  //với user_id này mình tìm đc thông tin của user đó
  //nhưng mình k nên đưa hết thông tim cho người ta
  const userInfor = await usersServices.getMe(user_id)
  res.status(HTTP_STATUS.OK).json({
    message: USERS_MESSAGES.GET_ME_SUCCESS,
    userInfor
  })
}
export const updateMeController = async (
  req: Request<ParamsDictionary, any, UpdateMeReqBody>,
  res: Response,
  next: NextFunction
) => {
  //người ta gửi access_token lên để chứng minh là họ đã đăng nhập
  // đồng thời cũng cho mình biết họ là ai thông qua user_id từ payload
  const { user_id } = req.decode_authorization as TokenPayLoad
  //req.body chứa các thuộc tính mà người dùng muốn cập nhật
  const payload = req.body //payload là nội dung người dùng gửi lên
  //ta muốn account phải verify thì ms đc cập nhật
  await usersServices.checkEmailVerified(user_id)
  //nếu gọi hàm trên mà k có gì xảy ra thì user đã verify rồi
  //mình tiến hành cập nhập thông tin mà người dùng đã cung cấp
  const userInfor = await usersServices.updateMe({ user_id, payload })
  res.status(HTTP_STATUS.OK).json({
    message: USERS_MESSAGES.UPDATE_PROFILE_SUCCESS,
    userInfor
  })
}

export const changePasswordController = async (
  req: Request<ParamsDictionary, any, ChangePasswordReqBody>,
  res: Response,
  next: NextFunction
) => {
  const { user_id } = req.decode_authorization as TokenPayLoad
  const { old_password, password } = req.body
  await usersServices.changePassword({
    user_id,
    old_password,
    password
  })
  //nếu đổi thành công thì
  res.status(HTTP_STATUS.OK).json({
    message: USERS_MESSAGES.CHANGE_PASSWORD_SUCCESS
  })
}

export const refreshTokenController = async (
  req: Request<ParamsDictionary, any, RefreshTokenReqBody>,
  res: Response,
  next: NextFunction
) => {
  const { user_id, exp } = req.decode_refresh_token as TokenPayLoad
  const { refresh_token } = req.body
  await usersServices.checkRefreshToken({ user_id, refresh_token })
  //nếu kiểm tra rf token còn hiệu lực thì tiến hành refreshtoken cho người dùng
  const result = await usersServices.refreshToken({ user_id, refresh_token, exp })
  //trả lại cho người dùng
  res.status(HTTP_STATUS.OK).json({
    message: USERS_MESSAGES.REFRESH_TOKEN_SUCCESS,
    result //acc và rf mới
  })
}
