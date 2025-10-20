import fs from 'fs' //mudule chứa các method xử lý file
import { UPLOAD_IMAGE_TEMP_DIR, UPLOAD_VIDEO_DIR } from '~/constants/dir'
import { Request } from 'express'
import formidable, { File, Files } from 'formidable'

export const initFolder = () => {
  //nếu tìm không đc thì tạo mới thư mục
  ;[UPLOAD_IMAGE_TEMP_DIR, UPLOAD_VIDEO_DIR].forEach((dir) => {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, {
        recursive: true //cho phép tạo lồng các thư mục
      })
    }
  })
}

//tạo hàm handleUploadImage: hàm nhận vào req
// ép req phải đi qua tấm lưới lọc tên formidable
// từ đó lấy được các file trong req, chỉ chọn ra các file là image
// return file đó ra ngoài

export const handleUploadImage = async (req: Request) => {
  //tạo lưới lọc từ formidable
  const form = formidable({
    uploadDir: UPLOAD_IMAGE_TEMP_DIR,
    maxFiles: 4, //tối đa 4 hình thôi
    maxFileSize: 300 * 1024, //300kb
    maxTotalFileSize: 300 * 1024 * 4,
    keepExtensions: true, //giữ lại đuôi file
    filter: ({ name, originalFilename, mimetype }) => {
      //name: là field được gửi thông qua form <input name = 'fileNe'>
      //originalFilename: tên gốc của file
      //mineType: kiểu định dạng file 'video/mp4' 'video/mkv 'image/png' 'image/jpg'
      const valid = name === 'image' && Boolean(mimetype?.includes('image'))
      if (!valid) {
        form.emit('error' as any, new Error('File Type Invalid !!!') as any)
      }
      return valid //true
    }
  })
  //có lưới rồi thì ép req vào
  return new Promise<File[]>((resolve, reject) => {
    form.parse(req, (err, fields, files) => {
      if (err) return reject(err)
      if (!files.image) return reject(new Error('Image is empty'))
      return resolve(files.image)
    })
  })
}

export const handleUploadVideo = async (req: Request) => {
  //tạo lưới lọc từ formidable
  const form = formidable({
    uploadDir: UPLOAD_VIDEO_DIR,
    maxFiles: 1, //tối đa 4 hình thôi
    maxFileSize: 50 * 1024 * 1024, //50mb
    keepExtensions: true, //giữ lại đuôi file
    filter: ({ name, originalFilename, mimetype }) => {
      //name: là field được gửi thông qua form <input name = 'fileNe'>
      //originalFilename: tên gốc của file
      //mineType: kiểu định dạng file 'video/mp4' 'video/mkv 'image/png' 'image/jpg'
      const valid = name === 'video' && Boolean(mimetype?.includes('video'))
      if (!valid) {
        form.emit('error' as any, new Error('File Type Invalid !!!') as any)
      }
      return valid //true
    }
  })
  //có lưới rồi thì ép req vào
  return new Promise<File[]>((resolve, reject) => {
    form.parse(req, (err, fields, files) => {
      if (err) return reject(err)
      if (!files.video) return reject(new Error('Video is empty'))
      return resolve(files.video)
    })
  })
}
//viêt hàm nhận vào fullFileName và chỉ lấy tên và bỏ đuôi
// sang.anh1.png => sang-anh1
export const getNameFromFileName = (filename: string) => {
  const nameArr = filename.split('.')
  nameArr.pop() //xóa cái đuôi
  return nameArr.join('-')
}
