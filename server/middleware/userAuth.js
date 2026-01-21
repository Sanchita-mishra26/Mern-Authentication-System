import jwt from "jsonwebtoken";

const userAuth = async (req, res, next) => {
    const {token} = req.cookies;

    if(!token){
        return res.json({ 
            sucess:false,
            message:"Unauthorized access, please login"

        });
    }
    try{
       const tokenDecode = jwt.verify(token, process.env.JWT_SECRET);
       if(tokenDecode.id){
        req.body.userId = tokenDecode.id;
        next();
       } else{
        return res.json({
            success:false,
            message:"Unauthorized access, please login"
        });
       }
    }catch(error){
        return res.json({
            success:false,
            message:"Unauthorized access, please login"
        });
    }
    
    
}

export default userAuth;