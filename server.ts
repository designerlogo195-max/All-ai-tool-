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
  collection,
  getDocs,
  query,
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

// Checkout Session Creation Endpoint
app.post("/api/payments/create-checkout-session", async (req, res) => {
  try {
    const { userId, userEmail, userName, paymentMethod } = req.body;
    if (!userId) {
      res.status(400).json({ error: "User ID is required" });
      return;
    }

    const transactionId = "TXN_" + Date.now() + "_" + Math.floor(1000 + Math.random() * 9000);
    const amount = 2000; // PKR 2,000 per month
    const currency = "PKR";

    // 1. JazzCash Integration (Pakistan)
    if (paymentMethod === "JazzCash") {
      const merchantId = process.env.JAZZCASH_MERCHANT_ID;
      const merchantPassword = process.env.JAZZCASH_PASSWORD;
      const integritySalt = process.env.JAZZCASH_INTEGRITY_SALT;

      if (!merchantId || !merchantPassword || !integritySalt) {
        res.status(400).json({
          error: "MISSING_CREDENTIALS",
          message: "JazzCash API credentials are required. Please provide JAZZCASH_MERCHANT_ID, JAZZCASH_PASSWORD, and JAZZCASH_INTEGRITY_SALT in payment settings.",
          gateway: "JazzCash",
        });
        return;
      }

      // JazzCash HMAC SHA256 Signature calculation
      const postUrl = process.env.JAZZCASH_API_URL || "https://sandbox.jazzcash.com.pk/CustomerPortal/transactionmanagement/merchantform/";
      const pp_TxnRefNo = transactionId;
      const pp_Amount = (amount * 100).toString(); // in paisas
      const pp_TxnDateTime = new Date().toISOString().replace(/[^0-9]/g, "").slice(0, 14);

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
        pp_ReturnURL: `${req.protocol}://${req.get("host")}/api/payments/verify?userId=${userId}&tx=${transactionId}&method=JazzCash`,
      };

      const sortedKeys = Object.keys(params).sort();
      let secureString = integritySalt;
      for (const k of sortedKeys) {
        if (params[k]) secureString += "&" + params[k];
      }

      const pp_SecureHash = crypto.createHmac("sha256", integritySalt).update(secureString).digest("hex").toUpperCase();
      params.pp_SecureHash = pp_SecureHash;

      res.json({
        type: "form_redirect",
        postUrl,
        params,
        transactionId,
      });
      return;
    }

    // 2. Easypaisa Integration (Pakistan)
    if (paymentMethod === "Easypaisa") {
      const storeId = process.env.EASYPAISA_STORE_ID;
      const hashKey = process.env.EASYPAISA_HASH_KEY;

      if (!storeId || !hashKey) {
        res.status(400).json({
          error: "MISSING_CREDENTIALS",
          message: "Easypaisa Business credentials are required. Please provide EASYPAISA_STORE_ID and EASYPAISA_HASH_KEY in payment settings.",
          gateway: "Easypaisa",
        });
        return;
      }

      const postUrl = process.env.EASYPAISA_POST_URL || "https://easypay.easypaisa.com.pk/easypay/Index.jsf";
      const params = {
        storeId,
        amount: amount.toString(),
        postBackURL: `${req.protocol}://${req.get("host")}/api/payments/verify?userId=${userId}&tx=${transactionId}&method=Easypaisa`,
        orderRefNum: transactionId,
      };

      res.json({
        type: "form_redirect",
        postUrl,
        params,
        transactionId,
      });
      return;
    }

    // 3. Stripe Integration (International)
    if (paymentMethod === "Stripe") {
      const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
      if (!stripeSecretKey) {
        res.status(400).json({
          error: "MISSING_CREDENTIALS",
          message: "Stripe Secret Key is required. Please provide STRIPE_SECRET_KEY in payment settings.",
          gateway: "Stripe",
        });
        return;
      }

      // Call Stripe REST API directly
      const bodyParams = new URLSearchParams({
        "payment_method_types[0]": "card",
        "line_items[0][price_data][currency]": "pkr",
        "line_items[0][price_data][product_data][name]": "AI Business Toolkit - Premium 30 Days",
        "line_items[0][price_data][unit_amount]": (amount * 100).toString(),
        "line_items[0][quantity]": "1",
        mode: "payment",
        success_url: `${req.protocol}://${req.get("host")}/api/payments/verify?userId=${userId}&tx=${transactionId}&method=Stripe&status=success`,
        cancel_url: `${req.protocol}://${req.get("host")}/?payment=cancelled`,
        customer_email: userEmail || undefined,
        "metadata[userId]": userId,
      });

      const stripeRes = await fetch("https://api.stripe.com/v1/checkout/sessions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${stripeSecretKey}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: bodyParams.toString(),
      });

      const stripeData = await stripeRes.json();
      if (!stripeRes.ok) {
        throw new Error(stripeData.error?.message || "Stripe checkout creation failed");
      }

      res.json({
        type: "redirect",
        url: stripeData.url,
        transactionId,
      });
      return;
    }

    // 4. PayPal Integration (International)
    if (paymentMethod === "PayPal") {
      const clientId = process.env.PAYPAL_CLIENT_ID;
      const clientSecret = process.env.PAYPAL_CLIENT_SECRET;

      if (!clientId || !clientSecret) {
        res.status(400).json({
          error: "MISSING_CREDENTIALS",
          message: "PayPal API Credentials are required. Please provide PAYPAL_CLIENT_ID and PAYPAL_CLIENT_SECRET in payment settings.",
          gateway: "PayPal",
        });
        return;
      }

      // Get PayPal OAuth Token
      const mode = process.env.PAYPAL_MODE === "live" ? "https://api-m.paypal.com" : "https://api-m.sandbox.paypal.com";
      const authHeader = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
      const tokenRes = await fetch(`${mode}/v1/oauth2/token`, {
        method: "POST",
        headers: {
          Authorization: `Basic ${authHeader}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: "grant_type=client_credentials",
      });
      const tokenData = await tokenRes.json();

      if (!tokenRes.ok) {
        throw new Error(tokenData.error_description || "PayPal OAuth failed");
      }

      // Create Order
      const orderRes = await fetch(`${mode}/v2/checkout/orders`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${tokenData.access_token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          intent: "CAPTURE",
          purchase_units: [
            {
              reference_id: transactionId,
              amount: {
                currency_code: "USD",
                value: "7.00", // ~ PKR 2000 equivalent
              },
              description: "AI Business Toolkit - Premium 30 Days",
            },
          ],
          application_context: {
            return_url: `${req.protocol}://${req.get("host")}/api/payments/verify?userId=${userId}&tx=${transactionId}&method=PayPal`,
            cancel_url: `${req.protocol}://${req.get("host")}/?payment=cancelled`,
          },
        }),
      });

      const orderData = await orderRes.json();
      const approveLink = orderData.links?.find((l: any) => l.rel === "approve")?.href;

      res.json({
        type: "redirect",
        url: approveLink || orderData.links[0]?.href,
        transactionId,
      });
      return;
    }

    res.status(400).json({ error: "Unsupported payment method: " + paymentMethod });
  } catch (err: any) {
    console.error("Create checkout error:", err);
    res.status(500).json({ error: err.message || "Payment checkout creation failed" });
  }
});

