// viết hàm valudate nhận vào checkScema
// hàm sẽ trả ra middleware xử lý lỗi
// ai gọi validate(checkSchema) nhận đc middleware
import { error } from 'console'
import { Request, Response, NextFunction } from 'express'
import { ValidationChain, validationResult } from 'express-validator'
import { RunnableValidationChains } from 'express-validator/lib/middlewares/schema'
import HTTP_STATUS from '~/constants/httpStatus'
import { EntityError, ErrorWithStatus } from '~/models/Errors'
//validation ở đây là checkSchema ấ, tại thích để tên là validation
//t là validation có khả năng chạy và khi chạy thì sẽ nhận đc validationChain
export const validate = (validation: RunnableValidationChains<ValidationChain>) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    //run ở đây là promise nên await để chờ nó chạy
    await validation.run(req) //ghi lỗi vào request
    const errors = validationResult(req) //lấy lỗi trong request ra
    if (errors.isEmpty()) {
      return next()
    } else {
      const errorObject = errors.mapped() //thay vì array thì mình dùng mapped nó sẽ dồn nhiều lỗi của 1 thằng thành 1 lỗi chung
      const entityError = new EntityError({ errors: {} })
      for (const key in errorObject) {
        const { msg } = errorObject[key]
        if (msg instanceof ErrorWithStatus && msg.status != HTTP_STATUS.UNPROCESSABLE_ENTITY) {
          return next(msg)
        }
        entityError.errors[key] = msg
      }
      next(entityError)
    }
  }
}
