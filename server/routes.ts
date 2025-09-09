import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { z } from "zod";
import { insertBusSchema, insertRouteSchema, insertDriverSchema, insertTicketSchema, insertIncidentSchema, insertCommunityPostSchema, insertEmergencyContactSchema, insertSosAlertSchema } from "@shared/schema";
import QRCode from "qrcode";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Helper function to validate request body
  const validateBody = (schema: z.ZodSchema) => (req: any, res: any, next: any) => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (error) {
      res.status(400).json({ message: "Invalid request body", errors: error });
    }
  };

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Route management (Admin only)
  app.get("/api/routes", async (req, res) => {
    try {
      const routes = await storage.getRoutes();
      res.json(routes);
    } catch (error) {
      console.error("Error fetching routes:", error);
      res.status(500).json({ message: "Failed to fetch routes" });
    }
  });

  app.post("/api/routes", isAuthenticated, validateBody(insertRouteSchema), async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user?.isAdmin) {
        return res.status(403).json({ message: "Admin access required" });
      }

      const route = await storage.createRoute(req.body);
      res.status(201).json(route);
    } catch (error) {
      console.error("Error creating route:", error);
      res.status(500).json({ message: "Failed to create route" });
    }
  });

  app.put("/api/routes/:id", isAuthenticated, validateBody(insertRouteSchema.partial()), async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user?.isAdmin) {
        return res.status(403).json({ message: "Admin access required" });
      }

      const routeId = parseInt(req.params.id);
      const route = await storage.updateRoute(routeId, req.body);
      res.json(route);
    } catch (error) {
      console.error("Error updating route:", error);
      res.status(500).json({ message: "Failed to update route" });
    }
  });

  app.delete("/api/routes/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user?.isAdmin) {
        return res.status(403).json({ message: "Admin access required" });
      }

      const routeId = parseInt(req.params.id);
      const success = await storage.deleteRoute(routeId);
      res.json({ success });
    } catch (error) {
      console.error("Error deleting route:", error);
      res.status(500).json({ message: "Failed to delete route" });
    }
  });

  // Bus management (Admin only)
  app.get("/api/buses", async (req, res) => {
    try {
      const buses = await storage.getBuses();
      res.json(buses);
    } catch (error) {
      console.error("Error fetching buses:", error);
      res.status(500).json({ message: "Failed to fetch buses" });
    }
  });

  app.post("/api/buses", isAuthenticated, validateBody(insertBusSchema), async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user?.isAdmin) {
        return res.status(403).json({ message: "Admin access required" });
      }

      const bus = await storage.createBus(req.body);
      res.status(201).json(bus);
    } catch (error) {
      console.error("Error creating bus:", error);
      res.status(500).json({ message: "Failed to create bus" });
    }
  });

  app.put("/api/buses/:id", isAuthenticated, validateBody(insertBusSchema.partial()), async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user?.isAdmin) {
        return res.status(403).json({ message: "Admin access required" });
      }

      const busId = parseInt(req.params.id);
      const bus = await storage.updateBus(busId, req.body);
      res.json(bus);
    } catch (error) {
      console.error("Error updating bus:", error);
      res.status(500).json({ message: "Failed to update bus" });
    }
  });

  app.delete("/api/buses/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user?.isAdmin) {
        return res.status(403).json({ message: "Admin access required" });
      }

      const busId = parseInt(req.params.id);
      const success = await storage.deleteBus(busId);
      res.json({ success });
    } catch (error) {
      console.error("Error deleting bus:", error);
      res.status(500).json({ message: "Failed to delete bus" });
    }
  });

  // Driver management (Admin only)
  app.get("/api/drivers", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user?.isAdmin) {
        return res.status(403).json({ message: "Admin access required" });
      }

      const drivers = await storage.getDrivers();
      res.json(drivers);
    } catch (error) {
      console.error("Error fetching drivers:", error);
      res.status(500).json({ message: "Failed to fetch drivers" });
    }
  });

  app.post("/api/drivers", isAuthenticated, validateBody(insertDriverSchema), async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user?.isAdmin) {
        return res.status(403).json({ message: "Admin access required" });
      }

      const driver = await storage.createDriver(req.body);
      res.status(201).json(driver);
    } catch (error) {
      console.error("Error creating driver:", error);
      res.status(500).json({ message: "Failed to create driver" });
    }
  });

  // Ticket booking
  app.get("/api/tickets", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const tickets = await storage.getTicketsByUser(userId);
      res.json(tickets);
    } catch (error) {
      console.error("Error fetching tickets:", error);
      res.status(500).json({ message: "Failed to fetch tickets" });
    }
  });

  app.post("/api/tickets", isAuthenticated, validateBody(insertTicketSchema), async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const ticketData = { ...req.body, userId };
      
      // Generate QR code
      const qrData = JSON.stringify({
        ticketId: ticketData.id,
        userId: ticketData.userId,
        busId: ticketData.busId,
        travelDate: ticketData.travelDate,
      });
      
      const qrCode = await QRCode.toDataURL(qrData);
      ticketData.qrCode = qrCode;

      const ticket = await storage.createTicket(ticketData);
      res.status(201).json(ticket);
    } catch (error) {
      console.error("Error creating ticket:", error);
      res.status(500).json({ message: "Failed to create ticket" });
    }
  });

  app.get("/api/tickets/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const ticketId = req.params.id;
      
      const ticket = await storage.getTicket(ticketId);
      if (!ticket) {
        return res.status(404).json({ message: "Ticket not found" });
      }

      // Ensure user owns this ticket or is admin
      const user = await storage.getUser(userId);
      if (ticket.userId !== userId && !user?.isAdmin) {
        return res.status(403).json({ message: "Access denied" });
      }

      res.json(ticket);
    } catch (error) {
      console.error("Error fetching ticket:", error);
      res.status(500).json({ message: "Failed to fetch ticket" });
    }
  });

  // Incident reporting
  app.get("/api/incidents", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      let incidents;
      if (user?.isAdmin) {
        incidents = await storage.getIncidents();
      } else {
        // Users can only see their own reports
        incidents = await storage.getIncidents();
        incidents = incidents.filter(incident => incident.reporterId === userId);
      }
      
      res.json(incidents);
    } catch (error) {
      console.error("Error fetching incidents:", error);
      res.status(500).json({ message: "Failed to fetch incidents" });
    }
  });

  app.post("/api/incidents", isAuthenticated, validateBody(insertIncidentSchema), async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const incidentData = { ...req.body };
      
      if (!incidentData.isAnonymous) {
        incidentData.reporterId = userId;
      }

      const incident = await storage.createIncident(incidentData);
      res.status(201).json(incident);
    } catch (error) {
      console.error("Error creating incident:", error);
      res.status(500).json({ message: "Failed to create incident" });
    }
  });

  app.put("/api/incidents/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user?.isAdmin) {
        return res.status(403).json({ message: "Admin access required" });
      }

      const incidentId = req.params.id;
      const incident = await storage.updateIncident(incidentId, req.body);
      res.json(incident);
    } catch (error) {
      console.error("Error updating incident:", error);
      res.status(500).json({ message: "Failed to update incident" });
    }
  });

  // Community posts
  app.get("/api/community", async (req, res) => {
    try {
      const category = req.query.category as string;
      const posts = await storage.getCommunityPosts(category);
      res.json(posts);
    } catch (error) {
      console.error("Error fetching community posts:", error);
      res.status(500).json({ message: "Failed to fetch community posts" });
    }
  });

  app.post("/api/community", isAuthenticated, validateBody(insertCommunityPostSchema), async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const postData = { ...req.body };
      
      if (!postData.isAnonymous) {
        postData.authorId = userId;
      }

      const post = await storage.createCommunityPost(postData);
      res.status(201).json(post);
    } catch (error) {
      console.error("Error creating community post:", error);
      res.status(500).json({ message: "Failed to create community post" });
    }
  });

  // Emergency contacts
  app.get("/api/emergency-contacts", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const contacts = await storage.getEmergencyContacts(userId);
      res.json(contacts);
    } catch (error) {
      console.error("Error fetching emergency contacts:", error);
      res.status(500).json({ message: "Failed to fetch emergency contacts" });
    }
  });

  app.post("/api/emergency-contacts", isAuthenticated, validateBody(insertEmergencyContactSchema), async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const contactData = { ...req.body, userId };

      const contact = await storage.createEmergencyContact(contactData);
      res.status(201).json(contact);
    } catch (error) {
      console.error("Error creating emergency contact:", error);
      res.status(500).json({ message: "Failed to create emergency contact" });
    }
  });

  // SOS alerts
  app.get("/api/sos-alerts", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      let alerts;
      if (user?.isAdmin) {
        alerts = await storage.getActiveSosAlerts();
      } else {
        alerts = await storage.getSosAlerts();
        alerts = alerts.filter(alert => alert.userId === userId);
      }
      
      res.json(alerts);
    } catch (error) {
      console.error("Error fetching SOS alerts:", error);
      res.status(500).json({ message: "Failed to fetch SOS alerts" });
    }
  });

  app.post("/api/sos-alerts", isAuthenticated, validateBody(insertSosAlertSchema), async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const alertData = { ...req.body, userId };

      const alert = await storage.createSosAlert(alertData);
      
      // Broadcast SOS alert via WebSocket
      wss.clients.forEach(client => {
        if (client.readyState === WebSocket.OPEN) {
          client.send(JSON.stringify({
            type: 'sos_alert',
            data: alert
          }));
        }
      });

      res.status(201).json(alert);
    } catch (error) {
      console.error("Error creating SOS alert:", error);
      res.status(500).json({ message: "Failed to create SOS alert" });
    }
  });

  app.put("/api/sos-alerts/:id/resolve", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user?.isAdmin) {
        return res.status(403).json({ message: "Admin access required" });
      }

      const alertId = req.params.id;
      const alert = await storage.resolveSosAlert(alertId);
      res.json(alert);
    } catch (error) {
      console.error("Error resolving SOS alert:", error);
      res.status(500).json({ message: "Failed to resolve SOS alert" });
    }
  });

  // Bus stops and safety ratings
  app.get("/api/bus-stops", async (req, res) => {
    try {
      const stops = await storage.getBusStops();
      res.json(stops);
    } catch (error) {
      console.error("Error fetching bus stops:", error);
      res.status(500).json({ message: "Failed to fetch bus stops" });
    }
  });

  app.get("/api/safety-ratings", async (req, res) => {
    try {
      const busId = req.query.busId ? parseInt(req.query.busId as string) : undefined;
      const stopId = req.query.stopId ? parseInt(req.query.stopId as string) : undefined;
      
      const ratings = await storage.getSafetyRatings(busId, stopId);
      res.json(ratings);
    } catch (error) {
      console.error("Error fetching safety ratings:", error);
      res.status(500).json({ message: "Failed to fetch safety ratings" });
    }
  });

  // Search endpoints
  app.get("/api/search/routes", async (req, res) => {
    try {
      const query = req.query.q as string;
      if (!query) {
        return res.status(400).json({ message: "Query parameter 'q' is required" });
      }

      const routes = await storage.searchRoutes(query);
      res.json(routes);
    } catch (error) {
      console.error("Error searching routes:", error);
      res.status(500).json({ message: "Failed to search routes" });
    }
  });

  app.get("/api/search/buses", async (req, res) => {
    try {
      const from = req.query.from as string;
      const to = req.query.to as string;
      
      if (!from || !to) {
        return res.status(400).json({ message: "Parameters 'from' and 'to' are required" });
      }

      const buses = await storage.searchBuses(from, to);
      res.json(buses);
    } catch (error) {
      console.error("Error searching buses:", error);
      res.status(500).json({ message: "Failed to search buses" });
    }
  });

  const httpServer = createServer(app);

  // WebSocket server for real-time features
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  wss.on('connection', (ws) => {
    console.log('Client connected to WebSocket');

    ws.on('message', async (message) => {
      try {
        const data = JSON.parse(message.toString());
        
        // Handle different message types
        switch (data.type) {
          case 'location_update':
            if (data.busId && data.latitude && data.longitude) {
              await storage.updateBusLocation(data.busId, data.latitude, data.longitude);
              
              // Broadcast location update to all clients
              wss.clients.forEach(client => {
                if (client !== ws && client.readyState === WebSocket.OPEN) {
                  client.send(JSON.stringify({
                    type: 'bus_location_update',
                    data: {
                      busId: data.busId,
                      latitude: data.latitude,
                      longitude: data.longitude,
                      timestamp: new Date().toISOString()
                    }
                  }));
                }
              });
            }
            break;

          case 'subscribe_to_route':
            // Handle route subscription for real-time updates
            ws.send(JSON.stringify({
              type: 'subscription_confirmed',
              data: { routeId: data.routeId }
            }));
            break;
        }
      } catch (error) {
        console.error('WebSocket message error:', error);
        ws.send(JSON.stringify({
          type: 'error',
          message: 'Invalid message format'
        }));
      }
    });

    ws.on('close', () => {
      console.log('Client disconnected from WebSocket');
    });

    // Send initial connection success message
    ws.send(JSON.stringify({
      type: 'connected',
      message: 'WebSocket connection established'
    }));
  });

  return httpServer;
}
