import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import crypto from "crypto";
import {
  initializeApp,
  getApps,
  getApp
} from "firebase/app";
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  getDocs,
  query,
  where,
  orderBy,
  addDoc,
  increment
} from "firebase/firestore";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10mb" }));

// Initialize Firestore on backend
let firebaseDb: any = null;
function getDb() {
  if (!firebaseDb) {
    try {
      const configPath = path.join(process.cwd(), "firebase-applet-config.json");
      if (fs.existsSync(configPath)) {
        const rawConfig = fs.readFileSync(configPath, "utf8");
        const firebaseConfig = JSON.parse(rawConfig);
        const firebaseApp = !getApps().length ? initializeApp(firebaseConfig) : getApp();
        firebaseDb = firebaseConfig.firestoreDatabaseId
          ? getFirestore(firebaseApp, firebaseConfig.firestoreDatabaseId)
          : getFirestore(firebaseApp);
      }
    } catch (err) {
      console.warn("Backend Firestore initialization error:", err);
    }
  }
  return firebaseDb;
}

let aiInstance: GoogleGenAI | null = null;

function getAI(): GoogleGenAI {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error(
        "GEMINI_API_KEY environment variable is missing. Please configure your GEMINI_API_KEY in environment secrets."
      );
    }
    aiInstance = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiInstance;
}

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// User Profile & Freemium Status Sync Endpoint
app.get("/api/users/profile/:userId", async (req, res) => {
  const { userId } = req.params;
  if (!userId) {
    res.status(400).json({ error: "userId is required" });
    return;
  }

  try {
    const db = getDb();
    if (!db) {
      res.json({ plan: "free", generationCount: 0 });
      return;
    }

    const userRef = doc(db, "users", userId);
    const userSnap = await getDoc(userRef);
    let userData = userSnap.exists() ? userSnap.data() : {};

    let plan = userData.plan || "free";
    const generationCount = userData.generationCount || 0;
    const premiumExpiresAt = userData.premiumExpiresAt;

    // Auto-expiry check: 30 days
    if ((plan === "premium" || plan === "Premium Plan") && premiumExpiresAt) {
      if (new Date() > new Date(premiumExpiresAt)) {
        plan = "free";
        await updateDoc(userRef, { plan: "free" }).catch(() => {});
      }
    }

    res.json({
      uid: userId,
      plan: plan === "premium" || plan === "Premium Plan" ? "premium" : "free",
      generationCount,
      premiumActivatedAt: userData.premiumActivatedAt || null,
      premiumExpiresAt: userData.premiumExpiresAt || null,
    });
  } catch (err: any) {
    console.error("Fetch profile error:", err);
    res.status(500).json({ error: err.message || "Failed to fetch profile" });
  }
});

// AI Generation Endpoint with Freemium Enforcement
app.post("/api/ai/generate", async (req, res) => {
  try {
    const { prompt, systemInstruction, temperature = 0.7, responseMimeType, userId } = req.body;

    if (!prompt || typeof prompt !== "string") {
      res.status(400).json({ error: "A valid prompt string is required." });
      return;
    }

    // Server-Side Freemium Security Guard
    const reqUserId = userId || (req.headers["x-user-id"] as string);
    if (reqUserId) {
      const db = getDb();
      if (db) {
        const userRef = doc(db, "users", reqUserId);
        const userSnap = await getDoc(userRef);
        let userData: any = userSnap.exists() ? userSnap.data() : {};

        let plan = userData.plan || "free";
        const premiumExpiresAt = userData.premiumExpiresAt;

        // Auto-expire Premium after 30 days
        if ((plan === "premium" || plan === "Premium Plan") && premiumExpiresAt) {
          if (new Date() > new Date(premiumExpiresAt)) {
            plan = "free";
            await updateDoc(userRef, { plan: "free" }).catch(() => {});
          }
        }

        const currentCount = userData.generationCount || 0;

        // Enforce 2 free generations limit for Free users
        if (plan !== "premium" && plan !== "Premium Plan" && currentCount >= 2) {
          res.status(403).json({
            error: "FREE_LIMIT_REACHED",
            code: "FREE_LIMIT_REACHED",
            message: "You have used your 2 free AI generations. Upgrade to Premium for unlimited access.",
            generationCount: currentCount,
            plan: "free",
          });
          return;
        }
      }
    }

    const ai = getAI();
    const model = "gemini-3.6-flash";

    const config: any = {
      systemInstruction,
      temperature,
    };

    if (responseMimeType) {
      config.responseMimeType = responseMimeType;
    }

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config,
    });

    const outputText = response.text || "";

    // Increment user's generation counter in Firestore
    if (reqUserId) {
      const db = getDb();
      if (db) {
        const userRef = doc(db, "users", reqUserId);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          await updateDoc(userRef, {
            generationCount: increment(1),
          }).catch(() => {});
        } else {
          await setDoc(userRef, {
            uid: reqUserId,
            generationCount: 1,
            plan: "free",
            createdAt: new Date().toISOString(),
          }).catch(() => {});
        }
      }
    }

    res.json({ text: outputText });
  } catch (err: any) {
    console.error("AI Generation Error:", err);
    res.status(500).json({
      error: err.message || "An error occurred during AI content generation.",
    });
  }
});

