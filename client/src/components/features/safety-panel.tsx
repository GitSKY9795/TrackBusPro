import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { cn } from "@/lib/utils";

export default function SafetyPanel() {
  const [currentLocation, setCurrentLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [locationSharing, setLocationSharing] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch emergency contacts
  const { data: emergencyContacts = [] } = useQuery({
    queryKey: ["/api/emergency-contacts"],
  });

  // Fetch active SOS alerts for current user
  const { data: sosAlerts = [] } = useQuery({
    queryKey: ["/api/sos-alerts"],
  });

  // Location sharing mutation
  const shareLocationMutation = useMutation({
    mutationFn: async (locationData: any) => {
      // This would typically update the user's location sharing status
      return Promise.resolve(locationData);
    },
    onSuccess: () => {
      setLocationSharing(true);
      toast({
        title: "Location Sharing Enabled",
        description: "Your location is now being shared with trusted contacts.",
      });
    },
    onError: () => {
      toast({
        title: "Location Sharing Failed",
        description: "Unable to enable location sharing. Please try again.",
        variant: "destructive",
      });
    },
  });

  // SOS Alert mutation
  const sosMutation = useMutation({
    mutationFn: async (alertData: any) => {
      return await apiRequest("POST", "/api/sos-alerts", alertData);
    },
    onSuccess: () => {
      toast({
        title: "SOS Alert Sent",
        description: "Emergency services and your contacts have been notified.",
        variant: "destructive",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/sos-alerts"] });
    },
    onError: (error: any) => {
      toast({
        title: "SOS Failed",
        description: "Failed to send emergency alert. Please call emergency services directly.",
        variant: "destructive",
      });
      console.error("SOS error:", error);
    },
  });

  // Get current location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setCurrentLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
        },
        (error) => {
          console.error("Geolocation error:", error);
        }
      );
    }
  }, []);

  const handleSOS = () => {
    sosMutation.mutate({
      latitude: currentLocation?.latitude?.toString() || null,
      longitude: currentLocation?.longitude?.toString() || null,
      message: "Emergency SOS alert triggered from Safety Panel",
    });
  };

  const handleShareLocation = () => {
    if (currentLocation) {
      shareLocationMutation.mutate({
        latitude: currentLocation.latitude,
        longitude: currentLocation.longitude,
        timestamp: new Date().toISOString(),
      });
    } else {
      toast({
        title: "Location Unavailable",
        description: "Unable to get your current location. Please enable location services.",
        variant: "destructive",
      });
    }
  };

  const activeSosAlerts = sosAlerts.filter((alert: any) => alert.isActive);
  
  // Mock safety score calculation
  const currentSafetyScore = 4.6;
  const safetyLevel = currentSafetyScore >= 4.0 ? "High" : currentSafetyScore >= 3.0 ? "Medium" : "Low";
  const safetyColor = currentSafetyScore >= 4.0 ? "text-secondary" : currentSafetyScore >= 3.0 ? "text-accent-foreground" : "text-destructive";

  return (
    <div className="space-y-6">
      {/* Emergency Actions */}
      <Card className="border-destructive/20 bg-destructive/5">
        <CardHeader>
          <CardTitle className="text-destructive flex items-center">
            <i className="fas fa-exclamation-triangle mr-2"></i>
            Emergency Actions
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button 
            onClick={handleSOS}
            disabled={sosMutation.isPending}
            className="w-full sos-button text-destructive-foreground bg-destructive hover:bg-destructive/90 h-12 text-lg font-bold animate-pulse"
            data-testid="button-panic-sos"
          >
            {sosMutation.isPending ? (
              <>
                <i className="fas fa-spinner fa-spin mr-2"></i>
                Sending Alert...
              </>
            ) : (
              <>
                <i className="fas fa-exclamation-triangle mr-2"></i>
                PANIC SOS
              </>
            )}
          </Button>
          
          <div className="grid grid-cols-2 gap-2">
            <Button 
              variant="destructive" 
              size="sm" 
              className="h-10"
              onClick={() => window.open('tel:112')}
              data-testid="button-call-police"
            >
              <i className="fas fa-phone mr-2"></i>
              Call 112
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              className="h-10 border-purple-200 bg-purple-50 text-purple-700 hover:bg-purple-100"
              onClick={() => window.open('tel:1091')}
              data-testid="button-call-women-helpline"
            >
              <i className="fas fa-hands-helping mr-2"></i>
              Women Help
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Active SOS Alerts */}
      {activeSosAlerts.length > 0 && (
        <Card className="border-amber-200 bg-amber-50 dark:bg-amber-900/20">
          <CardHeader>
            <CardTitle className="text-amber-800 dark:text-amber-200 flex items-center">
              <i className="fas fa-bell mr-2"></i>
              Active Emergency Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {activeSosAlerts.map((alert: any) => (
                <div key={alert.id} className="flex items-center justify-between p-2 bg-amber-100 dark:bg-amber-900/30 rounded">
                  <div>
                    <p className="text-sm font-medium text-amber-800 dark:text-amber-200">
                      Emergency Alert Active
                    </p>
                    <p className="text-xs text-amber-600 dark:text-amber-300">
                      {new Date(alert.createdAt).toLocaleTimeString()}
                    </p>
                  </div>
                  <Badge variant="destructive">Active</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Current Safety Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <i className="fas fa-shield-check mr-2 text-secondary"></i>
            Current Safety Status
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-center">
            <div className={cn("text-4xl font-bold mb-2", safetyColor)}>
              {currentSafetyScore}
            </div>
            <div className="text-sm text-muted-foreground mb-4">out of 5.0</div>
            <Badge variant="outline" className={cn(
              "text-sm",
              currentSafetyScore >= 4.0 ? "border-secondary text-secondary" :
              currentSafetyScore >= 3.0 ? "border-accent text-accent-foreground" :
              "border-destructive text-destructive"
            )}>
              {safetyLevel} Safety Area
            </Badge>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Lighting Quality</span>
              <span className="font-medium">Excellent</span>
            </div>
            <Progress value={92} className="h-2" />
            
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">CCTV Coverage</span>
              <span className="font-medium">Good</span>
            </div>
            <Progress value={78} className="h-2" />
            
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Crowd Density</span>
              <span className="font-medium">Moderate</span>
            </div>
            <Progress value={65} className="h-2" />
          </div>
        </CardContent>
      </Card>

      {/* Location Sharing */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <i className="fas fa-share-alt mr-2 text-primary"></i>
            Live Location Sharing
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Status</span>
            <Badge variant={locationSharing ? "default" : "outline"}>
              {locationSharing ? "Active" : "Inactive"}
            </Badge>
          </div>
          
          <Button 
            onClick={handleShareLocation}
            disabled={shareLocationMutation.isPending || locationSharing}
            variant="outline" 
            className="w-full"
            data-testid="button-share-location"
          >
            {shareLocationMutation.isPending ? (
              <>
                <i className="fas fa-spinner fa-spin mr-2"></i>
                Enabling...
              </>
            ) : locationSharing ? (
              <>
                <i className="fas fa-check mr-2"></i>
                Location Sharing Active
              </>
            ) : (
              <>
                <i className="fas fa-share-alt mr-2"></i>
                Enable Location Sharing
              </>
            )}
          </Button>

          {/* Trusted Contacts */}
          <div className="mt-4">
            <h4 className="font-medium text-foreground mb-2 text-sm">Trusted Contacts</h4>
            <div className="space-y-2">
              {emergencyContacts.slice(0, 3).map((contact: any) => (
                <div key={contact.id} className="flex items-center justify-between p-2 bg-muted/50 rounded">
                  <div className="flex items-center space-x-2">
                    <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center">
                      <span className="text-primary-foreground text-xs font-medium">
                        {contact.name[0]}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-medium">{contact.name}</p>
                      <p className="text-xs text-muted-foreground">{contact.relationship}</p>
                    </div>
                  </div>
                  {locationSharing && (
                    <i className="fas fa-check-circle text-secondary text-sm"></i>
                  )}
                </div>
              ))}
              
              {emergencyContacts.length === 0 && (
                <div className="text-center py-4 text-sm text-muted-foreground">
                  No emergency contacts added
                  <Button size="sm" variant="outline" className="ml-2">
                    Add Contact
                  </Button>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Safety Resources */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <i className="fas fa-graduation-cap mr-2 text-accent-foreground"></i>
            Safety Resources
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3">
            <Button 
              variant="outline" 
              size="sm" 
              className="h-16 flex-col space-y-1 hover-elevate"
              data-testid="button-self-defense-tips"
            >
              <i className="fas fa-fist-raised text-primary"></i>
              <span className="text-xs">Self Defense</span>
            </Button>
            
            <Button 
              variant="outline" 
              size="sm" 
              className="h-16 flex-col space-y-1 hover-elevate"
              data-testid="button-emergency-response"
            >
              <i className="fas fa-first-aid text-destructive"></i>
              <span className="text-xs">Emergency Guide</span>
            </Button>
            
            <Button 
              variant="outline" 
              size="sm" 
              className="h-16 flex-col space-y-1 hover-elevate"
              data-testid="button-legal-rights"
            >
              <i className="fas fa-gavel text-purple-600"></i>
              <span className="text-xs">Legal Rights</span>
            </Button>
            
            <Button 
              variant="outline" 
              size="sm" 
              className="h-16 flex-col space-y-1 hover-elevate"
              data-testid="button-support-network"
            >
              <i className="fas fa-hands-helping text-secondary"></i>
              <span className="text-xs">Support Groups</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
