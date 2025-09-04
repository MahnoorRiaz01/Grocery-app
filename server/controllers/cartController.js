

// Update User CartData : /api/cart/updates

import User from "../models/user.js";

export const updateCart = async (req, res)=>{
    try {
        console.log('updates req.body', req.body);
        const {userId, cartItems } = req.body;
        
    await User.findByIdAndUpdate(userId, {cartItems})
        res.json({ success: true, message: "Cart Updated" }) 
    } catch (error) {
        console.log(error.message);
     res.json({ success: false, message: error.message}) 
    }
}