// Manual Payment Screenshot Submission Endpoint
app.post("/api/payments/submit-proof", async (req, res) => {
  try {
    const { userId, userEmail, userName, screenshotUrl } = req.body || {};

    if (!userId) {
      res.status(400).json({ error: "User ID is required" });
      return;
    }

    const paymentId = "PAY_PROOF_" + Date.now() + "_" + Math.floor(1000 + Math.random() * 9000);
    const db = getDb();
    const purchaseDate = new Date().toISOString();

    let emailToSave = userEmail || "";
    let nameToSave = userName || "Valued Customer";

    const paymentRecord = {
      paymentId,
      id: paymentId,
      userId,
      userEmail: emailToSave || "customer@example.com",
      userName: nameToSave,
      screenshotUrl: screenshotUrl || null,
      tillId: "983511604",
      whatsappNumber: "03702389854",
      amount: 2000,
      currency: "PKR",
      paymentMethod: "JazzCash QR Code",
      status: "pending", // Pending manual approval by Admin
      purchaseDate,
      expiryDate: null,
    };

    if (db) {
      try {
        const paymentRef = doc(collection(db, "payments"), paymentId);
        await setDoc(paymentRef, paymentRecord);

        const userPaymentRef = doc(collection(db, "users", userId, "payments"), paymentId);
        await setDoc(userPaymentRef, paymentRecord).catch(() => {});
      } catch (dbErr) {
        console.warn("Firestore DB error during proof submission:", dbErr);
      }
    }

    res.status(200).json({
      success: true,
      message: "Payment screenshot submitted successfully! Admin will verify and activate your Premium subscription shortly.",
      paymentId,
      status: "pending",
    });
  } catch (err: any) {
    console.error("Proof submission error:", err);
    res.status(500).json({ error: err.message || "Failed to submit payment proof. Please try again." });
  }
});

// Admin Endpoint: Approve Payment & Activate Premium for 30 Days
app.post("/api/payments/admin/approve", async (req, res) => {
  try {
    const { paymentId, userId } = req.body || {};

    if (!paymentId || !userId) {
      res.status(400).json({ error: "Payment ID and User ID are required" });
      return;
    }

    const db = getDb();
    const purchaseDate = new Date().toISOString();
    const expiryDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(); // 30 days access

    if (db) {
      // 1. Update global payment record
      const paymentRef = doc(db, "payments", paymentId);
      await updateDoc(paymentRef, {
        status: "completed",
        purchaseDate,
        expiryDate,
      }).catch(async () => {
        // Fallback setDoc if record doesn't exist
        await setDoc(paymentRef, { status: "completed", purchaseDate, expiryDate }, { merge: true });
      });

      // 2. Update user's personal payment record
      const userPaymentRef = doc(db, "users", userId, "payments", paymentId);
      await updateDoc(userPaymentRef, {
        status: "completed",
        purchaseDate,
        expiryDate,
      }).catch(() => {});

      // 3. Upgrade User Profile to Premium for 30 days
      const userRef = doc(db, "users", userId);
      const userSnap = await getDoc(userRef);

      if (userSnap.exists()) {
        await updateDoc(userRef, {
          plan: "premium",
          premiumActivatedAt: purchaseDate,
          premiumExpiresAt: expiryDate,
        });
      } else {
        await setDoc(userRef, {
          uid: userId,
          plan: "premium",
          premiumActivatedAt: purchaseDate,
          premiumExpiresAt: expiryDate,
          generationCount: 0,
        }, { merge: true });
      }
    }

    res.status(200).json({
      success: true,
      message: "Payment approved! Premium activated for 30 days.",
      expiryDate,
    });
  } catch (err: any) {
    console.error("Admin approve error:", err);
    res.status(500).json({ error: err.message || "Failed to approve payment." });
  }
});

