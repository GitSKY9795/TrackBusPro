import {
  users,
  buses,
  routes,
  drivers,
  tickets,
  incidents,
  communityPosts,
  emergencyContacts,
  sosAlerts,
  busStops,
  safetyRatings,
  type User,
  type UpsertUser,
  type Bus,
  type InsertBus,
  type Route,
  type InsertRoute,
  type Driver,
  type InsertDriver,
  type Ticket,
  type InsertTicket,
  type Incident,
  type InsertIncident,
  type CommunityPost,
  type InsertCommunityPost,
  type EmergencyContact,
  type InsertEmergencyContact,
  type SosAlert,
  type InsertSosAlert,
  type BusStop,
  type SafetyRating,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, or, ilike, inArray, sql } from "drizzle-orm";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Route operations
  getRoutes(): Promise<Route[]>;
  getRoute(id: number): Promise<Route | undefined>;
  createRoute(route: InsertRoute): Promise<Route>;
  updateRoute(id: number, route: Partial<InsertRoute>): Promise<Route>;
  deleteRoute(id: number): Promise<boolean>;
  
  // Bus operations
  getBuses(): Promise<Bus[]>;
  getBus(id: number): Promise<Bus | undefined>;
  getBusesByRoute(routeId: number): Promise<Bus[]>;
  createBus(bus: InsertBus): Promise<Bus>;
  updateBus(id: number, bus: Partial<InsertBus>): Promise<Bus>;
  deleteBus(id: number): Promise<boolean>;
  updateBusLocation(id: number, latitude: number, longitude: number): Promise<Bus>;
  
  // Driver operations
  getDrivers(): Promise<Driver[]>;
  getDriver(id: number): Promise<Driver | undefined>;
  createDriver(driver: InsertDriver): Promise<Driver>;
  updateDriver(id: number, driver: Partial<InsertDriver>): Promise<Driver>;
  deleteDriver(id: number): Promise<boolean>;
  
  // Ticket operations
  getTickets(): Promise<Ticket[]>;
  getTicketsByUser(userId: string): Promise<Ticket[]>;
  getTicket(id: string): Promise<Ticket | undefined>;
  createTicket(ticket: InsertTicket): Promise<Ticket>;
  updateTicket(id: string, ticket: Partial<InsertTicket>): Promise<Ticket>;
  
  // Incident operations
  getIncidents(): Promise<Incident[]>;
  getIncident(id: string): Promise<Incident | undefined>;
  getIncidentsByStatus(status: string): Promise<Incident[]>;
  createIncident(incident: InsertIncident): Promise<Incident>;
  updateIncident(id: string, incident: Partial<InsertIncident>): Promise<Incident>;
  
  // Community operations
  getCommunityPosts(category?: string): Promise<CommunityPost[]>;
  getCommunityPost(id: string): Promise<CommunityPost | undefined>;
  createCommunityPost(post: InsertCommunityPost): Promise<CommunityPost>;
  updateCommunityPost(id: string, post: Partial<InsertCommunityPost>): Promise<CommunityPost>;
  
  // Emergency contacts
  getEmergencyContacts(userId: string): Promise<EmergencyContact[]>;
  createEmergencyContact(contact: InsertEmergencyContact): Promise<EmergencyContact>;
  updateEmergencyContact(id: number, contact: Partial<InsertEmergencyContact>): Promise<EmergencyContact>;
  deleteEmergencyContact(id: number): Promise<boolean>;
  
  // SOS operations
  getSosAlerts(): Promise<SosAlert[]>;
  getActiveSosAlerts(): Promise<SosAlert[]>;
  createSosAlert(alert: InsertSosAlert): Promise<SosAlert>;
  resolveSosAlert(id: string): Promise<SosAlert>;
  
  // Bus stops and safety
  getBusStops(): Promise<BusStop[]>;
  getBusStop(id: number): Promise<BusStop | undefined>;
  getSafetyRatings(busId?: number, stopId?: number): Promise<SafetyRating[]>;
  
  // Search operations
  searchRoutes(query: string): Promise<Route[]>;
  searchBuses(fromLocation: string, toLocation: string): Promise<Bus[]>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Route operations
  async getRoutes(): Promise<Route[]> {
    return await db.select().from(routes).orderBy(routes.routeNumber);
  }

  async getRoute(id: number): Promise<Route | undefined> {
    const [route] = await db.select().from(routes).where(eq(routes.id, id));
    return route;
  }

  async createRoute(route: InsertRoute): Promise<Route> {
    const [newRoute] = await db.insert(routes).values(route).returning();
    return newRoute;
  }

  async updateRoute(id: number, route: Partial<InsertRoute>): Promise<Route> {
    const [updatedRoute] = await db
      .update(routes)
      .set({ ...route, updatedAt: new Date() })
      .where(eq(routes.id, id))
      .returning();
    return updatedRoute;
  }

  async deleteRoute(id: number): Promise<boolean> {
    const result = await db.delete(routes).where(eq(routes.id, id));
    return result.rowCount > 0;
  }

  // Bus operations
  async getBuses(): Promise<Bus[]> {
    return await db.select().from(buses).orderBy(buses.busNumber);
  }

  async getBus(id: number): Promise<Bus | undefined> {
    const [bus] = await db.select().from(buses).where(eq(buses.id, id));
    return bus;
  }

  async getBusesByRoute(routeId: number): Promise<Bus[]> {
    return await db.select().from(buses).where(eq(buses.routeId, routeId));
  }

  async createBus(bus: InsertBus): Promise<Bus> {
    const [newBus] = await db.insert(buses).values(bus).returning();
    return newBus;
  }

  async updateBus(id: number, bus: Partial<InsertBus>): Promise<Bus> {
    const [updatedBus] = await db
      .update(buses)
      .set({ ...bus, updatedAt: new Date() })
      .where(eq(buses.id, id))
      .returning();
    return updatedBus;
  }

  async deleteBus(id: number): Promise<boolean> {
    const result = await db.delete(buses).where(eq(buses.id, id));
    return result.rowCount > 0;
  }

  async updateBusLocation(id: number, latitude: number, longitude: number): Promise<Bus> {
    const [updatedBus] = await db
      .update(buses)
      .set({
        currentLatitude: latitude.toString(),
        currentLongitude: longitude.toString(),
        lastLocationUpdate: new Date(),
      })
      .where(eq(buses.id, id))
      .returning();
    return updatedBus;
  }

  // Driver operations
  async getDrivers(): Promise<Driver[]> {
    return await db.select().from(drivers).orderBy(drivers.name);
  }

  async getDriver(id: number): Promise<Driver | undefined> {
    const [driver] = await db.select().from(drivers).where(eq(drivers.id, id));
    return driver;
  }

  async createDriver(driver: InsertDriver): Promise<Driver> {
    const [newDriver] = await db.insert(drivers).values(driver).returning();
    return newDriver;
  }

  async updateDriver(id: number, driver: Partial<InsertDriver>): Promise<Driver> {
    const [updatedDriver] = await db
      .update(drivers)
      .set({ ...driver, updatedAt: new Date() })
      .where(eq(drivers.id, id))
      .returning();
    return updatedDriver;
  }

  async deleteDriver(id: number): Promise<boolean> {
    const result = await db.delete(drivers).where(eq(drivers.id, id));
    return result.rowCount > 0;
  }

  // Ticket operations
  async getTickets(): Promise<Ticket[]> {
    return await db.select().from(tickets).orderBy(desc(tickets.createdAt));
  }

  async getTicketsByUser(userId: string): Promise<Ticket[]> {
    return await db.select().from(tickets).where(eq(tickets.userId, userId)).orderBy(desc(tickets.createdAt));
  }

  async getTicket(id: string): Promise<Ticket | undefined> {
    const [ticket] = await db.select().from(tickets).where(eq(tickets.id, id));
    return ticket;
  }

  async createTicket(ticket: InsertTicket): Promise<Ticket> {
    const [newTicket] = await db.insert(tickets).values(ticket).returning();
    return newTicket;
  }

  async updateTicket(id: string, ticket: Partial<InsertTicket>): Promise<Ticket> {
    const [updatedTicket] = await db
      .update(tickets)
      .set(ticket)
      .where(eq(tickets.id, id))
      .returning();
    return updatedTicket;
  }

  // Incident operations
  async getIncidents(): Promise<Incident[]> {
    return await db.select().from(incidents).orderBy(desc(incidents.createdAt));
  }

  async getIncident(id: string): Promise<Incident | undefined> {
    const [incident] = await db.select().from(incidents).where(eq(incidents.id, id));
    return incident;
  }

  async getIncidentsByStatus(status: string): Promise<Incident[]> {
    return await db.select().from(incidents).where(eq(incidents.status, status as any)).orderBy(desc(incidents.createdAt));
  }

  async createIncident(incident: InsertIncident): Promise<Incident> {
    const [newIncident] = await db.insert(incidents).values(incident).returning();
    return newIncident;
  }

  async updateIncident(id: string, incident: Partial<InsertIncident>): Promise<Incident> {
    const [updatedIncident] = await db
      .update(incidents)
      .set({ ...incident, updatedAt: new Date() })
      .where(eq(incidents.id, id))
      .returning();
    return updatedIncident;
  }

  // Community operations
  async getCommunityPosts(category?: string): Promise<CommunityPost[]> {
    const query = db.select().from(communityPosts);
    if (category) {
      return await query.where(eq(communityPosts.category, category)).orderBy(desc(communityPosts.createdAt));
    }
    return await query.orderBy(desc(communityPosts.createdAt));
  }

  async getCommunityPost(id: string): Promise<CommunityPost | undefined> {
    const [post] = await db.select().from(communityPosts).where(eq(communityPosts.id, id));
    return post;
  }

  async createCommunityPost(post: InsertCommunityPost): Promise<CommunityPost> {
    const [newPost] = await db.insert(communityPosts).values(post).returning();
    return newPost;
  }

  async updateCommunityPost(id: string, post: Partial<InsertCommunityPost>): Promise<CommunityPost> {
    const [updatedPost] = await db
      .update(communityPosts)
      .set({ ...post, updatedAt: new Date() })
      .where(eq(communityPosts.id, id))
      .returning();
    return updatedPost;
  }

  // Emergency contacts
  async getEmergencyContacts(userId: string): Promise<EmergencyContact[]> {
    return await db.select().from(emergencyContacts).where(eq(emergencyContacts.userId, userId)).orderBy(desc(emergencyContacts.isPrimary), emergencyContacts.name);
  }

  async createEmergencyContact(contact: InsertEmergencyContact): Promise<EmergencyContact> {
    const [newContact] = await db.insert(emergencyContacts).values(contact).returning();
    return newContact;
  }

  async updateEmergencyContact(id: number, contact: Partial<InsertEmergencyContact>): Promise<EmergencyContact> {
    const [updatedContact] = await db
      .update(emergencyContacts)
      .set(contact)
      .where(eq(emergencyContacts.id, id))
      .returning();
    return updatedContact;
  }

  async deleteEmergencyContact(id: number): Promise<boolean> {
    const result = await db.delete(emergencyContacts).where(eq(emergencyContacts.id, id));
    return result.rowCount > 0;
  }

  // SOS operations
  async getSosAlerts(): Promise<SosAlert[]> {
    return await db.select().from(sosAlerts).orderBy(desc(sosAlerts.createdAt));
  }

  async getActiveSosAlerts(): Promise<SosAlert[]> {
    return await db.select().from(sosAlerts).where(eq(sosAlerts.isActive, true)).orderBy(desc(sosAlerts.createdAt));
  }

  async createSosAlert(alert: InsertSosAlert): Promise<SosAlert> {
    const [newAlert] = await db.insert(sosAlerts).values(alert).returning();
    return newAlert;
  }

  async resolveSosAlert(id: string): Promise<SosAlert> {
    const [resolvedAlert] = await db
      .update(sosAlerts)
      .set({ isActive: false, resolvedAt: new Date() })
      .where(eq(sosAlerts.id, id))
      .returning();
    return resolvedAlert;
  }

  // Bus stops and safety
  async getBusStops(): Promise<BusStop[]> {
    return await db.select().from(busStops).orderBy(busStops.name);
  }

  async getBusStop(id: number): Promise<BusStop | undefined> {
    const [stop] = await db.select().from(busStops).where(eq(busStops.id, id));
    return stop;
  }

  async getSafetyRatings(busId?: number, stopId?: number): Promise<SafetyRating[]> {
    let query = db.select().from(safetyRatings);
    const conditions = [];
    
    if (busId) conditions.push(eq(safetyRatings.busId, busId));
    if (stopId) conditions.push(eq(safetyRatings.stopId, stopId));
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    return await query.orderBy(desc(safetyRatings.createdAt));
  }

  // Search operations
  async searchRoutes(query: string): Promise<Route[]> {
    return await db.select().from(routes).where(
      or(
        ilike(routes.routeNumber, `%${query}%`),
        ilike(routes.name, `%${query}%`),
        ilike(routes.origin, `%${query}%`),
        ilike(routes.destination, `%${query}%`)
      )
    );
  }

  async searchBuses(fromLocation: string, toLocation: string): Promise<Bus[]> {
    // This is a simplified search - in a real app, you'd join with routes and stops
    return await db.select().from(buses).where(eq(buses.status, 'active'));
  }
}

export const storage = new DatabaseStorage();
