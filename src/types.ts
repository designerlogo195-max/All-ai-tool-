export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  emailVerified: boolean;
  createdAt?: string;
  plan?: string;
  generationCount?: number;
  premiumActivatedAt?: string;
  premiumExpiresAt?: string;
}

export interface PaymentRecord {
  id?: string;
  userId: string;
  userEmail: string;
  userName: string;
  paymentId: string;
  transactionId: string;
  amount: number;
  currency: string;
  paymentMethod: "JazzCash" | "Easypaisa" | "Stripe" | "PayPal" | string;
  status: "completed" | "pending" | "failed";
  purchaseDate: string;
  expiryDate: string;
}

export interface UserActivity {
  id?: string;
  action: string;
  tool: string;
  timestamp: string;
  details?: string;
}

export interface SavedDocument {
  id?: string;
  title: string;
  toolId: string;
  content: string;
  createdAt: string;
}

export type ToolCategory = "all" | "content" | "marketing" | "business" | "design" | "productivity";

export interface ToolDefinition {
  id: string;
  name: string;
  description: string;
  category: ToolCategory;
  iconName: string;
  badge?: string;
}
