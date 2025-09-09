import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface UserHeaderProps {
  user: any;
  womenMode?: boolean;
  onToggleWomenMode?: () => void;
}

export default function UserHeader({ user, womenMode, onToggleWomenMode }: UserHeaderProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // SOS Alert Mutation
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

  const handleSOS = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          sosMutation.mutate({
            latitude: position.coords.latitude.toString(),
            longitude: position.coords.longitude.toString(),
            message: "Emergency SOS alert triggered from TrackBus Safe app",
          });
        },
        () => {
          // If geolocation fails, still send SOS without location
          sosMutation.mutate({
            message: "Emergency SOS alert triggered from TrackBus Safe app (location unavailable)",
          });
        }
      );
    } else {
      sosMutation.mutate({
        message: "Emergency SOS alert triggered from TrackBus Safe app (location unavailable)",
      });
    }
  };

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  const getUserInitials = (user: any) => {
    if (user?.firstName && user?.lastName) {
      return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
    }
    if (user?.email) {
      return user.email[0].toUpperCase();
    }
    return "U";
  };

  return (
    <header className="bg-card border-b shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo and Title */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <i className="fas fa-bus text-primary-foreground" data-testid="logo-icon"></i>
            </div>
            <div>
              <h1 className="text-lg font-bold text-foreground">TrackBus Safe</h1>
              <p className="text-xs text-muted-foreground">User Portal</p>
            </div>
          </div>

          {/* Search Bar */}
          <div className="flex-1 max-w-md mx-4">
            <div className="relative">
              <Input
                type="search"
                placeholder="Search routes, stops, buses..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="input-search"
              />
              <i className="fas fa-search absolute left-3 top-2.5 text-muted-foreground text-sm"></i>
            </div>
          </div>

          {/* User Actions */}
          <div className="flex items-center space-x-4">
            {/* SOS Button */}
            <Button
              onClick={handleSOS}
              disabled={sosMutation.isPending}
              className="sos-button text-destructive-foreground bg-destructive hover:bg-destructive/90 animate-pulse shadow-lg"
              data-testid="button-sos"
            >
              {sosMutation.isPending ? (
                <i className="fas fa-spinner fa-spin mr-2"></i>
              ) : (
                <i className="fas fa-exclamation-triangle mr-2"></i>
              )}
              SOS
            </Button>
            
            {/* Women Mode Toggle */}
            {onToggleWomenMode && (
              <Button
                onClick={onToggleWomenMode}
                variant={womenMode ? "default" : "outline"}
                size="sm"
                className={womenMode ? "bg-purple-600 hover:bg-purple-700 text-white" : ""}
                data-testid="button-women-mode"
              >
                <i className="fas fa-female mr-2"></i>
                <span className="hidden md:inline">Women Mode</span>
              </Button>
            )}
            
            {/* Language Selector */}
            <Select defaultValue="en">
              <SelectTrigger className="w-20" data-testid="select-language">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en">EN</SelectItem>
                <SelectItem value="hi">HI</SelectItem>
                <SelectItem value="pa">PA</SelectItem>
              </SelectContent>
            </Select>
            
            {/* Profile Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-10 w-10 rounded-full" data-testid="button-profile-menu">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={user?.profileImageUrl} alt="Profile" />
                    <AvatarFallback className="bg-primary text-primary-foreground">
                      {getUserInitials(user)}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end">
                <div className="flex items-center space-x-2 p-2">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={user?.profileImageUrl} alt="Profile" />
                    <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                      {getUserInitials(user)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="space-y-1">
                    <p className="text-sm font-medium">
                      {user?.firstName || user?.email?.split('@')[0] || 'User'}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {user?.email}
                    </p>
                  </div>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem data-testid="menu-profile">
                  <i className="fas fa-user mr-2 text-muted-foreground"></i>
                  Profile Settings
                </DropdownMenuItem>
                <DropdownMenuItem data-testid="menu-tickets">
                  <i className="fas fa-ticket-alt mr-2 text-muted-foreground"></i>
                  My Tickets
                </DropdownMenuItem>
                <DropdownMenuItem data-testid="menu-emergency-contacts">
                  <i className="fas fa-phone mr-2 text-muted-foreground"></i>
                  Emergency Contacts
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} data-testid="menu-logout">
                  <i className="fas fa-sign-out-alt mr-2 text-muted-foreground"></i>
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </header>
  );
}
