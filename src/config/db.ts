

import dotenv from 'dotenv';
import { Pool } from 'pg';
import { createSchema } from '../db/schema';

dotenv.config();

export const pool= new Pool({
     host:process.env.DB_HOST,
      port: Number(process.env.DB_PORT),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
})

 export const connectDB=async()=>{
    try{
    const client = await pool.connect();
    createSchema();

    console.log("PostgreSQL Connected Successfully");

    client.release();
  } catch (error) {
    console.error("Database Connection Failed:", error);
    process.exit(1);
  }
}