import {
  boolean,
  integer,
  pgTable,
  text,
  timestamp,
  decimal,
  date,
} from "drizzle-orm/pg-core";

// Better Auth Tables
export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("emailVerified").notNull().default(false),
  image: text("image"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
});

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expiresAt").notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
  ipAddress: text("ipAddress"),
  userAgent: text("userAgent"),
  userId: text("userId")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
});

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("accountId").notNull(),
  providerId: text("providerId").notNull(),
  userId: text("userId")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("accessToken"),
  refreshToken: text("refreshToken"),
  idToken: text("idToken"),
  accessTokenExpiresAt: timestamp("accessTokenExpiresAt"),
  refreshTokenExpiresAt: timestamp("refreshTokenExpiresAt"),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
});

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expiresAt").notNull(),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
});

// Subscription table for Polar webhook data
export const subscription = pgTable("subscription", {
  id: text("id").primaryKey(),
  createdAt: timestamp("createdAt").notNull(),
  modifiedAt: timestamp("modifiedAt"),
  amount: integer("amount").notNull(),
  currency: text("currency").notNull(),
  recurringInterval: text("recurringInterval").notNull(),
  status: text("status").notNull(),
  currentPeriodStart: timestamp("currentPeriodStart").notNull(),
  currentPeriodEnd: timestamp("currentPeriodEnd").notNull(),
  cancelAtPeriodEnd: boolean("cancelAtPeriodEnd").notNull().default(false),
  canceledAt: timestamp("canceledAt"),
  startedAt: timestamp("startedAt").notNull(),
  endsAt: timestamp("endsAt"),
  endedAt: timestamp("endedAt"),
  customerId: text("customerId").notNull(),
  productId: text("productId").notNull(),
  discountId: text("discountId"),
  checkoutId: text("checkoutId").notNull(),
  customerCancellationReason: text("customerCancellationReason"),
  customerCancellationComment: text("customerCancellationComment"),
  metadata: text("metadata"), // JSON string
  customFieldData: text("customFieldData"), // JSON string
  userId: text("userId").references(() => user.id),
});

// ESM-specific tables
export const stock = pgTable("stock", {
  id: text("id").primaryKey(),
  symbol: text("symbol").notNull().unique(),
  companyName: text("companyName").notNull(),
  sector: text("sector"),
  marketCap: decimal("marketCap", { precision: 15, scale: 2 }),
  isActive: boolean("isActive").notNull().default(true),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
});

export const esmTransition = pgTable("esmTransition", {
  id: text("id").primaryKey(),
  stockId: text("stockId")
    .notNull()
    .references(() => stock.id, { onDelete: "cascade" }),
  transitionType: text("transitionType").notNull(), // "entry" | "exit" | "stage_change"
  previousStage: text("previousStage"), // null | "stage1" | "stage2"
  newStage: text("newStage"), // null | "stage1" | "stage2"
  transitionDate: date("transitionDate").notNull(),
  circularNumber: text("circularNumber"),
  reason: text("reason"),
  source: text("source").notNull().default("nse_circular"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
});

export const stockPrice = pgTable("stockPrice", {
  id: text("id").primaryKey(),
  stockId: text("stockId")
    .notNull()
    .references(() => stock.id, { onDelete: "cascade" }),
  date: date("date").notNull(),
  open: decimal("open", { precision: 10, scale: 2 }).notNull(),
  high: decimal("high", { precision: 10, scale: 2 }).notNull(),
  low: decimal("low", { precision: 10, scale: 2 }).notNull(),
  close: decimal("close", { precision: 10, scale: 2 }).notNull(),
  volume: integer("volume").notNull(),
  adjustedClose: decimal("adjustedClose", { precision: 10, scale: 2 }),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
});

export const esmPrediction = pgTable("esmPrediction", {
  id: text("id").primaryKey(),
  stockId: text("stockId")
    .notNull()
    .references(() => stock.id, { onDelete: "cascade" }),
  predictionType: text("predictionType").notNull(), // "entry_stage1" | "entry_stage2" | "exit"
  predictedStage: text("predictedStage"), // "stage1" | "stage2" | null
  confidence: decimal("confidence", { precision: 5, scale: 2 }).notNull(), // 0-100
  factors: text("factors"), // JSON string of contributing factors
  predictedDate: date("predictedDate"),
  priceVolatility3m: decimal("priceVolatility3m", { precision: 8, scale: 4 }),
  priceVolatility6m: decimal("priceVolatility6m", { precision: 8, scale: 4 }),
  priceVolatility12m: decimal("priceVolatility12m", { precision: 8, scale: 4 }),
  volumeSpike: boolean("volumeSpike").default(false),
  marketCapThreshold: boolean("marketCapThreshold").default(false),
  isActive: boolean("isActive").notNull().default(true),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
});

export const userWatchlist = pgTable("userWatchlist", {
  id: text("id").primaryKey(),
  userId: text("userId")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  stockId: text("stockId")
    .notNull()
    .references(() => stock.id, { onDelete: "cascade" }),
  alertOnEsmChange: boolean("alertOnEsmChange").notNull().default(true),
  alertOnPrediction: boolean("alertOnPrediction").notNull().default(false),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
});

export const nseCircular = pgTable("nseCircular", {
  id: text("id").primaryKey(),
  circularNumber: text("circularNumber").notNull().unique(),
  subject: text("subject").notNull(),
  department: text("department").notNull(),
  date: date("date").notNull(),
  content: text("content"),
  fileUrl: text("fileUrl"),
  processed: boolean("processed").notNull().default(false),
  processedAt: timestamp("processedAt"),
  esmStocksExtracted: integer("esmStocksExtracted").default(0),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
});
