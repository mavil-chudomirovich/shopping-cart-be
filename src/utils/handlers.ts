//file này lưu hàm WrapAsync
//WarpAsync nhận vào 'Req Handler A'
//sau đó trả ra 'Req Handler B' có cấu trúc try catch next
//và chạy 'Req Handler A' bên trong try

import { NextFunction, Request, RequestHandler, Response } from 'express'

export const WrapAsync = <P, T>(func: RequestHandler<P, any, any, T>) => {
  return async (req: Request<P, any, any, T>, res: Response, next: NextFunction) => {
    try {
      await func(req, res, next)
    } catch (error) {
      next(error)
    }
  }
}
