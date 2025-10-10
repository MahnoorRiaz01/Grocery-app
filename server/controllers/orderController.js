// import Product from '../models/Product.js';
// import Order from '../models/Order.js'
// import Stripe from 'stripe'
// import User from '../models/user.js';

// // Place Order COD : /api/order/cod
// export const PlaceOrderCOD = async (req, res)=>{
//     try {
//         const { userId, items, address } = req.body;
//         if (!address || items.length === 0) {
//            res.json({ success: false, message: "Invalid data" })   
//         }
//         // calculate Amount using item
//         let amount = await items.reduce( async (acc, item)=>{
//             const product = await Product.findById(item.product);
//             return ( await acc) + product.offerPrice * item.quantity;
//         }, 0)

//         // Add Tax Charge (2%)
//         amount += Math.floor(amount * 0.02);

//         await Order.create({
//             userId,
//             items,
//             amount,
//             address,
//             paymentType: "COD",
//         });
//         return res.json({success: true, message: "Order Placed Successfully"})
//     } catch (error) {
//          return res.json({success: false, message: message.error})
//     }
// }

// // Place Order Stripe : /api/order/stripe
// export const PlaceOrderStripe = async (req, res)=>{
//     try {
//         const { userId, items, address } = req.body;

//         const {origin} = req.headers;

//         if (!address || items.length === 0) {
//            res.json({ success: false, message: "Invalid data" })   
//         }

//         let productData = [];
//         // calculate Amount using item
//         let amount = await items.reduce( async (acc, item)=>{
//             const product = await Product.findById(item.product);
//             productData.push({
//                 name: product.name,
//                 price: product.offerPrice,
//                 quantity: item.quantity,
//             });
//             return ( await acc) + product.offerPrice * item.quantity;
//         }, 0)

//         // Add Tax Charge (2%)
//         amount += Math.floor(amount * 0.02);

//        const order = await Order.create({
//             userId,
//             items,
//             amount,
//             address,
//             paymentType: "online",
//         });

// // Stripe Gateway Initialize
// const stripeInstance = new Stripe(process.env.STRIPE_SECRET_KEY);

// // create line items for stripe

// const line_items = productData.map((item)=>{
//     return {
//         price_data: {
//             currency: "usd",
//             product_data: {
//                 name: item.name,
//             },
//             unit_amount: Math.floor(item.price + item.price * 0.02) * 100
//         },
//         quantity: item.quantity,
//     }
// })

// // create session
//  const session = await stripeInstance.checkout.sessions.create({
//     line_items,
//     mode: "payment",
//     success_url: `${origin}/loader?next=my-orders`,
//     cancel_url: `${origin}/cart`,
//     metadata: {
//         orderId: order._id.toString(),
//         userId,
//     }
//  })

//         return res.json({success: true, url: session.url });
//     } catch (error) {
//          return res.json({success: false, message: message.error})
//     }
// }

// // Stripe webhooks to Verify Payment Action : /stripe
// export const stripeWebhooks = async (request, response)=>{
// // Stripe Gateway Initialize
// const stripeInstance = new Stripe(process.env.STRIPE_SECRET_KEY);

// const sig = request.headers['stripe-signature'];
// let event;
// try {
//     event = stripeInstance.webhooks.constructEvent(
//         request.body,
//         sig,
//         process.env.STRIPE_WEBHOOK_SECRET
//     );
// } catch (error) {
//     response.status(400).send(`Webhook Error: ${error.message}`)
// }

// // Handle the event
// switch (event.type) {
//     case "payment_intent.succeeded":{
//         const paymentIntent = event.data.object;
//         const paymentIntentId = paymentIntent.id;
        
//         // Getting Session Metadata
//         const session = await stripeInstance.checkout.sessions.list({
//             payment_intent: paymentIntentId,
//         });

//         const { orderId, userId} = session.data[0].metadata;
//         // Mark Payment as Paid
//         await Order.findByIdAndUpdate(orderId, {isPaid: true})
//         // Clear user cart
//     await User.findByIdAndUpdate(userId, {cartItems: {}});
//      break; 
// }
//     case "payment_intent.succeeded":{
//          const paymentIntent = event.data.object;
//         const paymentIntentId = paymentIntent.id;
        
//         // Getting Session Metadata
//         const session = await stripeInstance.checkout.sessions.list({
//             payment_intent: paymentIntentId,
//         });

//         const { orderId} = session.data[0].metadata;
//         await Order.findByIdAndDelete(orderId);
//         break;
//     }

//     default:
//         console.log(`Unhandled event type ${event.type}`);
        
//         break;
// }
//   response.json({received: true})
// }
// // Get Orders by user id : /api/order/user 
// export const getUserOrders = async (req, res)=>{
// try {
//     const userId = req.user._id;
//     const orders = await Order.find({
//         userId,
//         $or: [{paymentType: "COD"}, {isPaid: true}]
//     }).populate("items.product address").sort({createdAt: -1});
//     res.json({ success: true, orders});
// } catch (error) {
//     return res.json({success: false, message: error.message})
// }
// }

