-- =============================================================================
-- EURC-USDC LP Position Manager - Initial Database Migration
-- =============================================================================
-- This migration creates the complete database schema for the Yield Manager application

-- CreateEnum
CREATE TYPE "TransactionType" AS ENUM ('ADD_LIQUIDITY', 'REMOVE_LIQUIDITY', 'COLLECT_FEES', 'REBALANCE', 'EMERGENCY_EXIT');

-- CreateEnum
CREATE TYPE "TransactionStatus" AS ENUM ('PENDING', 'CONFIRMED', 'FAILED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "PositionStatus" AS ENUM ('ACTIVE', 'CLOSED', 'LIQUIDATED', 'EMERGENCY_EXIT');

-- CreateEnum
CREATE TYPE "RiskLevel" AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'EXTREME');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "wallet_address" VARCHAR(42) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "preferences" JSONB DEFAULT '{}',
    "is_active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pool_data" (
    "id" TEXT NOT NULL,
    "pool_address" VARCHAR(42) NOT NULL,
    "token0_address" VARCHAR(42) NOT NULL,
    "token1_address" VARCHAR(42) NOT NULL,
    "total_supply" DECIMAL(36,18) NOT NULL,
    "reserve0" DECIMAL(36,18) NOT NULL,
    "reserve1" DECIMAL(36,18) NOT NULL,
    "fee_rate" DECIMAL(10,8) NOT NULL,
    "apy" DECIMAL(10,8),
    "tvl_usd" DECIMAL(20,2),
    "volume_24h" DECIMAL(20,2),
    "price0" DECIMAL(36,18),
    "price1" DECIMAL(36,18),
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pool_data_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pool_history" (
    "id" TEXT NOT NULL,
    "pool_address" VARCHAR(42) NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL,
    "total_supply" DECIMAL(36,18) NOT NULL,
    "reserve0" DECIMAL(36,18) NOT NULL,
    "reserve1" DECIMAL(36,18) NOT NULL,
    "apy" DECIMAL(10,8),
    "tvl_usd" DECIMAL(20,2),
    "volume_24h" DECIMAL(20,2),
    "price0" DECIMAL(36,18),
    "price1" DECIMAL(36,18),

    CONSTRAINT "pool_history_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "positions" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "pool_address" VARCHAR(42) NOT NULL,
    "lp_token_address" VARCHAR(42) NOT NULL,
    "token0_amount" DECIMAL(36,18) NOT NULL,
    "token1_amount" DECIMAL(36,18) NOT NULL,
    "lp_tokens_owned" DECIMAL(36,18) NOT NULL,
    "pool_share" DECIMAL(10,8) NOT NULL,
    "entry_price_token0" DECIMAL(36,18) NOT NULL,
    "entry_price_token1" DECIMAL(36,18) NOT NULL,
    "current_value_usd" DECIMAL(20,2),
    "total_fees_earned" DECIMAL(20,2),
    "impermanent_loss" DECIMAL(20,2),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "status" VARCHAR(20) NOT NULL DEFAULT 'active',
    "notes" TEXT,

    CONSTRAINT "positions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "position_history" (
    "id" TEXT NOT NULL,
    "position_id" TEXT NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL,
    "token0_amount" DECIMAL(36,18) NOT NULL,
    "token1_amount" DECIMAL(36,18) NOT NULL,
    "lp_tokens_owned" DECIMAL(36,18) NOT NULL,
    "pool_share" DECIMAL(10,8) NOT NULL,
    "current_value_usd" DECIMAL(20,2),
    "total_fees_earned" DECIMAL(20,2),
    "impermanent_loss" DECIMAL(20,2),

    CONSTRAINT "position_history_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "transactions" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "position_id" TEXT,
    "transaction_hash" VARCHAR(66) NOT NULL,
    "transaction_type" VARCHAR(20) NOT NULL,
    "token0_amount" DECIMAL(36,18),
    "token1_amount" DECIMAL(36,18),
    "lp_tokens_amount" DECIMAL(36,18),
    "gas_used" BIGINT,
    "gas_price" DECIMAL(36,18),
    "gas_cost_usd" DECIMAL(20,2),
    "block_number" BIGINT,
    "block_timestamp" TIMESTAMP(3),
    "status" VARCHAR(20) NOT NULL DEFAULT 'pending',
    "error_message" TEXT,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "transactions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "portfolios" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "total_value_usd" DECIMAL(20,2) NOT NULL,
    "total_pnl_usd" DECIMAL(20,2) NOT NULL,
    "total_fees_earned" DECIMAL(20,2) NOT NULL,
    "total_impermanent_loss" DECIMAL(20,2) NOT NULL,
    "active_positions" INTEGER NOT NULL,
    "total_transactions" INTEGER NOT NULL,
    "last_updated" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "portfolios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "analytics" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "total_value_usd" DECIMAL(20,2) NOT NULL,
    "daily_pnl_usd" DECIMAL(20,2) NOT NULL,
    "daily_fees_earned" DECIMAL(20,2) NOT NULL,
    "daily_impermanent_loss" DECIMAL(20,2) NOT NULL,
    "apy" DECIMAL(10,8),
    "volatility" DECIMAL(10,8),
    "sharpe_ratio" DECIMAL(10,8),

    CONSTRAINT "analytics_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "risk_assessments" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "position_id" TEXT,
    "risk_score" INTEGER NOT NULL,
    "risk_level" VARCHAR(20) NOT NULL,
    "impermanent_loss_risk" DECIMAL(10,8) NOT NULL,
    "volatility_risk" DECIMAL(10,8) NOT NULL,
    "liquidity_risk" DECIMAL(10,8) NOT NULL,
    "recommendations" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "risk_assessments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_settings" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "slippage_tolerance" DECIMAL(5,2) NOT NULL DEFAULT 0.5,
    "gas_price_preference" VARCHAR(20) NOT NULL DEFAULT 'auto',
    "notifications" JSONB NOT NULL DEFAULT '{}',
    "theme" VARCHAR(20) NOT NULL DEFAULT 'light',
    "language" VARCHAR(10) NOT NULL DEFAULT 'en',
    "timezone" VARCHAR(50) NOT NULL DEFAULT 'UTC',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "system_config" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "description" TEXT,
    "is_public" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "system_config_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_logs" (
    "id" TEXT NOT NULL,
    "user_id" TEXT,
    "action" VARCHAR(100) NOT NULL,
    "resource" VARCHAR(100) NOT NULL,
    "resource_id" TEXT,
    "details" JSONB,
    "ip_address" VARCHAR(45),
    "user_agent" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app_logs" (
    "id" TEXT NOT NULL,
    "level" VARCHAR(20) NOT NULL,
    "message" TEXT NOT NULL,
    "context" JSONB,
    "stack_trace" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "app_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_wallet_address_key" ON "users"("wallet_address");

-- CreateIndex
CREATE UNIQUE INDEX "pool_data_pool_address_key" ON "pool_data"("pool_address");

-- CreateIndex
CREATE UNIQUE INDEX "pool_history_pool_address_timestamp_key" ON "pool_history"("pool_address", "timestamp");

-- CreateIndex
CREATE UNIQUE INDEX "transactions_transaction_hash_key" ON "transactions"("transaction_hash");

-- CreateIndex
CREATE UNIQUE INDEX "portfolios_user_id_key" ON "portfolios"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "analytics_user_id_date_key" ON "analytics"("user_id", "date");

-- CreateIndex
CREATE UNIQUE INDEX "user_settings_user_id_key" ON "user_settings"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "system_config_key_key" ON "system_config"("key");

-- CreateIndex
CREATE INDEX "idx_users_wallet_address" ON "users"("wallet_address");

-- CreateIndex
CREATE INDEX "idx_positions_user_id" ON "positions"("user_id");

-- CreateIndex
CREATE INDEX "idx_positions_pool_address" ON "positions"("pool_address");

-- CreateIndex
CREATE INDEX "idx_positions_status" ON "positions"("status");

-- CreateIndex
CREATE INDEX "idx_positions_created_at" ON "positions"("created_at");

-- CreateIndex
CREATE INDEX "idx_transactions_user_id" ON "transactions"("user_id");

-- CreateIndex
CREATE INDEX "idx_transactions_hash" ON "transactions"("transaction_hash");

-- CreateIndex
CREATE INDEX "idx_transactions_status" ON "transactions"("status");

-- CreateIndex
CREATE INDEX "idx_transactions_created_at" ON "transactions"("created_at");

-- CreateIndex
CREATE INDEX "idx_transactions_block_number" ON "transactions"("block_number");

-- CreateIndex
CREATE INDEX "idx_pool_data_address" ON "pool_data"("pool_address");

-- CreateIndex
CREATE INDEX "idx_pool_data_updated_at" ON "pool_data"("updated_at");

-- CreateIndex
CREATE INDEX "idx_analytics_user_date" ON "analytics"("user_id", "date");

-- CreateIndex
CREATE INDEX "idx_analytics_date" ON "analytics"("date");

-- CreateIndex
CREATE INDEX "idx_audit_logs_user_id" ON "audit_logs"("user_id");

-- CreateIndex
CREATE INDEX "idx_audit_logs_action" ON "audit_logs"("action");

-- CreateIndex
CREATE INDEX "idx_audit_logs_created_at" ON "audit_logs"("created_at");

-- AddForeignKey
ALTER TABLE "pool_history" ADD CONSTRAINT "pool_history_pool_address_fkey" FOREIGN KEY ("pool_address") REFERENCES "pool_data"("pool_address") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "positions" ADD CONSTRAINT "positions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "positions" ADD CONSTRAINT "positions_pool_address_fkey" FOREIGN KEY ("pool_address") REFERENCES "pool_data"("pool_address") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "position_history" ADD CONSTRAINT "position_history_position_id_fkey" FOREIGN KEY ("position_id") REFERENCES "positions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_position_id_fkey" FOREIGN KEY ("position_id") REFERENCES "positions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "portfolios" ADD CONSTRAINT "portfolios_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "analytics" ADD CONSTRAINT "analytics_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "risk_assessments" ADD CONSTRAINT "risk_assessments_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "risk_assessments" ADD CONSTRAINT "risk_assessments_position_id_fkey" FOREIGN KEY ("position_id") REFERENCES "positions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_settings" ADD CONSTRAINT "user_settings_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
