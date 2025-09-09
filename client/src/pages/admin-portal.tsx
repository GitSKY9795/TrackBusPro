import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import AdminSidebar from "@/components/layout/admin-sidebar";
import FleetManagement from "@/components/features/fleet-management";
import IssueManagement from "@/components/features/issue-management";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";

export default function AdminPortal() {
  const { toast } = useToast();
  const { user, isLoading, isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState("dashboard");

  // Redirect if not authenticated or not admin
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }

    if (!isLoading && user && !user.isAdmin) {
      toast({
        title: "Access Denied",
        description: "Admin privileges required to access this portal.",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/";
      }, 1000);
      return;
    }
  }, [isAuthenticated, isLoading, user, toast]);

  // Fetch admin dashboard data
  const { data: buses = [], isError: busesError, error: busesErrorObj } = useQuery({
    queryKey: ["/api/buses"],
    enabled: !!user?.isAdmin,
  });

  const { data: routes = [] } = useQuery({
    queryKey: ["/api/routes"],
    enabled: !!user?.isAdmin,
  });

  const { data: incidents = [], isError: incidentsError, error: incidentsErrorObj } = useQuery({
    queryKey: ["/api/incidents"],
    enabled: !!user?.isAdmin,
  });

  const { data: sosAlerts = [] } = useQuery({
    queryKey: ["/api/sos-alerts"],
    enabled: !!user?.isAdmin,
  });

  // Handle unauthorized errors
  useEffect(() => {
    if (busesError && isUnauthorizedError(busesErrorObj as Error)) {
      toast({
        title: "Session Expired",
        description: "Please log in again to continue.",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [busesError, busesErrorObj, toast]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-16 h-16 bg-destructive rounded-lg mx-auto mb-4 flex items-center justify-center animate-pulse">
            <i className="fas fa-shield-alt text-2xl text-destructive-foreground"></i>
          </div>
          <p className="text-muted-foreground">Loading Admin Portal...</p>
        </div>
      </div>
    );
  }

  if (!user?.isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="w-full max-w-md mx-4">
          <CardContent className="pt-6 text-center">
            <i className="fas fa-lock text-4xl text-destructive mb-4"></i>
            <h1 className="text-2xl font-bold text-foreground mb-2">Access Denied</h1>
            <p className="text-muted-foreground">
              Admin privileges are required to access this portal.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const activeSosAlerts = sosAlerts.filter((alert: any) => alert.isActive);
  const pendingIncidents = incidents.filter((incident: any) => incident.status === 'pending');
  const activeBuses = buses.filter((bus: any) => bus.status === 'active');
  const totalSafetyScore = routes.length > 0 ? (routes.reduce((acc: number, route: any) => acc + parseFloat(route.safetyRating || '0'), 0) / routes.length).toFixed(1) : '0.0';

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Admin Header */}
      <header className="bg-card border-b shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-destructive rounded-lg flex items-center justify-center">
                <i className="fas fa-shield-alt text-destructive-foreground"></i>
              </div>
              <div>
                <h1 className="text-lg font-bold text-foreground">TrackBus Safe</h1>
                <p className="text-xs text-muted-foreground">Admin Portal</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              {/* Emergency Alerts */}
              {activeSosAlerts.length > 0 && (
                <Button variant="destructive" size="sm" className="animate-pulse">
                  <i className="fas fa-exclamation-triangle mr-2"></i>
                  {activeSosAlerts.length} SOS Alert{activeSosAlerts.length > 1 ? 's' : ''}
                </Button>
              )}
              
              <div className="text-sm">
                <span className="text-muted-foreground">Logged in as:</span>
                <span className="font-medium ml-1">{user.firstName || user.email}</span>
              </div>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => window.location.href = "/api/logout"}
                data-testid="button-logout"
              >
                <i className="fas fa-sign-out-alt"></i>
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        <AdminSidebar activeTab={activeTab} onTabChange={setActiveTab} />
        
        {/* Main Content */}
        <main className="flex-1 p-6">
          {activeTab === "dashboard" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-foreground mb-2">Admin Dashboard</h2>
                <p className="text-muted-foreground">Monitor system performance and manage operations</p>
              </div>

              {/* Key Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Total Buses</p>
                        <p className="text-3xl font-bold text-foreground">{buses.length}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {activeBuses.length} active
                        </p>
                      </div>
                      <i className="fas fa-bus text-primary text-2xl"></i>
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Active Issues</p>
                        <p className="text-3xl font-bold text-destructive">{pendingIncidents.length}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {incidents.length} total reports
                        </p>
                      </div>
                      <i className="fas fa-exclamation-triangle text-destructive text-2xl"></i>
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Safety Score</p>
                        <p className="text-3xl font-bold text-secondary">{totalSafetyScore}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          System-wide average
                        </p>
                      </div>
                      <i className="fas fa-shield-check text-secondary text-2xl"></i>
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">SOS Alerts</p>
                        <p className="text-3xl font-bold text-amber-600">{activeSosAlerts.length}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Active emergencies
                        </p>
                      </div>
                      <i className="fas fa-exclamation-circle text-amber-600 text-2xl"></i>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Priority Alerts */}
              {(pendingIncidents.length > 0 || activeSosAlerts.length > 0) && (
                <Card className="border-amber-200 bg-amber-50 dark:bg-amber-900/20">
                  <CardHeader>
                    <CardTitle className="text-amber-800 dark:text-amber-200 flex items-center">
                      <i className="fas fa-bell mr-2"></i>
                      Priority Alerts
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 text-sm">
                      {activeSosAlerts.length > 0 && (
                        <div className="flex items-center justify-between p-2 bg-destructive/10 rounded">
                          <span className="text-destructive font-medium">
                            <i className="fas fa-exclamation-triangle mr-2"></i>
                            {activeSosAlerts.length} active SOS alert{activeSosAlerts.length > 1 ? 's' : ''} require immediate attention
                          </span>
                          <Button 
                            size="sm" 
                            variant="destructive"
                            onClick={() => setActiveTab("issues")}
                          >
                            View Details
                          </Button>
                        </div>
                      )}
                      
                      {pendingIncidents.length > 0 && (
                        <div className="flex items-center justify-between p-2 bg-amber-100 dark:bg-amber-900/30 rounded">
                          <span className="text-amber-800 dark:text-amber-200">
                            <i className="fas fa-flag mr-2"></i>
                            {pendingIncidents.length} new incident report{pendingIncidents.length > 1 ? 's' : ''} pending review
                          </span>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => setActiveTab("issues")}
                          >
                            Review
                          </Button>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Recent Activity */}
              <Card>
                <CardHeader>
                  <CardTitle>Recent Activity</CardTitle>
                  <CardDescription>Latest system events and administrative actions</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {incidents.slice(0, 5).map((incident: any) => (
                      <div key={incident.id} className="flex items-center space-x-4 p-3 rounded-lg bg-muted/50">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          incident.severity === 'high' ? 'bg-destructive/20 text-destructive' :
                          incident.severity === 'medium' ? 'bg-amber-100 text-amber-600' :
                          'bg-muted text-muted-foreground'
                        }`}>
                          <i className="fas fa-flag text-sm"></i>
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-sm">{incident.title}</p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(incident.createdAt).toLocaleDateString()} • 
                            Status: {incident.status} • 
                            Severity: {incident.severity}
                          </p>
                        </div>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => setActiveTab("issues")}
                        >
                          View
                        </Button>
                      </div>
                    ))}
                    
                    {incidents.length === 0 && (
                      <div className="text-center py-8">
                        <i className="fas fa-clipboard-list text-4xl text-muted-foreground mb-4"></i>
                        <p className="text-muted-foreground">No recent incidents to display</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "fleet" && <FleetManagement />}
          {activeTab === "issues" && <IssueManagement />}
          
          {activeTab === "analytics" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-foreground mb-2">Analytics & Reports</h2>
                <p className="text-muted-foreground">System performance metrics and insights</p>
              </div>
              <Card>
                <CardContent className="p-8 text-center">
                  <i className="fas fa-chart-bar text-4xl text-muted-foreground mb-4"></i>
                  <p className="text-muted-foreground">Analytics dashboard coming soon</p>
                </CardContent>
              </Card>
            </div>
          )}
          
          {activeTab === "users" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-foreground mb-2">User Management</h2>
                <p className="text-muted-foreground">Manage user accounts and permissions</p>
              </div>
              <Card>
                <CardContent className="p-8 text-center">
                  <i className="fas fa-users text-4xl text-muted-foreground mb-4"></i>
                  <p className="text-muted-foreground">User management interface coming soon</p>
                </CardContent>
              </Card>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