// // Get All Orders ( for seller / admin): /api/order/user 
// export const getAllOrders = async (req, res)=>{
// try {
//     const orders = await Order.find({
//         $or: [{paymentType: "COD"}, {isPaid: true}]
//     }).populate("items.product address").sort({createdAt: -1});
//     res.json({ success: true, orders});
// } catch (error) {
//     return res.json({success: false, message: message.error})
// }
// }



import Product from '../models/Product.js';
import Order from '../models/Order.js';
import Stripe from 'stripe';
import User from '../models/user.js';

// =============================
// Place Order COD : /api/orders/cod
// =============================
export const PlaceOrderCOD = async (req, res) => {
  try {
    const { userId, items, address } = req.body;
    if (!address || items.length === 0) {
      return res.json({ success: false, message: "Invalid data" });
    }

    let amount = 0;
    for (const item of items) {
      const product = await Product.findById(item.product);
      amount += product.offerPrice * item.quantity;
    }

    amount += Math.floor(amount * 0.02); // 2% tax

    await Order.create({
      userId,
      items,
      amount,
      address,
      paymentType: "COD",
    });

    return res.json({ success: true, message: "Order Placed Successfully" });
  } catch (error) {
    return res.json({ success: false, message: error.message });
  }
};

// =============================
// Place Order Stripe : /api/orders/stripe
// =============================
export const PlaceOrderStripe = async (req, res) => {
  try {
    const { userId, items, address } = req.body;
    const origin = req.headers.origin;

    if (!address || items.length === 0) {
      return res.json({ success: false, message: "Invalid data" });
    }

    let productData = [];
    let amount = 0;

    for (const item of items) {
      const product = await Product.findById(item.product);
      productData.push({
        name: product.name,
        price: product.offerPrice,
        quantity: item.quantity,
      });
      amount += product.offerPrice * item.quantity;
    }

    amount += Math.floor(amount * 0.02);

    const order = await Order.create({
      userId,
      items,
      amount,
      address,
      paymentType: "online",
    });

    const stripeInstance = new Stripe(process.env.STRIPE_SECRET_KEY);

    const line_items = productData.map((item) => ({
      price_data: {
        currency: "usd",
        product_data: { name: item.name },
        unit_amount: Math.floor((item.price + item.price * 0.02) * 100),
      },
      quantity: item.quantity,
    }));

    const session = await stripeInstance.checkout.sessions.create({
      line_items,
      mode: "payment",
      success_url: `${origin}/loader?next=my-orders`,
      cancel_url: `${origin}/cart`,
      metadata: {
        orderId: order._id.toString(),
        userId: userId.toString(),
      },
    });

    return res.json({ success: true, url: session.url });
  } catch (error) {
    return res.json({ success: false, message: error.message });
  }
};

// =============================
// Stripe Webhooks : /stripe
// =============================
export const stripeWebhooks = async (req, res) => {
  const stripeInstance = new Stripe(process.env.STRIPE_SECRET_KEY);
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripeInstance.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (error) {
    return res.status(400).send(`Webhook Error: ${error.message}`);
  }

  switch (event.type) {
    // ✅ When payment succeeds
    case "payment_intent.succeeded": {
      const paymentIntent = event.data.object;

      // Find checkout session by paymentIntent
      const sessions = await stripeInstance.checkout.sessions.list({
        payment_intent: paymentIntent.id,
        limit: 1,
      });

      if (sessions.data.length > 0) {
        const { orderId, userId } = sessions.data[0].metadata;
               console.log("Order marked as paid:", orderId);

        await Order.findByIdAndUpdate(orderId, {
          isPaid: true,
          paidAt: new Date(),
        });

        await User.findByIdAndUpdate(userId, { cartItems: {} }); // clear cart
      }
      break;
    }

    // ❌ When payment fails
    case "payment_intent.payment_failed": {
      const paymentIntent = event.data.object;

      const sessions = await stripeInstance.checkout.sessions.list({
        payment_intent: paymentIntent.id,
        limit: 1,
      });

      if (sessions.data.length > 0) {
        const { orderId } = sessions.data[0].metadata;
        await Order.findByIdAndDelete(orderId);
      }
      break;
    }

    default:
      console.log(`Unhandled event type ${event.type}`);
  }

  res.json({ received: true });
};

// =============================
// Get Orders by User : /api/orders/user
// =============================
export const getUserOrders = async (req, res) => {
  try {
    const userId = req.user._id;
    const orders = await Order.find({
      userId,
      $or: [{ paymentType: "COD" }, { isPaid: true }],
    })
      .populate("items.product address")
      .sort({ createdAt: -1 });

    res.json({ success: true, orders });
  } catch (error) {
    return res.json({ success: false, message: error.message });
  }
};

// =============================
// Get All Orders (Admin) : /api/orders/all
// =============================
export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      $or: [{ paymentType: "COD" }, { isPaid: true }],
    })
      .populate("items.product address")
      .sort({ createdAt: -1 });

    res.json({ success: true, orders });
  } catch (error) {
    return res.json({ success: false, message: error.message });
  }
};