import argv from 'minimist'

const options = argv(process.argv.slice(2)) //lấy những gì đc truyền lên khi chạy lệnh npm run
export const isProduction = Boolean(options.production)