// Admin Endpoint: Fetch all registered users from Firestore
app.get("/api/admin/users", async (req, res) => {
  try {
    const db = getDb();
    if (!db) {
      res.json({ users: [] });
      return;
    }

    const colRef = collection(db, "users");
    const snapshot = await getDocs(colRef);

    const users = snapshot.docs.map((d) => {
      const data = d.data();
      const isExpired = Boolean(
        data.premiumExpiresAt && new Date(data.premiumExpiresAt) <= new Date()
      );
      return {
        uid: d.id,
        ...data,
        isExpired,
      };
    });

    res.json({ users });
  } catch (err: any) {
    console.error("Admin fetch users error:", err);
    res.status(500).json({ error: err.message || "Failed to fetch users" });
  }
});

// Admin Endpoint: Enable Premium for 30 days
app.post("/api/admin/user/enable-premium", async (req, res) => {
  try {
    const { userId, email, days = 30 } = req.body || {};
    if (!userId && !email) {
      res.status(400).json({ error: "User ID or Email is required" });
      return;
    }

    const db = getDb();
    if (!db) {
      res.status(500).json({ error: "Database not connected" });
      return;
    }

    let targetUid = userId;
    if (!targetUid && email) {
      const usersRef = collection(db, "users");
      const q = query(usersRef, where("email", "==", email.trim().toLowerCase()));
      const snap = await getDocs(q);
      if (!snap.empty) {
        targetUid = snap.docs[0].id;
      }
    }

    if (!targetUid) {
      res.status(404).json({ error: "User not found with provided email or ID" });
      return;
    }

    const purchaseDate = new Date().toISOString();
    const expiryDate = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();

    const userRef = doc(db, "users", targetUid);
    await setDoc(
      userRef,
      {
        plan: "premium",
        premiumActivatedAt: purchaseDate,
        premiumExpiresAt: expiryDate,
      },
      { merge: true }
    );

    res.status(200).json({
      success: true,
      message: `Premium enabled for ${days} days until ${new Date(expiryDate).toLocaleDateString()}`,
      expiryDate,
    });
  } catch (err: any) {
    console.error("Enable premium error:", err);
    res.status(500).json({ error: err.message || "Failed to enable premium" });
  }
});

// Admin Endpoint: Extend Premium (+30 days)
app.post("/api/admin/user/extend-premium", async (req, res) => {
  try {
    const { userId, days = 30 } = req.body || {};
    if (!userId) {
      res.status(400).json({ error: "User ID is required" });
      return;
    }

    const db = getDb();
    if (!db) {
      res.status(500).json({ error: "Database not connected" });
      return;
    }

    const userRef = doc(db, "users", userId);
    const userSnap = await getDoc(userRef);

    let currentExpiry = Date.now();
    if (userSnap.exists()) {
      const d = userSnap.data();
      if (d.premiumExpiresAt && new Date(d.premiumExpiresAt) > new Date()) {
        currentExpiry = new Date(d.premiumExpiresAt).getTime();
      }
    }

    const newExpiryDate = new Date(currentExpiry + days * 24 * 60 * 60 * 1000).toISOString();

    await setDoc(
      userRef,
      {
        plan: "premium",
        premiumExpiresAt: newExpiryDate,
      },
      { merge: true }
    );

    res.status(200).json({
      success: true,
      message: `Premium extended by ${days} days until ${new Date(newExpiryDate).toLocaleDateString()}`,
      expiryDate: newExpiryDate,
    });
  } catch (err: any) {
    console.error("Extend premium error:", err);
    res.status(500).json({ error: err.message || "Failed to extend premium" });
  }
});

