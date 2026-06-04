import { pool } from "../../config/db";

class ProductService{

    async  add_Product(name: string, description: string, price: number, stock: number){
            const result = await pool.query(
                    "INSERT INTO products (name, description, price,stock) VALUES ($1, $2, $3, $4) RETURNING id, name, description, price,stock, created_at, updated_at",
                    [name, description, price,stock]
                  );


           if(!result || result.rowCount===0){
             return null;
           }

           const product=result.rows[0];

            if(!product.price ||  product.price<0){
                 return null;
            }


           return result.rows[0];

    }
}


export default new ProductService();