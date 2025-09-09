import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function Landing() {
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = () => {
    setIsLoading(true);
    // Redirect to Replit Auth
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 to-secondary/5">
      {/* Header */}
      <header className="bg-card/80 backdrop-blur-sm shadow-sm border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <i className="fas fa-bus text-primary-foreground"></i>
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">TrackBus Safe</h1>
                <p className="text-xs text-muted-foreground">सुरक्षित यात्रा, स्मार्ट ट्रैकिंग</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <Select defaultValue="en">
                <SelectTrigger className="w-24">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="hi">हिंदी</SelectItem>
                  <SelectItem value="pa">ਪੰਜਾਬੀ</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <div className="mb-8">
            <div className="w-20 h-20 bg-primary rounded-2xl mx-auto mb-6 flex items-center justify-center shadow-xl">
              <i className="fas fa-shield-alt text-3xl text-primary-foreground"></i>
            </div>
            <h1 className="text-4xl sm:text-6xl font-bold text-foreground mb-4">
              Safe Public Transport
              <span className="text-primary block">for Everyone</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto">
              Real-time bus tracking, safety alerts, and community-driven features designed with women's safety in mind. 
              Making public transportation secure and reliable across India.
            </p>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            <div className="bg-card border rounded-xl p-6 hover-elevate">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4 mx-auto">
                <i className="fas fa-exclamation-triangle text-primary text-xl"></i>
              </div>
              <h3 className="font-semibold text-foreground mb-2">Emergency SOS</h3>
              <p className="text-sm text-muted-foreground">One-click panic alerts with automatic location sharing</p>
            </div>

            <div className="bg-card border rounded-xl p-6 hover-elevate">
              <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center mb-4 mx-auto">
                <i className="fas fa-map-marker-alt text-secondary text-xl"></i>
              </div>
              <h3 className="font-semibold text-foreground mb-2">Live Tracking</h3>
              <p className="text-sm text-muted-foreground">Real-time bus locations and accurate arrival times</p>
            </div>

            <div className="bg-card border rounded-xl p-6 hover-elevate">
              <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center mb-4 mx-auto">
                <i className="fas fa-users text-accent-foreground text-xl"></i>
              </div>
              <h3 className="font-semibold text-foreground mb-2">Community Safety</h3>
              <p className="text-sm text-muted-foreground">Crowdsourced safety ratings and route reviews</p>
            </div>

            <div className="bg-card border rounded-xl p-6 hover-elevate">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4 mx-auto">
                <i className="fas fa-female text-purple-600 text-xl"></i>
              </div>
              <h3 className="font-semibold text-foreground mb-2">Women's Safety</h3>
              <p className="text-sm text-muted-foreground">Dedicated women-only routes and safety features</p>
            </div>
          </div>

          {/* Login Section */}
          <Card className="max-w-md mx-auto shadow-2xl">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl">Welcome to TrackBus Safe</CardTitle>
              <CardDescription>
                Sign in to access your personalized safety dashboard
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="user" className="space-y-4">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="user">
                    <i className="fas fa-user mr-2"></i>
                    User Portal
                  </TabsTrigger>
                  <TabsTrigger value="admin">
                    <i className="fas fa-shield-alt mr-2"></i>
                    Admin Portal
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="user" className="space-y-4">
                  <div className="space-y-2 text-center">
                    <h3 className="text-lg font-semibold">User Access</h3>
                    <p className="text-sm text-muted-foreground">
                      Access bus tracking, safety features, ticket booking, and community discussions
                    </p>
                  </div>
                  <Button 
                    onClick={handleLogin} 
                    className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <i className="fas fa-spinner fa-spin mr-2"></i>
                        Signing in...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-sign-in-alt mr-2"></i>
                        Sign In as User
                      </>
                    )}
                  </Button>
                </TabsContent>

                <TabsContent value="admin" className="space-y-4">
                  <div className="space-y-2 text-center">
                    <h3 className="text-lg font-semibold">Admin Access</h3>
                    <p className="text-sm text-muted-foreground">
                      Manage fleet operations, handle incidents, and monitor system performance
                    </p>
                  </div>
                  <Button 
                    onClick={handleLogin} 
                    className="w-full bg-destructive hover:bg-destructive/90 text-destructive-foreground"
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <i className="fas fa-spinner fa-spin mr-2"></i>
                        Signing in...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-shield-check mr-2"></i>
                        Sign In as Admin
                      </>
                    )}
                  </Button>
                </TabsContent>
              </Tabs>

              <div className="mt-6 text-center">
                <p className="text-xs text-muted-foreground">
                  New to TrackBus Safe? Your account will be created automatically on first sign-in.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Safety Assurance */}
          <div className="mt-12 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-6">
            <div className="flex items-center justify-center space-x-2 mb-4">
              <i className="fas fa-shield-check text-green-600 text-xl"></i>
              <h3 className="text-lg font-semibold text-green-800 dark:text-green-200">Your Safety is Our Priority</h3>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-green-700 dark:text-green-300">
              <div className="flex items-center space-x-2">
                <i className="fas fa-lock"></i>
                <span>End-to-end encryption</span>
              </div>
              <div className="flex items-center space-x-2">
                <i className="fas fa-eye-slash"></i>
                <span>Anonymous reporting</span>
              </div>
              <div className="flex items-center space-x-2">
                <i className="fas fa-clock"></i>
                <span>24/7 monitoring</span>
              </div>
              <div className="flex items-center space-x-2">
                <i className="fas fa-globe"></i>
                <span>Multi-language support</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
