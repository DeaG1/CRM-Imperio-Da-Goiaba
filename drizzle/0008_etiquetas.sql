ALTER TABLE "clientes" ADD COLUMN "etiqueta_campos" jsonb;--> statement-breakpoint
ALTER TABLE "produtos" ADD COLUMN "ean" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "produtos" ADD COLUMN "conteudo" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "produtos" ADD COLUMN "gluten" text DEFAULT 'nao' NOT NULL;--> statement-breakpoint
ALTER TABLE "produtos" ADD COLUMN "etiqueta_texto" text DEFAULT '' NOT NULL;