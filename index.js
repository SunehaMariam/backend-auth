const express = require("express")
const app = express()
const cors = require("cors")
const PORT = process.env.PORT || 4000;
app.use(express.json());
app.use(cors({
    origin:"https://frontend-auth-tau.vercel.app/"
}))
const auth = require("./routes/auth")
app.use("/auth",auth)
app.listen(PORT,()=>{
    console.log(`Server running on port ${PORT}`);
    
})