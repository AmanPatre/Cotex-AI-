import { auth } from "../config/firebase.js";
import prisma from "../src/lib/prisma.js";
import redis from "../../../Shared/redis/redis.js";

const login = async (req, res) => {
  try {
    const { token } = req.body;
    if (!token) {
      return res.status(400).json({ message: "Token is required" });
    }

    const decoded = await auth.verifyIdToken(token);

    //here I have to find a user with the user id decoded.uid
    let user = await prisma.user.findUnique({
      where: { firebaseUID: decoded.uid },
    });

    if (!user) {
      // if the user is not found create the user
      user = await prisma.user.create({
        data: {
          firebaseUID: decoded.uid,
          email: decoded.email,
          name: decoded.name ?? null,
          avatar: decoded.picture ?? "", // avatar is required in the schema
        },
      });
    }

    const sessionId = crypto.randomUUID();
    await redis.set(
      `sesssion-${sessionId}`,
      JSON.stringify({
        userId: user.firebaseUID,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        plan: user.plan,
        credits: user.credits,
        totalCredits: user.totalCredits,
        planExpiresAt: user.planExpiresAt,
      }),
      "EX",
      7 * 24 * 60 * 60,
    );

    const isProd =
      process.env.NODE_ENV === "production" || process.env.RENDER === "true";

    res.cookie("session", sessionId, {
      httpOnly: true,
      secure: isProd,
      sameSite: isProd ? "none" : "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json(user);
  } catch (error) {
    if (error.code?.startsWith("auth/")) {
      return res.status(401).json({ message: "Invalid or expired token" });
    }
    console.error("Login error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

const logout = async (req, res) => {
  try {
    //delete the cookie and the session inside the redis
    //redis

    const sessionId = req.cookies?.session;
    await redis.del(`sesssion-${sessionId}`);

    const isProd =
      process.env.NODE_ENV === "production" || process.env.RENDER === "true";

    res.clearCookie("session", {
      httpOnly: true,
      secure: isProd,
      sameSite: isProd ? "none" : "lax",
    });

    return res.status(200).json({ message: "Logout Successfully" });
  } catch (error) {
    return res.status(500).json({
      message: `Login error : ${error}`,
    });
  }
};

const updateUserPayment = async (req, res) => {
  try {
    const userId = req.headers["x-user-id"];
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const { credits, plan } = req.body;

    const existingUser = await prisma.user.findUnique({
      where: { firebaseUID: userId },
    });
    if (!existingUser) {
      return res.status(404).json({ message: "User not Found" });
    }

    const updatedUser = await prisma.user.update({
      where: {
        firebaseUID: userId,
      },
      data: {
        plan,
        credits: { increment: credits },
        totalCredits: { increment: credits },
        planExpiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
    });

    const sessionId = req.cookies?.session;
    if (sessionId) {
      await redis.set(
        `sesssion-${sessionId}`,
        JSON.stringify({
          userId: updatedUser.firebaseUID,
          name: updatedUser.name,
          email: updatedUser.email,
          avatar: updatedUser.avatar,
          plan: updatedUser.plan,
          credits: updatedUser.credits,
          totalCredits: updatedUser.totalCredits,
          planExpiresAt: updatedUser.planExpiresAt,
        }),
        "EX",
        7 * 24 * 60 * 60,
      );
    }

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error("updateUserPayment error:", error);
    return res.status(500).json({ message: "Update User Payment error" });
  }
};

export const deductCredits = async (req, res) => {
  try {
    const { agent } = req.body;
    const userId = req.headers["x-user-id"];
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const COST = {
      chat: 1,
      search: 5,
      coding: 10,
      pdf: 10,
      ppt: 10,
      imageGen: 10,
    };
    const requiredCredits = COST[agent] || 1;

    const user = await prisma.user.findUnique({
      where: {
        firebaseUID: userId,
      },
    });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.credits < requiredCredits) {
      return res.status(400).json({ message: "Not sufficient Credits" });
    }

    const updatedCreditUser = await prisma.user.update({
      data: {
        credits: { decrement: requiredCredits },
      },
      where: {
        firebaseUID: userId,
      },
    });

    const sessionId = req.cookies?.session;
    if (sessionId) {
      await redis.set(
        `sesssion-${sessionId}`,
        JSON.stringify({
          userId: updatedCreditUser.firebaseUID,
          name: updatedCreditUser.name,
          email: updatedCreditUser.email,
          avatar: updatedCreditUser.avatar,
          plan: updatedCreditUser.plan,
          credits: updatedCreditUser.credits,
          totalCredits: updatedCreditUser.totalCredits,
          planExpiresAt: updatedCreditUser.planExpiresAt,
        }),
        "EX",
        7 * 24 * 60 * 60,
      );
    }
    return res
      .status(200)
      .json({ credits: updatedCreditUser.credits, user: updatedCreditUser });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: " Could not Deduct Credits" });
  }
};

export { login, logout, updateUserPayment };
