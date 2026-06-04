import app from "./app"
import { connectDB } from "./config/db"


const main=async()=>{
    connectDB();
     app.listen(5000,()=>{
         console.log(`servering running on port ${5000}`)
     })
}

main();