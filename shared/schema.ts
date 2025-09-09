import { sql } from 'drizzle-orm';
import {
  boolean,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  varchar,
  decimal,
  serial
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (mandatory for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table (mandatory for Replit Auth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  phone: varchar("phone"),
  isAdmin: boolean("is_admin").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Enums
export const busStatusEnum = pgEnum('bus_status', ['active', 'inactive', 'maintenance']);
export const incidentStatusEnum = pgEnum('incident_status', ['pending', 'in_progress', 'resolved', 'closed']);
export const incidentTypeEnum = pgEnum('incident_type', ['harassment', 'safety_concern', 'overcrowding', 'mechanical', 'driver_misconduct', 'other']);
export const severityLevelEnum = pgEnum('severity_level', ['low', 'medium', 'high', 'critical']);
export const ticketStatusEnum = pgEnum('ticket_status', ['booked', 'confirmed', 'cancelled', 'completed']);

// Bus routes
export const routes = pgTable("routes", {
  id: serial("id").primaryKey(),
  routeNumber: varchar("route_number", { length: 50 }).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  origin: varchar("origin", { length: 255 }).notNull(),
  destination: varchar("destination", { length: 255 }).notNull(),
  distance: decimal("distance", { precision: 10, scale: 2 }),
  estimatedDuration: integer("estimated_duration"), // in minutes
  isActive: boolean("is_active").default(true),
  safetyRating: decimal("safety_rating", { precision: 3, scale: 2 }).default('0.00'),
  isWomenOnly: boolean("is_women_only").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Bus stops
export const busStops = pgTable("bus_stops", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  latitude: decimal("latitude", { precision: 10, scale: 8 }),
  longitude: decimal("longitude", { precision: 11, scale: 8 }),
  hasLighting: boolean("has_lighting").default(false),
  hasCCTV: boolean("has_cctv").default(false),
  safetyRating: decimal("safety_rating", { precision: 3, scale: 2 }).default('0.00'),
  createdAt: timestamp("created_at").defaultNow(),
});

// Route stops (junction table)
export const routeStops = pgTable("route_stops", {
  id: serial("id").primaryKey(),
  routeId: integer("route_id").references(() => routes.id),
  stopId: integer("stop_id").references(() => busStops.id),
  stopOrder: integer("stop_order").notNull(),
  estimatedTime: integer("estimated_time"), // minutes from start
});

// Drivers
export const drivers = pgTable("drivers", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  phone: varchar("phone", { length: 20 }),
  email: varchar("email", { length: 255 }),
  licenseNumber: varchar("license_number", { length: 50 }).notNull(),
  experience: integer("experience"), // years
  rating: decimal("rating", { precision: 3, scale: 2 }).default('0.00'),
  isActive: boolean("is_active").default(true),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Buses/Fleet
export const buses = pgTable("buses", {
  id: serial("id").primaryKey(),
  busNumber: varchar("bus_number", { length: 50 }).notNull().unique(),
  model: varchar("model", { length: 100 }),
  capacity: integer("capacity"),
  routeId: integer("route_id").references(() => routes.id),
  driverId: integer("driver_id").references(() => drivers.id),
  status: busStatusEnum("status").default('active'),
  hasAC: boolean("has_ac").default(false),
  hasWifi: boolean("has_wifi").default(false),
  hasCCTV: boolean("has_cctv").default(false),
  isWomenOnly: boolean("is_women_only").default(false),
  currentLatitude: decimal("current_latitude", { precision: 10, scale: 8 }),
  currentLongitude: decimal("current_longitude", { precision: 11, scale: 8 }),
  lastLocationUpdate: timestamp("last_location_update"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Bus tickets
export const tickets = pgTable("tickets", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  busId: integer("bus_id").references(() => buses.id).notNull(),
  routeId: integer("route_id").references(() => routes.id).notNull(),
  fromStopId: integer("from_stop_id").references(() => busStops.id),
  toStopId: integer("to_stop_id").references(() => busStops.id),
  seatNumber: varchar("seat_number", { length: 10 }),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  bookingDate: timestamp("booking_date").defaultNow(),
  travelDate: timestamp("travel_date").notNull(),
  status: ticketStatusEnum("status").default('booked'),
  qrCode: text("qr_code"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Incident reports
export const incidents = pgTable("incidents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  reporterId: varchar("reporter_id").references(() => users.id),
  busId: integer("bus_id").references(() => buses.id),
  routeId: integer("route_id").references(() => routes.id),
  stopId: integer("stop_id").references(() => busStops.id),
  type: incidentTypeEnum("type").notNull(),
  severity: severityLevelEnum("severity").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description").notNull(),
  location: varchar("location", { length: 255 }),
  latitude: decimal("latitude", { precision: 10, scale: 8 }),
  longitude: decimal("longitude", { precision: 11, scale: 8 }),
  status: incidentStatusEnum("status").default('pending'),
  isAnonymous: boolean("is_anonymous").default(false),
  assignedToId: varchar("assigned_to_id").references(() => users.id),
  evidenceUrls: jsonb("evidence_urls"), // array of URLs
  incidentDateTime: timestamp("incident_date_time"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Safety ratings
export const safetyRatings = pgTable("safety_ratings", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  busId: integer("bus_id").references(() => buses.id),
  stopId: integer("stop_id").references(() => busStops.id),
  routeId: integer("route_id").references(() => routes.id),
  rating: integer("rating"), // 1-5
  comment: text("comment"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Community posts
export const communityPosts = pgTable("community_posts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  authorId: varchar("author_id").references(() => users.id).notNull(),
  title: varchar("title", { length: 255 }),
  content: text("content").notNull(),
  category: varchar("category", { length: 50 }), // safety_tips, route_reviews, general, women_group
  routeId: integer("route_id").references(() => routes.id),
  stopId: integer("stop_id").references(() => busStops.id),
  upvotes: integer("upvotes").default(0),
  downvotes: integer("downvotes").default(0),
  isAnonymous: boolean("is_anonymous").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Emergency contacts
export const emergencyContacts = pgTable("emergency_contacts", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  phone: varchar("phone", { length: 20 }).notNull(),
  relationship: varchar("relationship", { length: 100 }),
  isPrimary: boolean("is_primary").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// SOS alerts
export const sosAlerts = pgTable("sos_alerts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  latitude: decimal("latitude", { precision: 10, scale: 8 }),
  longitude: decimal("longitude", { precision: 11, scale: 8 }),
  message: text("message"),
  isActive: boolean("is_active").default(true),
  resolvedAt: timestamp("resolved_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  tickets: many(tickets),
  incidents: many(incidents),
  ratings: many(safetyRatings),
  posts: many(communityPosts),
  emergencyContacts: many(emergencyContacts),
  sosAlerts: many(sosAlerts),
}));

export const routesRelations = relations(routes, ({ many }) => ({
  buses: many(buses),
  tickets: many(tickets),
  incidents: many(incidents),
  stops: many(routeStops),
  ratings: many(safetyRatings),
  posts: many(communityPosts),
}));

export const busesRelations = relations(buses, ({ one, many }) => ({
  route: one(routes, { fields: [buses.routeId], references: [routes.id] }),
  driver: one(drivers, { fields: [buses.driverId], references: [drivers.id] }),
  tickets: many(tickets),
  incidents: many(incidents),
  ratings: many(safetyRatings),
}));

export const driversRelations = relations(drivers, ({ many }) => ({
  buses: many(buses),
}));

export const ticketsRelations = relations(tickets, ({ one }) => ({
  user: one(users, { fields: [tickets.userId], references: [users.id] }),
  bus: one(buses, { fields: [tickets.busId], references: [buses.id] }),
  route: one(routes, { fields: [tickets.routeId], references: [routes.id] }),
  fromStop: one(busStops, { fields: [tickets.fromStopId], references: [busStops.id] }),
  toStop: one(busStops, { fields: [tickets.toStopId], references: [busStops.id] }),
}));

export const incidentsRelations = relations(incidents, ({ one }) => ({
  reporter: one(users, { fields: [incidents.reporterId], references: [users.id] }),
  bus: one(buses, { fields: [incidents.busId], references: [buses.id] }),
  route: one(routes, { fields: [incidents.routeId], references: [routes.id] }),
  stop: one(busStops, { fields: [incidents.stopId], references: [busStops.id] }),
  assignedTo: one(users, { fields: [incidents.assignedToId], references: [users.id] }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertRouteSchema = createInsertSchema(routes).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertBusSchema = createInsertSchema(buses).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertDriverSchema = createInsertSchema(drivers).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertTicketSchema = createInsertSchema(tickets).omit({
  id: true,
  createdAt: true,
});

export const insertIncidentSchema = createInsertSchema(incidents).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCommunityPostSchema = createInsertSchema(communityPosts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertEmergencyContactSchema = createInsertSchema(emergencyContacts).omit({
  id: true,
  createdAt: true,
});

export const insertSosAlertSchema = createInsertSchema(sosAlerts).omit({
  id: true,
  createdAt: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Route = typeof routes.$inferSelect;
export type InsertRoute = z.infer<typeof insertRouteSchema>;
export type Bus = typeof buses.$inferSelect;
export type InsertBus = z.infer<typeof insertBusSchema>;
export type Driver = typeof drivers.$inferSelect;
export type InsertDriver = z.infer<typeof insertDriverSchema>;
export type Ticket = typeof tickets.$inferSelect;
export type InsertTicket = z.infer<typeof insertTicketSchema>;
export type Incident = typeof incidents.$inferSelect;
export type InsertIncident = z.infer<typeof insertIncidentSchema>;
export type CommunityPost = typeof communityPosts.$inferSelect;
export type InsertCommunityPost = z.infer<typeof insertCommunityPostSchema>;
export type EmergencyContact = typeof emergencyContacts.$inferSelect;
export type InsertEmergencyContact = z.infer<typeof insertEmergencyContactSchema>;
export type SosAlert = typeof sosAlerts.$inferSelect;
export type InsertSosAlert = z.infer<typeof insertSosAlertSchema>;
export type BusStop = typeof busStops.$inferSelect;
export type SafetyRating = typeof safetyRatings.$inferSelect;
