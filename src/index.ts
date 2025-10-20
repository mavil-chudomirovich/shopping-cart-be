import express from 'express'
import userRouter from './routes/users.routers'
import databaseServices from './services/database.services'
import { defaultErrrorHandler } from './middlewares/error.middlewares'
import mediaRouter from './routes/medias.routers'
import { initFolder } from './utils/file'
import staticRouter from './routes/static.router'
import dotenv from 'dotenv'

import { MongoClient } from 'mongodb'
dotenv.config()

//dùng express tạo server
const app = express()
const PORT = process.env.PORT || 3000
databaseServices.connect().then(() => {
  databaseServices.indexUsers()
  databaseServices.indexRefreshTokens()
}) //kết nối với mongoDB
initFolder()
// cũng giống console log nhma dir ở đây là log hết
// có lỗi j nó log hết

app.use(express.json()) //server dùng middelwares biến đổi các chuỗi json đc gửi lên thành một object để có thể . tới
//chữ use này là toàn cục thì bắt buộc mọi thứ phải đi qua đây
app.use('/users', userRouter)
app.use('/medias', mediaRouter)
app.use('/static', staticRouter)
//server mở ở port 3000
//http://localhost:3000/users/get-me
app.use(defaultErrrorHandler)
//bắt lỗi của toàn bộ hệ thống, lỗi ở đâu sẽ đổ hết về đây
app.listen(PORT, () => {
  console.log('SERVER BE đang mở ở port ' + PORT)
})
