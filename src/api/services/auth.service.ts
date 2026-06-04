import { pool } from "../../config/db";
import type { CustomerWithoutPassword } from "../../types";
import bcrypt from "bcrypt"
class AuthService{
    
    private async hashPassword(password:string){
          const hash=await bcrypt.hash(password,10)
          return hash;
    }
 private async comparePassword(password: string, hash: string): Promise<boolean> {
       return await bcrypt.compare(password, hash);
  }

     async createUser(user: {name: string; email: string; password: string; phone: string; address: string}){
         const{name, email, password, phone, address} = user;
         const hash = await this.hashPassword(password);

         const result = await pool.query(
           "INSERT INTO customers (name, email, password, phone, address) VALUES ($1, $2, $3, $4, $5) RETURNING id, name, email, phone, address, created_at, updated_at",
           [name, email, hash, phone, address]
         );

         return result.rows[0];
     }

  async loginCustomer(email: string, password: string){
     const result = await pool.query(
        "SELECT id, name, email, password, phone, address, created_at, updated_at FROM customers WHERE email = $1",
        [email]
     );

     if(!result || result.rows.length === 0){
        return null;
     }
     
     const user = result.rows[0] as any;
     if(!user || !user.password){
         return null;
     }

     const isPasswordValid = await this.comparePassword(password, user.password);

     if(!isPasswordValid){
       return null;
     }

     const {password: _, ...userWithoutPassword} = user;
     return userWithoutPassword;
  }


}


export default new AuthService();