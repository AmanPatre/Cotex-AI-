import { PLANS } from "../config/plan.js";
import razorpay from "../config/razorpay.js";
import prisma from "../src/lib/prisma.js";
import dotenv from "dotenv";
import crypto from "crypto";
import axios from "axios";

dotenv.config();

export const createOrder = async (req, res) => {
  try {
    const { plan } = req.body;
    const userId = req.headers["x-user-id"];
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    const selectedPlan = PLANS[plan];

    if (!selectedPlan) {
      return res.status(404).json({ message: "Plan not found" });
    }

    const order = await razorpay.orders.create({
      amount: selectedPlan.amount * 100,
      currency: "INR",
      receipt: `receipt-${Date.now()}`,
    });

    await prisma.payment.create({
      data: {
        userId,
        orderId: order.id,
        amount: selectedPlan.amount,
        credits: selectedPlan.credits,
        plan: selectedPlan.id,
        currency: order.currency,
        status: "created",
      },
    });

    return res.status(200).json({ order, plan: selectedPlan });
  } catch (error) {
    return res.status(500).json({ message: `Error: ${error}` });
  }
};

// payment verification webhook
export const verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      req.body;
    const generatedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (generatedSignature !== razorpay_signature) {
      return res.status(400).json({ message: "Payment Verification Failed" });
    }

    const payment = await prisma.payment.findUnique({
      where: {
        orderId: razorpay_order_id,
      },
    });

    if (!payment) {
      return res.status(404).json({ message: "Payment not Found" });
    }

    if (payment.status === "paid") {
      return res.status(200).json({ message: "Payment already verified" });
    }

    await prisma.payment.update({
      data: {
        status: "paid",
        paymentId: razorpay_payment_id,
      },
      where: {
        orderId: razorpay_order_id,
      },
    });

    const headers = { "x-user-id": payment.userId };
    if (req.headers.cookie) {
      headers.cookie = req.headers.cookie;
    }

    await axios.post(
      `${process.env.AUTH_SERVICE}/update-plan`,
      {
        plan: payment.plan,
        credits: payment.credits,
      },
      { headers },
    );

    return res.status(200).json({ message: "Payment verified" });
  } catch (error) {
    return res.status(500).json({ message: `Error: ${error}` });
  }
};