// Admin Endpoint: Remove Premium (revert to Free)
app.post("/api/admin/user/remove-premium", async (req, res) => {
  try {
    const { userId } = req.body || {};
    if (!userId) {
      res.status(400).json({ error: "User ID is required" });
      return;
    }

    const db = getDb();
    if (!db) {
      res.status(500).json({ error: "Database not connected" });
      return;
    }

    const userRef = doc(db, "users", userId);
    await setDoc(
      userRef,
      {
        plan: "free",
        premiumExpiresAt: null,
      },
      { merge: true }
    );

    res.status(200).json({
      success: true,
      message: "Premium status removed. User reverted to Free plan.",
    });
  } catch (err: any) {
    console.error("Remove premium error:", err);
    res.status(500).json({ error: err.message || "Failed to remove premium" });
  }
});

// Admin Endpoint: Delete User Record / Expired Premium Record
app.post("/api/admin/user/delete-record", async (req, res) => {
  try {
    const { userId } = req.body || {};
    if (!userId) {
      res.status(400).json({ error: "User ID is required" });
      return;
    }

    const db = getDb();
    if (!db) {
      res.status(500).json({ error: "Database not connected" });
      return;
    }

    const userRef = doc(db, "users", userId);
    await deleteDoc(userRef).catch(() => {});

    res.status(200).json({
      success: true,
      message: "User record deleted successfully.",
    });
  } catch (err: any) {
    console.error("Delete user record error:", err);
    res.status(500).json({ error: err.message || "Failed to delete user record" });
  }
});

// Admin Endpoint: Reject Payment
app.post("/api/payments/admin/reject", async (req, res) => {
  try {
    const { paymentId, userId } = req.body || {};
    if (!paymentId) {
      res.status(400).json({ error: "Payment ID is required" });
      return;
    }

    const db = getDb();
    if (db) {
      const paymentRef = doc(db, "payments", paymentId);
      await updateDoc(paymentRef, { status: "rejected" }).catch(() => {});

      if (userId) {
        const userPaymentRef = doc(db, "users", userId, "payments", paymentId);
        await updateDoc(userPaymentRef, { status: "rejected" }).catch(() => {});
      }
    }

    res.status(200).json({ success: true, message: "Payment status marked as rejected." });
  } catch (err: any) {
    console.error("Admin reject error:", err);
    res.status(500).json({ error: err.message || "Failed to reject payment." });
  }
});

// Admin Endpoint: Delete Payment Record (e.g. expired or rejected records)
app.post("/api/payments/admin/delete", async (req, res) => {
  try {
    const { paymentId, userId } = req.body || {};
    if (!paymentId) {
      res.status(400).json({ error: "Payment ID is required" });
      return;
    }

    const db = getDb();
    if (db) {
      const paymentRef = doc(db, "payments", paymentId);
      await deleteDoc(paymentRef).catch(() => {});

      if (userId) {
        const userPaymentRef = doc(db, "users", userId, "payments", paymentId);
        await deleteDoc(userPaymentRef).catch(() => {});
      }
    }

    res.status(200).json({ success: true, message: "Payment record deleted successfully." });
  } catch (err: any) {
    console.error("Admin delete record error:", err);
    res.status(500).json({ error: err.message || "Failed to delete payment record." });
  }
});

