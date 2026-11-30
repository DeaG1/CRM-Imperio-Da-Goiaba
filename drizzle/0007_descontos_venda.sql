ALTER TABLE "pedidos" ADD COLUMN "desconto" numeric(14, 2) DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "pedidos" ADD COLUMN "desconto_pct" numeric(7, 3);--> statement-breakpoint
ALTER TABLE "pedidos" ADD COLUMN "desconto_antecipacao" numeric(14, 2) DEFAULT 0 NOT NULL;