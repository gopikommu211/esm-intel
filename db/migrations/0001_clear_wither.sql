CREATE TABLE "esmPrediction" (
	"id" text PRIMARY KEY NOT NULL,
	"stockId" text NOT NULL,
	"predictionType" text NOT NULL,
	"predictedStage" text,
	"confidence" numeric(5, 2) NOT NULL,
	"factors" text,
	"predictedDate" date,
	"priceVolatility3m" numeric(8, 4),
	"priceVolatility6m" numeric(8, 4),
	"priceVolatility12m" numeric(8, 4),
	"volumeSpike" boolean DEFAULT false,
	"marketCapThreshold" boolean DEFAULT false,
	"isActive" boolean DEFAULT true NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "esmTransition" (
	"id" text PRIMARY KEY NOT NULL,
	"stockId" text NOT NULL,
	"transitionType" text NOT NULL,
	"previousStage" text,
	"newStage" text,
	"transitionDate" date NOT NULL,
	"circularNumber" text,
	"reason" text,
	"source" text DEFAULT 'nse_circular' NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "nseCircular" (
	"id" text PRIMARY KEY NOT NULL,
	"circularNumber" text NOT NULL,
	"subject" text NOT NULL,
	"department" text NOT NULL,
	"date" date NOT NULL,
	"content" text,
	"fileUrl" text,
	"processed" boolean DEFAULT false NOT NULL,
	"processedAt" timestamp,
	"esmStocksExtracted" integer DEFAULT 0,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "nseCircular_circularNumber_unique" UNIQUE("circularNumber")
);
--> statement-breakpoint
CREATE TABLE "stock" (
	"id" text PRIMARY KEY NOT NULL,
	"symbol" text NOT NULL,
	"companyName" text NOT NULL,
	"sector" text,
	"marketCap" numeric(15, 2),
	"isActive" boolean DEFAULT true NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "stock_symbol_unique" UNIQUE("symbol")
);
--> statement-breakpoint
CREATE TABLE "stockPrice" (
	"id" text PRIMARY KEY NOT NULL,
	"stockId" text NOT NULL,
	"date" date NOT NULL,
	"open" numeric(10, 2) NOT NULL,
	"high" numeric(10, 2) NOT NULL,
	"low" numeric(10, 2) NOT NULL,
	"close" numeric(10, 2) NOT NULL,
	"volume" integer NOT NULL,
	"adjustedClose" numeric(10, 2),
	"createdAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "userWatchlist" (
	"id" text PRIMARY KEY NOT NULL,
	"userId" text NOT NULL,
	"stockId" text NOT NULL,
	"alertOnEsmChange" boolean DEFAULT true NOT NULL,
	"alertOnPrediction" boolean DEFAULT false NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "esmPrediction" ADD CONSTRAINT "esmPrediction_stockId_stock_id_fk" FOREIGN KEY ("stockId") REFERENCES "public"."stock"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "esmTransition" ADD CONSTRAINT "esmTransition_stockId_stock_id_fk" FOREIGN KEY ("stockId") REFERENCES "public"."stock"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stockPrice" ADD CONSTRAINT "stockPrice_stockId_stock_id_fk" FOREIGN KEY ("stockId") REFERENCES "public"."stock"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "userWatchlist" ADD CONSTRAINT "userWatchlist_userId_user_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "userWatchlist" ADD CONSTRAINT "userWatchlist_stockId_stock_id_fk" FOREIGN KEY ("stockId") REFERENCES "public"."stock"("id") ON DELETE cascade ON UPDATE no action;