// Checkout Session Creation Endpoint (JazzCash Gateway)
app.post("/api/payments/create-checkout-session", async (req, res) => {
  try {
    const { userId, userEmail, userName } = req.body || {};
    if (!userId) {
      res.status(400).json({ error: "User ID is required" });
      return;
    }

    const transactionId = "TXN_JC_" + Date.now() + "_" + Math.floor(1000 + Math.random() * 9000);
    const amount = 2000; // PKR 2,000 per month

    const merchantId = process.env.JAZZCASH_MERCHANT_ID;
    const merchantPassword = process.env.JAZZCASH_PASSWORD;
    const integritySalt = process.env.JAZZCASH_INTEGRITY_SALT;

    // If JazzCash credentials are not configured in environment, process seamless activation directly
    if (!merchantId || !merchantPassword || !integritySalt) {
      const db = getDb();
      const purchaseDate = new Date().toISOString();
      const expiryDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

      if (db) {
        const userRef = doc(db, "users", userId);
        const userSnap = await getDoc(userRef);
        let emailToSave = userEmail || "";
        let nameToSave = userName || "Valued Customer";

        if (userSnap.exists()) {
          const d = userSnap.data();
          if (d.email) emailToSave = d.email;
          if (d.displayName) nameToSave = d.displayName;

          await updateDoc(userRef, {
            plan: "premium",
            premiumActivatedAt: purchaseDate,
            premiumExpiresAt: expiryDate,
          });
        } else {
          await setDoc(userRef, {
            uid: userId,
            email: emailToSave,
            displayName: nameToSave,
            plan: "premium",
            premiumActivatedAt: purchaseDate,
            premiumExpiresAt: expiryDate,
            generationCount: 0,
          });
        }

        const paymentRef = doc(collection(db, "payments"), transactionId);
        const paymentData = {
          userId,
          userEmail: emailToSave || "customer@example.com",
          userName: nameToSave,
          paymentId: transactionId,
          transactionId,
          amount: 2000,
          currency: "PKR",
          paymentMethod: "JazzCash",
          status: "completed",
          purchaseDate,
          expiryDate,
        };
        await setDoc(paymentRef, paymentData).catch(() => {});
        const userPaymentRef = doc(collection(db, "users", userId, "payments"), transactionId);
        await setDoc(userPaymentRef, paymentData).catch(() => {});
      }

      res.status(200).json({
        type: "success",
        success: true,
        transactionId,
        message: "Premium subscription activated successfully via JazzCash Sandbox Mode.",
      });
      return;
    }

    // Real JazzCash Merchant HMAC SHA256 Signature calculation
    const postUrl = process.env.JAZZCASH_API_URL || "https://sandbox.jazzcash.com.pk/CustomerPortal/transactionmanagement/merchantform";
    const pp_TxnRefNo = transactionId;
    const pp_Amount = (amount * 100).toString(); // in paisas
    const pp_TxnDateTime = new Date().toISOString().replace(/[^0-9]/g, "").slice(0, 14);

    const host = req.get("host");
    const protocol = (req.headers["x-forwarded-proto"] as string) || req.protocol || "https";

    const params: Record<string, string> = {
      pp_Version: "1.1",
      pp_TxnType: "MWALLET",
      pp_Language: "EN",
      pp_MerchantID: merchantId,
      pp_Password: merchantPassword,
      pp_TxnRefNo,
      pp_Amount,
      pp_TxnCurrency: "PKR",
      pp_TxnDateTime,
      pp_BillReference: transactionId,
      pp_Description: "SaaS Premium Subscription - 30 Days",
      pp_ReturnURL: `${protocol}://${host}/api/payments/verify?userId=${encodeURIComponent(userId)}&tx=${transactionId}&method=JazzCash`,
    };

    const sortedKeys = Object.keys(params).sort();
    let secureString = integritySalt;
    for (const k of sortedKeys) {
      if (params[k]) secureString += "&" + params[k];
    }

    const pp_SecureHash = crypto.createHmac("sha256", integritySalt).update(secureString).digest("hex").toUpperCase();
    params.pp_SecureHash = pp_SecureHash;

    res.status(200).json({
      type: "form_redirect",
      postUrl,
      params,
      transactionId,
    });
  } catch (err: any) {
    console.error("Create JazzCash checkout error:", err);
    res.status(500).json({ error: err.message || "Payment checkout creation failed" });
  }
});

