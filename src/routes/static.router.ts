import express, { Router } from 'express'
import { UPLOAD_IMAGE_DIR, UPLOAD_VIDEO_DIR } from '~/constants/dir'
import { serveIMageController, serveVideoController } from '~/controller/static.controllers'
const staticRouter = Router()

// staticRouter.use('/image', express.static(UPLOAD_IMAGE_DIR))

staticRouter.get('/image/:namefile', serveIMageController)
//.namefile là param
staticRouter.get('/video/:namefile', serveVideoController)
// staticRouter.use('/video', express.static(UPLOAD_VIDEO_DIR))
export default staticRouter
