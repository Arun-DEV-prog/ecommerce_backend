import { Router } from "express";
import { addProduct } from "../controllers/product.controller";



const router=Router();

router.post('/add-product',addProduct)

export default router;