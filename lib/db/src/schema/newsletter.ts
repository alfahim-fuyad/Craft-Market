import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

export const newsletterTable = pgTable("newsletter_subscribers", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name"),
  subscribedAt: timestamp("subscribed_at").notNull().defaultNow(),
});

export type NewsletterSubscriber = typeof newsletterTable.$inferSelect;
