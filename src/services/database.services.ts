import { Collection, Db, MongoClient } from 'mongodb'
import dotenv from 'dotenv'
import User from '~/models/schemas/User.schema'
import RefreshToken from '~/models/schemas/RefreshToken.schema'
import Brand from '~/models/schemas/Brand.schema'
import Category from '~/models/schemas/Category.chema'
import Product from '~/models/schemas/Product.shema'
dotenv.config() //kết nối với file .env
const uri = `mongodb+srv://${process.env.DB_USERNAME}:${process.env.DB_PASSWORD}@shoppingcardprojectk19f.9qqx4.mongodb.net/?retryWrites=true&w=majority&appName=shoppingCardProjectK19F3Cluster`
// Create a MongoClient with a MongoClientOptions object to set the Stable API version

class DatabaseServices {
  private client: MongoClient //định nghĩa trc
  private db: Db
  constructor() {
    this.client = new MongoClient(uri)
    this.db = this.client.db(process.env.DB_NAME)
  }

  async connect() {
    try {
      await this.db.command({ ping: 1 })
      console.log('Pinged your deployment. You successfully connected to MongoDB!')
    } catch (error) {
      console.log(error)
      throw error
    }
  }
  //accessor property
  get users(): Collection<User> {
    //chơi vs database thì phải kỉ, nếu k có collection<User> thì nó sẽ k sổ code về sau này, phải định nghĩa cho kỉ
    return this.db.collection(process.env.DB_USERS_COLLECTION as string) //nó mã hóa kĩ quá nên db k bt có tồn tại hay k nên mình an ủi ó 'as string', nó là string á sv ơi
    //k đc viết kiểu `${}` vì nó sẽ sinh ra con bug siêu béo!!, nếu lở nó undefined thì trong database sẽ suất hiện nguyên cái table undefined
  }

  get refresh_tokens(): Collection<RefreshToken> {
    return this.db.collection(process.env.DB_REFRESH_TOKENS_COLLECTION as string)
  }

  get brands(): Collection<Brand> {
    return this.db.collection(process.env.DB_BRANDS_COLLECTION as string)
  }

  get categorys(): Collection<Category> {
    return this.db.collection(process.env.DB_CATEGORY_COLLECTION as string)
  }

  get products(): Collection<Product> {
    return this.db.collection(process.env.DB_PRODUCTS_COLLECTION as string)
  }

  //tạo index
  async indexUsers() {
    const exists = await this.users.indexExists(['_id_', 'username_1', 'email_1', 'email_1_password_1'])
    if (!exists) {
      await this.users.createIndex({ ussername: 1 }, { unique: true })
      await this.users.createIndex({ email: 1 }, { unique: true })
      await this.users.createIndex({ email: 1, password: 1 })
    }
  }
  async indexRefreshTokens() {
    const exists = await this.refresh_tokens.indexExists(['_id_', 'token_1', 'exp_1'])
    if (!exists) {
      await this.refresh_tokens.createIndex({ token: 1 }, { unique: true })
      //TTL index
      await this.refresh_tokens.createIndex({ exp: 1 }, { expireAfterSeconds: 0 })
    }
  }
}
//tạo bản thể instance
const databaseServices = new DatabaseServices()
export default databaseServices