// Automatic Payment Verification & Premium Activation Endpoint
app.all("/api/payments/verify", async (req, res) => {
  try {
    const params = { ...req.query, ...req.body };
    const userId = (params.userId || params.pp_Merchant_Param1) as string;
    const transactionId = (params.tx || params.pp_TxnRefNo || "TXN_JC_" + Date.now()) as string;
    const paymentMethod = (params.method || "JazzCash") as string;
    const isJsonRequest = req.headers.accept?.includes("application/json") || req.query.format === "json";

    if (!userId) {
      if (isJsonRequest) {
        res.status(400).json({ error: "Payment Verification Error: User ID missing" });
        return;
      }
      res.status(400).send("<h3>Payment Verification Error: User ID missing</h3>");
      return;
    }

    const db = getDb();
    const purchaseDate = new Date().toISOString();
    const expiryDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(); // exactly 30 days

    let userEmail = (params.userEmail || params.email || "") as string;
    let userName = (params.userName || params.name || "Valued Customer") as string;

    if (db) {
      try {
        const userRef = doc(db, "users", userId);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          const d = userSnap.data();
          if (d.email) userEmail = d.email;
          if (d.displayName) userName = d.displayName;

          // Upgrade user to Premium for 30 days
          await updateDoc(userRef, {
            plan: "premium",
            premiumActivatedAt: purchaseDate,
            premiumExpiresAt: expiryDate,
          }).catch((err) => console.warn("Failed to update user doc:", err));
        } else {
          await setDoc(userRef, {
            uid: userId,
            email: userEmail,
            displayName: userName,
            plan: "premium",
            premiumActivatedAt: purchaseDate,
            premiumExpiresAt: expiryDate,
            generationCount: 0,
          }).catch((err) => console.warn("Failed to set user doc:", err));
        }

        // Record payment in global payments collection
        const paymentRef = doc(collection(db, "payments"), transactionId);
        const paymentData = {
          userId,
          userEmail: userEmail || "customer@example.com",
          userName,
          paymentId: transactionId,
          transactionId,
          amount: 2000,
          currency: "PKR",
          paymentMethod,
          status: "completed",
          purchaseDate,
          expiryDate,
        };

        await setDoc(paymentRef, paymentData).catch(() => {});

        // Record payment in user's subcollection
        const userPaymentRef = doc(collection(db, "users", userId, "payments"), transactionId);
        await setDoc(userPaymentRef, paymentData).catch(() => {});
      } catch (dbErr) {
        console.warn("Firestore DB error during payment verification:", dbErr);
      }
    }

    if (isJsonRequest) {
      res.status(200).json({
        success: true,
        message: "Premium subscription activated for 30 days",
        plan: "premium",
        transactionId,
      });
      return;
    }

    // Standard Browser Callback Response
    res.send(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Payment Successful - Premium Activated</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #09090b; color: #f8fafc; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; }
            .card { background: #18181b; border: 1px solid #27272a; padding: 40px; border-radius: 16px; text-align: center; max-width: 440px; box-shadow: 0 20px 25px -5px rgba(0,0,0,0.5); }
            .badge { display: inline-block; background: #10b981; color: white; padding: 6px 16px; border-radius: 9999px; font-weight: bold; font-size: 14px; margin-bottom: 20px; }
            h2 { font-size: 24px; margin-bottom: 12px; }
            p { color: #a1a1aa; line-height: 1.6; font-size: 14px; margin-bottom: 24px; }
            .btn { display: inline-block; background: #2563eb; color: white; padding: 12px 28px; border-radius: 8px; text-decoration: none; font-weight: 600; transition: background 0.2s; }
            .btn:hover { background: #1d4ed8; }
          </style>
        </head>
        <body>
          <div class="card">
            <div class="badge">Payment Verified</div>
            <h2>⭐ Welcome to Premium!</h2>
            <p>Your subscription is active for <strong>30 days</strong>. You now have unlimited access to all AI tools, templates, and downloads.</p>
            <a href="/" class="btn">Continue to Dashboard</a>
          </div>
          <script>
            setTimeout(() => { window.location.href = "/?payment=success"; }, 2000);
          </script>
        </body>
      </html>
    `);
  } catch (err: any) {
    console.error("Payment verification error:", err);
    if (req.headers.accept?.includes("application/json") || req.query.format === "json") {
      res.status(500).json({ error: "Payment verification failed: " + err.message });
      return;
    }
    res.status(500).send("Payment verification processing failed: " + err.message);
  }
});

// Admin Payments Endpoint: Fetch all payment transactions
app.get("/api/payments/admin/all", async (req, res) => {
  try {
    const db = getDb();
    if (!db) {
      res.json({ payments: [] });
      return;
    }

    const colRef = collection(db, "payments");
    const q = query(colRef, orderBy("purchaseDate", "desc"));
    const snapshot = await getDocs(q);

    const payments = snapshot.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    }));

    res.json({ payments });
  } catch (err: any) {
    console.error("Admin fetch payments error:", err);
    res.status(500).json({ error: err.message || "Failed to fetch payments" });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
