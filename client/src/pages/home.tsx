import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import UserHeader from "@/components/layout/user-header";
import BusCard from "@/components/features/bus-card";
import SafetyPanel from "@/components/features/safety-panel";
import IncidentForm from "@/components/features/incident-form";
import TicketBooking from "@/components/features/ticket-booking";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery } from "@tanstack/react-query";

export default function Home() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("home");
  const [womenMode, setWomenMode] = useState(false);

  // Fetch user's tickets
  const { data: tickets = [] } = useQuery({
    queryKey: ["/api/tickets"],
  });

  // Fetch routes
  const { data: routes = [] } = useQuery({
    queryKey: ["/api/routes"],
  });

  // Fetch buses
  const { data: buses = [] } = useQuery({
    queryKey: ["/api/buses"],
  });

  // Fetch community posts
  const { data: communityPosts = [] } = useQuery({
    queryKey: ["/api/community"],
  });

  // Fetch emergency contacts
  const { data: emergencyContacts = [] } = useQuery({
    queryKey: ["/api/emergency-contacts"],
  });

  const toggleWomenMode = () => {
    setWomenMode(!womenMode);
  };

  return (
    <div className={`min-h-screen bg-background ${womenMode ? 'women-mode' : ''}`}>
      <UserHeader 
        user={user} 
        womenMode={womenMode} 
        onToggleWomenMode={toggleWomenMode}
      />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          {/* Tab Navigation */}
          <div className="bg-card border rounded-lg p-2">
            <TabsList className="grid grid-cols-4 lg:grid-cols-8 w-full">
              <TabsTrigger value="home" className="text-xs">
                <i className="fas fa-home mr-1"></i>
                <span className="hidden sm:inline">Home</span>
              </TabsTrigger>
              <TabsTrigger value="track" className="text-xs">
                <i className="fas fa-map-marker-alt mr-1"></i>
                <span className="hidden sm:inline">Track</span>
              </TabsTrigger>
              <TabsTrigger value="safety" className="text-xs">
                <i className="fas fa-shield-alt mr-1"></i>
                <span className="hidden sm:inline">Safety</span>
              </TabsTrigger>
              <TabsTrigger value="report" className="text-xs">
                <i className="fas fa-flag mr-1"></i>
                <span className="hidden sm:inline">Report</span>
              </TabsTrigger>
              <TabsTrigger value="community" className="text-xs">
                <i className="fas fa-users mr-1"></i>
                <span className="hidden sm:inline">Community</span>
              </TabsTrigger>
              <TabsTrigger value="planner" className="text-xs">
                <i className="fas fa-route mr-1"></i>
                <span className="hidden sm:inline">Planner</span>
              </TabsTrigger>
              <TabsTrigger value="booking" className="text-xs">
                <i className="fas fa-ticket-alt mr-1"></i>
                <span className="hidden sm:inline">Tickets</span>
              </TabsTrigger>
              <TabsTrigger value="about" className="text-xs">
                <i className="fas fa-info-circle mr-1"></i>
                <span className="hidden sm:inline">About</span>
              </TabsTrigger>
            </TabsList>
          </div>

          {/* Home Tab */}
          <TabsContent value="home" className="space-y-6">
            {/* Welcome Section */}
            <div className="bg-gradient-to-r from-primary to-blue-600 rounded-xl text-primary-foreground p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold mb-2">
                    Safe travels, {user?.firstName || 'User'}! 🚌
                  </h2>
                  <p className="text-primary-foreground/80 mb-4">
                    Your nearest safe bus: <strong>3 minutes away</strong>
                  </p>
                  <Button variant="secondary" size="lg" onClick={() => setActiveTab("track")}>
                    <i className="fas fa-map-marked-alt mr-2"></i>
                    Plan Safe Trip
                  </Button>
                </div>
                <div className="hidden md:block">
                  <div className="w-24 h-24 bg-primary-foreground/20 rounded-full flex items-center justify-center">
                    <i className="fas fa-bus text-4xl"></i>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Active Routes</p>
                      <p className="text-2xl font-bold">{routes.length}</p>
                    </div>
                    <i className="fas fa-route text-primary text-xl"></i>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Your Tickets</p>
                      <p className="text-2xl font-bold">{tickets.length}</p>
                    </div>
                    <i className="fas fa-ticket-alt text-secondary text-xl"></i>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Safety Score</p>
                      <p className="text-2xl font-bold text-green-600">4.8/5</p>
                    </div>
                    <i className="fas fa-shield-check text-green-500 text-xl"></i>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Women-Only Buses</p>
                      <p className="text-2xl font-bold text-purple-600">{buses.filter(b => b.isWomenOnly).length}</p>
                    </div>
                    <i className="fas fa-female text-purple-500 text-xl"></i>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Live Map and Quick Actions */}
              <div className="lg:col-span-2 space-y-6">
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>Live Map Overview</CardTitle>
                      <Button 
                        variant={womenMode ? "default" : "outline"} 
                        size="sm"
                        onClick={toggleWomenMode}
                      >
                        <i className={`fas fa-toggle-${womenMode ? 'on' : 'off'} mr-2`}></i>
                        Women Mode
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="bg-muted h-64 rounded-lg flex items-center justify-center relative overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-br from-blue-100 to-green-100"></div>
                      <div className="relative z-10 text-center">
                        <i className="fas fa-map text-4xl text-muted-foreground mb-2"></i>
                        <p className="text-muted-foreground">Interactive Map Loading...</p>
                        <p className="text-sm text-muted-foreground mt-1">Real-time bus locations & safe routes</p>
                      </div>
                      
                      {/* Mock Bus Markers */}
                      <div className="absolute top-4 left-4 bg-primary text-primary-foreground px-2 py-1 rounded text-xs flex items-center pulse-dot">
                        <i className="fas fa-bus mr-1"></i>Route 42A
                      </div>
                      <div className="absolute bottom-4 right-4 bg-purple-500 text-white px-2 py-1 rounded text-xs flex items-center pulse-dot">
                        <i className="fas fa-female mr-1"></i>Women Only
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                {/* Quick Actions Grid */}
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <Button 
                    variant="outline" 
                    className="h-20 flex-col space-y-2"
                    onClick={() => setActiveTab("track")}
                  >
                    <i className="fas fa-search text-xl text-primary"></i>
                    <span className="text-sm">Find Bus</span>
                  </Button>
                  
                  <Button 
                    variant="outline" 
                    className="h-20 flex-col space-y-2"
                    onClick={() => setActiveTab("booking")}
                  >
                    <i className="fas fa-ticket-alt text-xl text-secondary"></i>
                    <span className="text-sm">Book Ticket</span>
                  </Button>
                  
                  <Button 
                    variant="outline" 
                    className="h-20 flex-col space-y-2"
                    onClick={() => setActiveTab("safety")}
                  >
                    <i className="fas fa-shield-alt text-xl text-green-600"></i>
                    <span className="text-sm">Safety Center</span>
                  </Button>
                  
                  <Button 
                    variant="outline" 
                    className="h-20 flex-col space-y-2 bg-purple-50 border-purple-200"
                  >
                    <i className="fas fa-female text-xl text-purple-600"></i>
                    <span className="text-sm">Women Routes</span>
                  </Button>
                  
                  <Button 
                    variant="outline" 
                    className="h-20 flex-col space-y-2"
                    onClick={() => setActiveTab("report")}
                  >
                    <i className="fas fa-flag text-xl text-orange-600"></i>
                    <span className="text-sm">Report Issue</span>
                  </Button>
                  
                  <Button 
                    variant="outline" 
                    className="h-20 flex-col space-y-2"
                    onClick={() => setActiveTab("community")}
                  >
                    <i className="fas fa-users text-xl text-blue-600"></i>
                    <span className="text-sm">Community</span>
                  </Button>
                </div>
              </div>

              {/* Sidebar */}
              <div className="space-y-6">
                <SafetyPanel />
                
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <i className="fas fa-clock mr-2 text-primary"></i>
                      Recent Activity
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {tickets.slice(0, 3).map((ticket) => (
                      <div key={ticket.id} className="flex items-center space-x-3">
                        <i className="fas fa-ticket-alt text-secondary"></i>
                        <div>
                          <p className="font-medium text-sm">Ticket Booked</p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(ticket.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    ))}
                    
                    {tickets.length === 0 && (
                      <div className="text-center py-4">
                        <p className="text-sm text-muted-foreground">No recent activity</p>
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="mt-2"
                          onClick={() => setActiveTab("booking")}
                        >
                          Book Your First Ticket
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* Track Bus Tab */}
          <TabsContent value="track" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Real-Time Bus Tracking</CardTitle>
                <CardDescription>
                  Find and track buses with live location updates and safety ratings
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  <div>
                    <label className="block text-sm font-medium mb-2">From</label>
                    <Input placeholder="Enter pickup location" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">To</label>
                    <Input placeholder="Enter destination" />
                  </div>
                  <div className="flex items-end">
                    <Button className="w-full">
                      <i className="fas fa-search mr-2"></i>
                      Search Routes
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Bus Results */}
            <div className="space-y-4">
              {buses.slice(0, 3).map((bus) => (
                <BusCard 
                  key={bus.id} 
                  bus={bus} 
                  womenMode={womenMode}
                />
              ))}
              
              {buses.length === 0 && (
                <Card>
                  <CardContent className="text-center py-8">
                    <i className="fas fa-bus text-4xl text-muted-foreground mb-4"></i>
                    <p className="text-muted-foreground">No buses found. Try searching for a route.</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          {/* Safety Center Tab */}
          <TabsContent value="safety">
            <SafetyPanel />
          </TabsContent>

          {/* Report Incident Tab */}
          <TabsContent value="report">
            <IncidentForm />
          </TabsContent>

          {/* Community Tab */}
          <TabsContent value="community" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Community Discussions</CardTitle>
                <CardDescription>
                  Share experiences, safety tips, and help fellow travelers stay safe
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {communityPosts.slice(0, 5).map((post) => (
                    <div key={post.id} className="border-b pb-4 last:border-b-0">
                      <div className="flex items-start space-x-3">
                        <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                          <i className="fas fa-user text-primary-foreground text-sm"></i>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-1">
                            <span className="font-medium">{post.isAnonymous ? 'Anonymous' : 'Community Member'}</span>
                            <span className="text-xs text-muted-foreground">
                              {new Date(post.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          {post.title && <h4 className="font-medium mb-1">{post.title}</h4>}
                          <p className="text-sm text-muted-foreground">{post.content}</p>
                          <div className="flex items-center space-x-4 mt-2 text-xs text-muted-foreground">
                            <button className="hover:text-primary">
                              <i className="fas fa-thumbs-up mr-1"></i>{post.upvotes}
                            </button>
                            <button className="hover:text-primary">
                              <i className="fas fa-comment mr-1"></i>Reply
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  {communityPosts.length === 0 && (
                    <div className="text-center py-8">
                      <i className="fas fa-comments text-4xl text-muted-foreground mb-4"></i>
                      <p className="text-muted-foreground mb-4">No community posts yet</p>
                      <Button>
                        <i className="fas fa-plus mr-2"></i>
                        Create First Post
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Routes & Planner Tab */}
          <TabsContent value="planner">
            <Card>
              <CardHeader>
                <CardTitle>Smart Route Planner</CardTitle>
                <CardDescription>
                  Plan safe, efficient routes with real-time safety and crowd data
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <i className="fas fa-route text-4xl text-muted-foreground mb-4"></i>
                  <p className="text-muted-foreground">Route planning feature coming soon</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Book Ticket Tab */}
          <TabsContent value="booking">
            <TicketBooking />
          </TabsContent>

          {/* About & Resources Tab */}
          <TabsContent value="about">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>About TrackBus Safe</CardTitle>
                  <CardDescription>
                    A comprehensive safety-first public transportation platform
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-muted-foreground">
                    TrackBus Safe is designed with women's safety as the primary focus, providing real-time 
                    bus tracking, emergency features, and community-driven safety insights to make public 
                    transportation safer and more reliable for everyone.
                  </p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <h4 className="font-semibold flex items-center">
                        <i className="fas fa-shield-check mr-2 text-green-600"></i>
                        Safety Features
                      </h4>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        <li>• Emergency SOS alerts</li>
                        <li>• Live location sharing</li>
                        <li>• Safety ratings for routes</li>
                        <li>• Anonymous incident reporting</li>
                      </ul>
                    </div>
                    
                    <div className="space-y-2">
                      <h4 className="font-semibold flex items-center">
                        <i className="fas fa-bus mr-2 text-primary"></i>
                        Transportation Features
                      </h4>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        <li>• Real-time bus tracking</li>
                        <li>• QR code ticket booking</li>
                        <li>• Route optimization</li>
                        <li>• Women-only bus services</li>
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Emergency Resources</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Button variant="destructive" className="h-16 flex-col">
                      <i className="fas fa-phone text-xl mb-1"></i>
                      <span>Police: 112</span>
                    </Button>
                    
                    <Button variant="outline" className="h-16 flex-col border-pink-200 bg-pink-50">
                      <i className="fas fa-hands-helping text-xl mb-1 text-pink-600"></i>
                      <span className="text-pink-800">Women Helpline: 1091</span>
                    </Button>
                    
                    <Button variant="outline" className="h-16 flex-col">
                      <i className="fas fa-hospital text-xl mb-1 text-red-600"></i>
                      <span>Emergency: 108</span>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
