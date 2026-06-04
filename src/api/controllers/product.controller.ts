import type { Request, Response } from "express";
import { sendResponse } from "../../utlis/sendResponse";
import productService from "../services/product.service";
import type { CreateProductDTO } from '../../types/index';


export const addProduct=async(req: Request, res: Response)=>{
       
    const {name,description,price, stock}=req.body;
         

      if(!price || price<0){
         return sendResponse(res,{message: "Invalid price", error: true}, 400)
      }



      const product: CreateProductDTO=await productService.add_Product(name, description, price, stock)




      sendResponse(res,{message:"product successfully added", error: false, data:product},200)
     

}