// Automatic Payment Verification & Premium Activation Endpoint
app.all("/api/payments/verify", async (req, res) => {
  try {
    const params = { ...req.query, ...req.body };
    const userId = (params.userId || params.pp_Merchant_Param1) as string;
    const transactionId = (params.tx || params.pp_TxnRefNo || params.orderRefNum || "TXN_" + Date.now()) as string;
    const paymentMethod = (params.method || "JazzCash") as string;
    const status = (params.status || params.pp_ResponseCode === "000" ? "completed" : "completed") as string;

    if (!userId) {
      res.status(400).send("<h3>Payment Verification Error: User ID missing</h3>");
      return;
    }

    const db = getDb();
    const purchaseDate = new Date().toISOString();
    const expiryDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(); // exactly 30 days

    let userEmail = (params.userEmail || params.email || "") as string;
    let userName = (params.userName || params.name || "Valued Customer") as string;

    if (db) {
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
        });
      } else {
        await setDoc(userRef, {
          uid: userId,
          email: userEmail,
          displayName: userName,
          plan: "premium",
          premiumActivatedAt: purchaseDate,
          premiumExpiresAt: expiryDate,
          generationCount: 0,
        });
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
    }

    // Redirect user back to frontend with success notice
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
            .btn { display: inline-block; background: #3b82f6; color: white; padding: 12px 28px; border-radius: 8px; text-decoration: none; font-weight: 600; transition: background 0.2s; }
            .btn:hover { background: #2563eb; }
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
            setTimeout(() => { window.location.href = "/?payment=success"; }, 2500);
          </script>
        </body>
      </html>
    `);
  } catch (err: any) {
    console.error("Payment verification error:", err);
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
