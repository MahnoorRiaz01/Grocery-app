// import jwt from 'jsonwebtoken';
// import User from '../models/user.js';

// const authUser = async (req, res, next)=>{
//     const {token} = req.cookies;

//     if (!token) {
//        return res.json({success: false, message: 'Not Authorized'}) 
//     }
//     try {
//         const tokenDecode = jwt.verify(token, process.env.JWT_SECRET)
//         if (tokenDecode.id) {
//           req.body.userId = tokenDecode.id;  
//         }else{
//        return res.json({success: false, message: 'Not Authorized'})     
//         }
//         next();
//     } catch (error) {
//        return res.json({success: false, message: error.message}) 
//     }
// }

// export default authUser;

import jwt from "jsonwebtoken";
import User from "../models/user.js"; // make sure you have a User model

const authUser = async (req, res, next) => {
  try {
    // Get token from cookies or Authorization header
    const token = req.cookies?.token || req.headers.authorization?.split(" ")[1];

    if (!token) {
      return res.status(401).json({ success: false, message: "Not authenticated" });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Find user in DB
    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
      return res.status(401).json({ success: false, message: "User not found" });
    }

    // Attach user to request
    req.user = user;

    next();
  } catch (error) {
    console.error("Auth Error:", error.message);
    return res.status(401).json({ success: false, message: "Invalid token" });
  }
};

export default authUser;
