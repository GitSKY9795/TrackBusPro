import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertIncidentSchema } from "@shared/schema";
import { z } from "zod";

const incidentFormSchema = insertIncidentSchema.extend({
  incidentDateTime: z.string().optional(),
});

type IncidentFormData = z.infer<typeof incidentFormSchema>;

export default function IncidentForm() {
  const [currentLocation, setCurrentLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<IncidentFormData>({
    resolver: zodResolver(incidentFormSchema),
    defaultValues: {
      type: "harassment",
      severity: "medium",
      title: "",
      description: "",
      location: "",
      isAnonymous: true,
      incidentDateTime: new Date().toISOString().slice(0, 16), // Format for datetime-local
    },
  });

  // Fetch user's incident reports
  const { data: userIncidents = [] } = useQuery({
    queryKey: ["/api/incidents"],
  });

  // Submit incident mutation
  const submitIncidentMutation = useMutation({
    mutationFn: async (data: IncidentFormData) => {
      const incidentData = {
        ...data,
        incidentDateTime: data.incidentDateTime ? new Date(data.incidentDateTime).toISOString() : null,
        latitude: currentLocation?.latitude?.toString() || null,
        longitude: currentLocation?.longitude?.toString() || null,
      };
      
      return await apiRequest("POST", "/api/incidents", incidentData);
    },
    onSuccess: () => {
      toast({
        title: "Incident Reported",
        description: "Your report has been submitted successfully. Authorities will be notified.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/incidents"] });
      form.reset();
    },
    onError: (error: any) => {
      toast({
        title: "Submission Failed",
        description: "Failed to submit incident report. Please try again.",
        variant: "destructive",
      });
      console.error("Incident submission error:", error);
    },
  });

  // Get current location for auto-fill
  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setCurrentLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
          // Reverse geocoding would happen here in a real app
          form.setValue("location", `Lat: ${position.coords.latitude.toFixed(4)}, Lng: ${position.coords.longitude.toFixed(4)}`);
          toast({
            title: "Location Updated",
            description: "Current location has been added to the report.",
          });
        },
        (error) => {
          toast({
            title: "Location Error",
            description: "Unable to get your current location. Please enter it manually.",
            variant: "destructive",
          });
          console.error("Geolocation error:", error);
        }
      );
    } else {
      toast({
        title: "Location Not Supported",
        description: "Your browser doesn't support location services.",
        variant: "destructive",
      });
    }
  };

  const onSubmit = (data: IncidentFormData) => {
    submitIncidentMutation.mutate(data);
  };

  const handleSaveDraft = () => {
    // In a real app, this would save to local storage or a drafts API
    localStorage.setItem("incident_draft", JSON.stringify(form.getValues()));
    toast({
      title: "Draft Saved",
      description: "Your incident report has been saved as a draft.",
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground mb-2">Report an Incident</h2>
        <p className="text-muted-foreground">
          Help make public transportation safer by reporting safety concerns and incidents
        </p>
      </div>

      {/* Quick Emergency Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-destructive/20 bg-destructive/5">
          <CardContent className="p-4 text-center">
            <i className="fas fa-exclamation-triangle text-3xl text-destructive mb-2"></i>
            <h4 className="font-semibold text-destructive mb-2">Emergency Situation?</h4>
            <p className="text-sm text-destructive/80 mb-3">If you're in immediate danger</p>
            <Button 
              variant="destructive" 
              size="sm" 
              className="w-full"
              onClick={() => window.open('tel:112')}
              data-testid="button-emergency-call"
            >
              Call 112 Now
            </Button>
          </CardContent>
        </Card>

        <Card className="border-purple-200 bg-purple-50 dark:bg-purple-900/20">
          <CardContent className="p-4 text-center">
            <i className="fas fa-phone text-3xl text-purple-600 mb-2"></i>
            <h4 className="font-semibold text-purple-800 dark:text-purple-200 mb-2">Need Help Now?</h4>
            <p className="text-sm text-purple-700 dark:text-purple-300 mb-3">Call women's helpline</p>
            <Button 
              variant="outline" 
              size="sm" 
              className="w-full border-purple-200 text-purple-700 hover:bg-purple-100"
              onClick={() => window.open('tel:1091')}
              data-testid="button-women-helpline"
            >
              Call 1091
            </Button>
          </CardContent>
        </Card>

        <Card className="border-secondary/20 bg-secondary/5">
          <CardContent className="p-4 text-center">
            <i className="fas fa-comments text-3xl text-secondary mb-2"></i>
            <h4 className="font-semibold text-secondary mb-2">Need Support?</h4>
            <p className="text-sm text-secondary/80 mb-3">Talk to a counselor</p>
            <Button 
              variant="outline" 
              size="sm" 
              className="w-full border-secondary text-secondary hover:bg-secondary/10"
              data-testid="button-counselor-support"
            >
              Get Support
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Incident Report Form */}
      <Card>
        <CardHeader>
          <CardTitle>Incident Details</CardTitle>
          <CardDescription>
            Provide as much detail as possible to help authorities address the issue
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Incident Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-incident-type">
                            <SelectValue placeholder="Select incident type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="harassment">Harassment/Eve-teasing</SelectItem>
                          <SelectItem value="safety_concern">Safety Concern</SelectItem>
                          <SelectItem value="overcrowding">Overcrowding</SelectItem>
                          <SelectItem value="mechanical">Bus Mechanical Issue</SelectItem>
                          <SelectItem value="driver_misconduct">Driver Misconduct</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="severity"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Severity Level</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-severity">
                            <SelectValue placeholder="Select severity" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="critical">Critical - Immediate attention required</SelectItem>
                          <SelectItem value="high">High - Urgent response needed</SelectItem>
                          <SelectItem value="medium">Medium - Should be addressed soon</SelectItem>
                          <SelectItem value="low">Low - General feedback</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Incident Title</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="Brief description of the incident" 
                        {...field} 
                        data-testid="input-incident-title"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="busId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Bus Number (if applicable)</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="e.g., PB-42-A-1234 or Route 24A" 
                          {...field}
                          value={field.value || ""}
                          data-testid="input-bus-number"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="incidentDateTime"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Date & Time</FormLabel>
                      <FormControl>
                        <Input 
                          type="datetime-local" 
                          {...field}
                          value={field.value || ""}
                          data-testid="input-incident-datetime"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="location"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Location</FormLabel>
                    <div className="flex space-x-2">
                      <FormControl>
                        <Input 
                          placeholder="Bus stop or area where incident occurred" 
                          {...field}
                          value={field.value || ""}
                          data-testid="input-location"
                        />
                      </FormControl>
                      <Button 
                        type="button" 
                        onClick={getCurrentLocation}
                        variant="outline"
                        size="icon"
                        data-testid="button-get-location"
                      >
                        <i className="fas fa-map-marker-alt"></i>
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Click the map button to auto-fill your current location
                    </p>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Detailed Description</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Please provide detailed information about the incident..."
                        rows={4}
                        {...field}
                        data-testid="textarea-description"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Reporting Options */}
              <Card className="bg-muted/30">
                <CardContent className="pt-6">
                  <h4 className="font-medium mb-3">Reporting Options</h4>
                  <div className="space-y-3">
                    <FormField
                      control={form.control}
                      name="isAnonymous"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              data-testid="checkbox-anonymous"
                            />
                          </FormControl>
                          <div className="space-y-1 leading-none">
                            <FormLabel>Submit anonymously (recommended for sensitive incidents)</FormLabel>
                          </div>
                        </FormItem>
                      )}
                    />
                    
                    <div className="flex items-start space-x-3">
                      <Checkbox id="allow-followup" data-testid="checkbox-allow-followup" />
                      <Label htmlFor="allow-followup" className="text-sm">
                        Allow follow-up contact from authorities
                      </Label>
                    </div>
                    
                    <div className="flex items-start space-x-3">
                      <Checkbox id="share-community" data-testid="checkbox-share-community" />
                      <Label htmlFor="share-community" className="text-sm">
                        Share with community (helps others stay safe)
                      </Label>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Submit Buttons */}
              <div className="flex space-x-4">
                <Button 
                  type="submit" 
                  disabled={submitIncidentMutation.isPending}
                  className="flex-1 bg-destructive hover:bg-destructive/90 text-destructive-foreground"
                  data-testid="button-submit-incident"
                >
                  {submitIncidentMutation.isPending ? (
                    <>
                      <i className="fas fa-spinner fa-spin mr-2"></i>
                      Submitting...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-flag mr-2"></i>
                      Submit Report
                    </>
                  )}
                </Button>
                
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={handleSaveDraft}
                  className="flex-1"
                  data-testid="button-save-draft"
                >
                  <i className="fas fa-save mr-2"></i>
                  Save Draft
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>

      {/* Previous Reports */}
      {userIncidents.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Your Previous Reports</CardTitle>
            <CardDescription>Track the status of your reported incidents</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {userIncidents.slice(0, 5).map((incident: any) => (
                <div key={incident.id} className="flex justify-between items-center p-4 bg-muted/50 rounded-lg">
                  <div className="flex-1">
                    <h4 className="font-medium text-foreground">{incident.title}</h4>
                    <p className="text-sm text-muted-foreground">
                      {incident.type.replace('_', ' ')} • {new Date(incident.createdAt).toLocaleDateString()}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Location: {incident.location || 'Not specified'}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      incident.status === 'resolved' ? 'bg-secondary/20 text-secondary' :
                      incident.status === 'in_progress' ? 'bg-primary/20 text-primary' :
                      'bg-amber-100 text-amber-800'
                    }`}>
                      {incident.status.replace('_', ' ')}
                    </span>
                    <p className="text-xs text-muted-foreground mt-1">
                      {incident.severity} priority
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
