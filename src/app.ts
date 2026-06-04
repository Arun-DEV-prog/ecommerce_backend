import express, { type Application, type Request, type Response } from "express"
import cookieParser from 'cookie-parser'

import authRoutes from './api/routes/auth.route'
import orderRoutes from './api/routes/order.route'
import productRoutes from './api/routes/product.route'

const app:Application=express()

app.use(express.json({limit: '10mb'}))
app.use(cookieParser())

app.get('/api/health',(req:Request, res: Response)=>{
     res.status(200).json({status: 'ok server running'})
})

app.get('/',(req:Request, res: Response)=>{
     res.send("server is running ") 
})

app.use('/api/auth', authRoutes)
app.use('/api/orders', orderRoutes)

app.use('/api/product',productRoutes)

export default app;