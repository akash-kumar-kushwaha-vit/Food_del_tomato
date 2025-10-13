import orderModel from "../models/orderModel.js";
import userModel from "../models/userModel.js";
import Razorpay from "razorpay";
import crypto from "crypto";
import dotenv from "dotenv";
dotenv.config();


// ✅ Razorpay instance

  const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,   // fixed key name
  key_secret: process.env.RAZORPAY_SECRET
});


// ✅ Place Order & Create Razorpay Order
export const placeOrder = async (req, res) => {
  try {
    const { userId, items, amount, address } = req.body;

    // Save order in DB
    const newOrder = new orderModel({
      userId,
      items,
      amount,
      address,
      payment: false,
      status: "pending"
    });

    await newOrder.save();
    await userModel.findByIdAndUpdate(userId, { cartData: {} });

    // Create Razorpay order
    const razorpayOrder = await razorpay.orders.create({
      amount: amount * 100, // in paise
      currency: "INR",
      receipt: newOrder._id.toString()
    });

    res.json({
      success: true,
      order_id: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      key: process.env.RAZORPAY_KEY_ID,
      orderDbId: newOrder._id
    });

  } catch (error) {
    console.error("Place Order Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// ✅ Verify Razorpay Payment
export const verifyOrder = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderDbId } = req.body;

    const sign = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSign = crypto
      .createHmac("sha256", process.env.RAZORPAY_SECRET)
      .update(sign)
      .digest("hex");

    if (razorpay_signature === expectedSign) {
      await orderModel.findByIdAndUpdate(orderDbId, { payment: true, status: "paid" });
      res.json({ success: true, message: "Payment verified successfully" });
    } else {
      await orderModel.findByIdAndDelete(orderDbId);
      res.json({ success: false, message: "Payment verification failed, order deleted" });
    }

  } catch (error) {
    console.error("Verify Order Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// ✅ Get User Orders
export const userOrders = async (req, res) => {
  try {
    const orders = await orderModel.find({ userId: req.body.userId });
    res.json({ success: true, data: orders });
  } catch (error) {
    console.error("User Orders Error:", error);
    res.json({ success: false, message: "Error fetching orders" });
  }
};

// ✅ Admin: List All Orders
export const listOrders = async (req, res) => {
  try {
    const orders = await orderModel.find({});
    res.json({ success: true, data: orders });
  } catch (error) {
    console.error("List Orders Error:", error);
    res.json({ success: false, message: "Error listing orders" });
  }
};

// ✅ Admin: Update Order Status
export const updateStatus = async (req, res) => {
  try {
    await orderModel.findByIdAndUpdate(req.body.orderId, { status: req.body.status });
    res.json({ success: true, message: "Status updated" });
  } catch (error) {
    console.error("Update Status Error:", error);
    res.json({ success: false, message: "Error updating status" });
  }
};

