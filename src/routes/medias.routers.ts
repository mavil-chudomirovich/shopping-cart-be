import { Router } from 'express'
import { uploadImageController, uploadVideoController } from '~/controller/medias.controllers'
import { WrapAsync } from '~/utils/handlers'
const mediaRouter = Router()

//route giúp người dùng upload 1 bức hình
mediaRouter.post('/upload-image', WrapAsync(uploadImageController))
mediaRouter.post('/upload-video', WrapAsync(uploadVideoController))
export default mediaRouter
