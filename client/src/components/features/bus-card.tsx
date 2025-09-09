import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import type { Bus } from "@shared/schema";

interface BusCardProps {
  bus: Bus & {
    route?: any;
    driver?: any;
  };
  womenMode?: boolean;
  className?: string;
  onSelect?: (busId: number) => void;
  onTrack?: (busId: number) => void;
}

export default function BusCard({ bus, womenMode, className, onSelect, onTrack }: BusCardProps) {
  const getSafetyColor = (rating: string | null) => {
    if (!rating) return "bg-muted";
    const score = parseFloat(rating);
    if (score >= 4.0) return "bg-secondary";
    if (score >= 3.0) return "bg-accent";
    return "bg-destructive";
  };

  const getSafetyLabel = (rating: string | null) => {
    if (!rating) return "Unrated";
    const score = parseFloat(rating);
    if (score >= 4.5) return "Excellent";
    if (score >= 4.0) return "High";
    if (score >= 3.0) return "Medium";
    return "Low";
  };

  const getOccupancyColor = (capacity: number | null, currentOccupancy = 0.6) => {
    if (currentOccupancy < 0.5) return "text-secondary";
    if (currentOccupancy < 0.8) return "text-accent-foreground";
    return "text-destructive";
  };

  // Mock ETA calculation
  const getETA = () => {
    return Math.floor(Math.random() * 15) + 2; // 2-16 minutes
  };

  return (
    <Card 
      className={cn(
        "hover-elevate transition-all duration-200",
        bus.isWomenOnly && "border-purple-200 bg-purple-50/30 dark:bg-purple-900/10",
        womenMode && bus.isWomenOnly && "ring-2 ring-purple-300",
        className
      )}
      data-testid={`bus-card-${bus.id}`}
    >
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-4">
            <div className={cn(
              "w-12 h-12 rounded-lg flex items-center justify-center",
              bus.isWomenOnly ? "bg-purple-100 dark:bg-purple-900/30" : "bg-primary/10"
            )}>
              <i className={cn(
                "fas fa-bus text-xl",
                bus.isWomenOnly ? "text-purple-600" : "text-primary"
              )}></i>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-foreground flex items-center">
                {bus.busNumber}
                {bus.isWomenOnly && (
                  <Badge variant="secondary" className="ml-2 bg-purple-100 text-purple-800">
                    <i className="fas fa-female mr-1"></i>Women Only
                  </Badge>
                )}
              </h3>
              <p className="text-sm text-muted-foreground">
                {bus.route?.name || `Route ${bus.route?.routeNumber || 'Unknown'}`}
              </p>
              <p className="text-xs text-muted-foreground">
                {bus.model} • {bus.capacity} seats
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-secondary">{getETA()} min</p>
            <p className="text-xs text-muted-foreground">ETA</p>
          </div>
        </div>

        {/* Driver Information */}
        {bus.driver && (
          <div className="bg-muted/50 rounded-lg p-4 mb-4">
            <h4 className="font-medium text-foreground mb-2 flex items-center">
              <i className="fas fa-user-tie mr-2 text-primary"></i>
              Driver Information
            </h4>
            <div className="flex items-center space-x-3">
              <Avatar className="w-10 h-10">
                <AvatarImage src={bus.driver.profileImageUrl} alt={bus.driver.name} />
                <AvatarFallback className="bg-primary text-primary-foreground text-sm">
                  {bus.driver.name.split(' ').map((n: string) => n[0]).join('')}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <p className="font-medium text-sm text-foreground">{bus.driver.name}</p>
                <p className="text-xs text-muted-foreground">
                  {bus.driver.experience} years experience
                </p>
                <div className="flex items-center mt-1">
                  <div className="flex text-yellow-400 text-xs">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <i 
                        key={star}
                        className={`fas fa-star ${
                          star <= Math.floor(parseFloat(bus.driver.rating || '0')) 
                            ? 'text-yellow-400' 
                            : 'text-muted'
                        }`}
                      ></i>
                    ))}
                  </div>
                  <span className="text-xs text-muted-foreground ml-2">
                    {bus.driver.rating || '0.0'}/5.0
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Bus Features and Safety */}
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div className="text-center p-3 bg-muted/30 rounded-lg">
            <div className="flex items-center justify-center mb-1">
              <div className={cn(
                "w-3 h-3 rounded-full mr-2",
                getSafetyColor(bus.route?.safetyRating)
              )}></div>
              <i className="fas fa-shield-alt text-muted-foreground"></i>
            </div>
            <p className="text-xs text-muted-foreground">Safety</p>
            <p className="font-semibold text-sm">
              {getSafetyLabel(bus.route?.safetyRating)}
            </p>
          </div>
          
          <div className="text-center p-3 bg-muted/30 rounded-lg">
            <div className="flex items-center justify-center mb-1">
              <i className={cn(
                "fas fa-users",
                getOccupancyColor(bus.capacity)
              )}></i>
            </div>
            <p className="text-xs text-muted-foreground">Occupancy</p>
            <p className="font-semibold text-sm">65%</p>
          </div>
          
          <div className="text-center p-3 bg-muted/30 rounded-lg">
            <div className="flex items-center justify-center mb-1 space-x-1">
              {bus.hasAC && <i className="fas fa-snowflake text-blue-500 text-xs"></i>}
              {bus.hasWifi && <i className="fas fa-wifi text-green-500 text-xs"></i>}
              {bus.hasCCTV && <i className="fas fa-video text-purple-500 text-xs"></i>}
              {!bus.hasAC && !bus.hasWifi && !bus.hasCCTV && (
                <i className="fas fa-minus text-muted-foreground text-xs"></i>
              )}
            </div>
            <p className="text-xs text-muted-foreground">Features</p>
            <p className="font-semibold text-sm">
              {[bus.hasAC && "AC", bus.hasWifi && "WiFi", bus.hasCCTV && "CCTV"]
                .filter(Boolean)
                .join(", ") || "Basic"}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex space-x-2">
          <Button 
            onClick={() => onSelect?.(bus.id)}
            className="flex-1"
            data-testid={`button-select-bus-${bus.id}`}
          >
            <i className="fas fa-check mr-2"></i>
            Select Bus
          </Button>
          <Button 
            onClick={() => onTrack?.(bus.id)}
            variant="outline"
            className="flex-1"
            data-testid={`button-track-bus-${bus.id}`}
          >
            <i className="fas fa-crosshairs mr-2"></i>
            Track Live
          </Button>
          <Button variant="ghost" size="icon" data-testid={`button-bus-details-${bus.id}`}>
            <i className="fas fa-info-circle"></i>
          </Button>
        </div>

        {/* Women-Only Bus Special Features */}
        {bus.isWomenOnly && (
          <div className="mt-4 p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg border border-purple-200 dark:border-purple-800">
            <div className="flex items-center space-x-2 mb-2">
              <i className="fas fa-female text-purple-600"></i>
              <span className="text-sm font-medium text-purple-800 dark:text-purple-200">
                Women-Only Service
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="flex items-center space-x-1">
                <i className="fas fa-user-shield text-purple-600"></i>
                <span className="text-purple-700 dark:text-purple-300">Female Security</span>
              </div>
              <div className="flex items-center space-x-1">
                <i className="fas fa-bell text-purple-600"></i>
                <span className="text-purple-700 dark:text-purple-300">Priority Support</span>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
