import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { z } from "zod";
import { cn } from "@/lib/utils";

const updateIncidentSchema = z.object({
  status: z.enum(["pending", "in_progress", "resolved", "closed"]),
  assignedToId: z.string().optional(),
  adminNotes: z.string().optional(),
});

type UpdateIncidentData = z.infer<typeof updateIncidentSchema>;

const sosActionSchema = z.object({
  action: z.enum(["resolve", "escalate", "dispatch"]),
  notes: z.string().optional(),
});

type SosActionData = z.infer<typeof sosActionSchema>;

export default function IssueManagement() {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [severityFilter, setSeverityFilter] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedIncident, setSelectedIncident] = useState<any>(null);
  const [selectedSosAlert, setSelectedSosAlert] = useState<any>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch data
  const { data: incidents = [], isLoading: incidentsLoading } = useQuery({
    queryKey: ["/api/incidents"],
  });

  const { data: sosAlerts = [], isLoading: sosLoading } = useQuery({
    queryKey: ["/api/sos-alerts"],
  });

  const { data: users = [] } = useQuery({
    queryKey: ["/api/users"],
    enabled: false, // Only fetch when needed for assignment
  });

  // Update incident form
  const updateForm = useForm<UpdateIncidentData>({
    resolver: zodResolver(updateIncidentSchema),
    defaultValues: {
      status: "pending",
      adminNotes: "",
    },
  });

  // SOS action form
  const sosForm = useForm<SosActionData>({
    resolver: zodResolver(sosActionSchema),
    defaultValues: {
      action: "resolve",
      notes: "",
    },
  });

  // Mutations
  const updateIncidentMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdateIncidentData }) => {
      return await apiRequest("PUT", `/api/incidents/${id}`, data);
    },
    onSuccess: () => {
      toast({
        title: "Incident Updated",
        description: "Incident status has been updated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/incidents"] });
      setSelectedIncident(null);
    },
    onError: (error: any) => {
      toast({
        title: "Update Failed",
        description: "Failed to update incident. Please try again.",
        variant: "destructive",
      });
      console.error("Update incident error:", error);
    },
  });

  const resolveSosAlertMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("PUT", `/api/sos-alerts/${id}/resolve`, {});
    },
    onSuccess: () => {
      toast({
        title: "SOS Alert Resolved",
        description: "Emergency alert has been marked as resolved.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/sos-alerts"] });
      setSelectedSosAlert(null);
    },
    onError: (error: any) => {
      toast({
        title: "Resolution Failed",
        description: "Failed to resolve SOS alert. Please try again.",
        variant: "destructive",
      });
      console.error("Resolve SOS error:", error);
    },
  });

  // Filter incidents
  const filteredIncidents = incidents.filter((incident: any) => {
    const matchesSearch = incident.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         incident.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || incident.status === statusFilter;
    const matchesSeverity = severityFilter === "all" || incident.severity === severityFilter;
    return matchesSearch && matchesStatus && matchesSeverity;
  });

  // Filter active SOS alerts
  const activeSosAlerts = sosAlerts.filter((alert: any) => alert.isActive);

  const onUpdateIncident = (data: UpdateIncidentData) => {
    if (selectedIncident) {
      updateIncidentMutation.mutate({ id: selectedIncident.id, data });
    }
  };

  const handleViewIncident = (incident: any) => {
    setSelectedIncident(incident);
    updateForm.reset({
      status: incident.status,
      assignedToId: incident.assignedToId || "",
      adminNotes: "",
    });
  };

  const handleResolveSos = (alertId: string) => {
    resolveSosAlertMutation.mutate(alertId);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-amber-100 text-amber-800";
      case "in_progress":
        return "bg-blue-100 text-blue-800";
      case "resolved":
        return "bg-secondary/20 text-secondary";
      case "closed":
        return "bg-muted text-muted-foreground";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical":
        return "bg-destructive text-destructive-foreground";
      case "high":
        return "bg-red-100 text-red-800";
      case "medium":
        return "bg-amber-100 text-amber-800";
      case "low":
        return "bg-secondary/20 text-secondary";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const getIncidentTypeIcon = (type: string) => {
    switch (type) {
      case "harassment":
        return "fas fa-exclamation-triangle";
      case "safety_concern":
        return "fas fa-shield-alt";
      case "overcrowding":
        return "fas fa-users";
      case "mechanical":
        return "fas fa-wrench";
      case "driver_misconduct":
        return "fas fa-user-times";
      default:
        return "fas fa-flag";
    }
  };

  const getPriorityOrder = (incident: any) => {
    const severityWeight = { critical: 4, high: 3, medium: 2, low: 1 };
    const statusWeight = { pending: 3, in_progress: 2, resolved: 1, closed: 0 };
    return (severityWeight[incident.severity as keyof typeof severityWeight] || 0) * 10 + 
           (statusWeight[incident.status as keyof typeof statusWeight] || 0);
  };

  // Sort incidents by priority
  const sortedIncidents = [...filteredIncidents].sort((a, b) => getPriorityOrder(b) - getPriorityOrder(a));

  if (incidentsLoading || sosLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-foreground">Issue Management</h2>
        </div>
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <i className="fas fa-spinner fa-spin text-4xl text-muted-foreground mb-4"></i>
            <p className="text-muted-foreground">Loading incident data...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Issue Management</h2>
          <p className="text-muted-foreground">Monitor and respond to reported incidents and emergency alerts</p>
        </div>
      </div>

      {/* Active SOS Alerts */}
      {activeSosAlerts.length > 0 && (
        <Card className="border-destructive/20 bg-destructive/5">
          <CardHeader>
            <CardTitle className="text-destructive flex items-center">
              <i className="fas fa-exclamation-triangle mr-2"></i>
              Active SOS Alerts ({activeSosAlerts.length})
            </CardTitle>
            <CardDescription>Emergency alerts requiring immediate attention</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {activeSosAlerts.map((alert: any) => (
                <div key={alert.id} className="flex items-center justify-between p-4 bg-destructive/10 rounded-lg border border-destructive/20">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-destructive rounded-full flex items-center justify-center animate-pulse">
                      <i className="fas fa-exclamation-triangle text-destructive-foreground"></i>
                    </div>
                    <div>
                      <h4 className="font-semibold text-destructive">Emergency SOS Alert</h4>
                      <p className="text-sm text-destructive/80">
                        User ID: {alert.userId} • {new Date(alert.createdAt).toLocaleString()}
                      </p>
                      {alert.message && (
                        <p className="text-sm text-destructive/80 mt-1">{alert.message}</p>
                      )}
                      {alert.latitude && alert.longitude && (
                        <p className="text-xs text-destructive/70 mt-1">
                          Location: {parseFloat(alert.latitude).toFixed(4)}, {parseFloat(alert.longitude).toFixed(4)}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground"
                      onClick={() => setSelectedSosAlert(alert)}
                      data-testid={`button-view-sos-${alert.id}`}
                    >
                      <i className="fas fa-eye mr-2"></i>
                      View Details
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleResolveSos(alert.id)}
                      disabled={resolveSosAlertMutation.isPending}
                      data-testid={`button-resolve-sos-${alert.id}`}
                    >
                      {resolveSosAlertMutation.isPending ? (
                        <i className="fas fa-spinner fa-spin mr-2"></i>
                      ) : (
                        <i className="fas fa-check mr-2"></i>
                      )}
                      Resolve
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Issue Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Reports</p>
                <p className="text-2xl font-bold">{incidents.length}</p>
              </div>
              <i className="fas fa-flag text-primary text-xl"></i>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending</p>
                <p className="text-2xl font-bold text-amber-600">
                  {incidents.filter((i: any) => i.status === "pending").length}
                </p>
              </div>
              <i className="fas fa-clock text-amber-600 text-xl"></i>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">In Progress</p>
                <p className="text-2xl font-bold text-blue-600">
                  {incidents.filter((i: any) => i.status === "in_progress").length}
                </p>
              </div>
              <i className="fas fa-spinner text-blue-600 text-xl"></i>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Critical</p>
                <p className="text-2xl font-bold text-destructive">
                  {incidents.filter((i: any) => i.severity === "critical").length}
                </p>
              </div>
              <i className="fas fa-exclamation-circle text-destructive text-xl"></i>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center space-x-4">
            <div className="flex-1">
              <Input
                placeholder="Search incidents by title or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="max-w-md"
                data-testid="input-search-incidents"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40" data-testid="select-status-filter">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="resolved">Resolved</SelectItem>
                <SelectItem value="closed">Closed</SelectItem>
              </SelectContent>
            </Select>
            <Select value={severityFilter} onValueChange={setSeverityFilter}>
              <SelectTrigger className="w-40" data-testid="select-severity-filter">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Severity</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="low">Low</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Incidents Table */}
      <Card>
        <CardHeader>
          <CardTitle>Incident Reports</CardTitle>
          <CardDescription>
            Review and manage reported safety incidents and concerns
          </CardDescription>
        </CardHeader>
        <CardContent>
          {sortedIncidents.length === 0 ? (
            <div className="text-center py-8">
              <i className="fas fa-clipboard-list text-4xl text-muted-foreground mb-4"></i>
              <p className="text-muted-foreground">
                {searchTerm || statusFilter !== "all" || severityFilter !== "all" 
                  ? "No incidents match your search criteria" 
                  : "No incidents reported"}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Incident</TableHead>
                    <TableHead>Type & Severity</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Reporter</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedIncidents.map((incident: any) => (
                    <TableRow key={incident.id}>
                      <TableCell>
                        <div className="flex items-start space-x-3">
                          <div className={cn(
                            "w-10 h-10 rounded-lg flex items-center justify-center mt-1",
                            incident.severity === "critical" ? "bg-destructive/20" :
                            incident.severity === "high" ? "bg-red-100" :
                            incident.severity === "medium" ? "bg-amber-100" :
                            "bg-secondary/20"
                          )}>
                            <i className={cn(
                              getIncidentTypeIcon(incident.type),
                              incident.severity === "critical" ? "text-destructive" :
                              incident.severity === "high" ? "text-red-600" :
                              incident.severity === "medium" ? "text-amber-600" :
                              "text-secondary"
                            )}></i>
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="font-medium text-foreground truncate">{incident.title}</h4>
                            <p className="text-sm text-muted-foreground line-clamp-2">
                              {incident.description}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      
                      <TableCell>
                        <div className="space-y-1">
                          <Badge variant="outline" className="text-xs">
                            {incident.type.replace('_', ' ')}
                          </Badge>
                          <Badge className={getSeverityColor(incident.severity)}>
                            {incident.severity}
                          </Badge>
                        </div>
                      </TableCell>
                      
                      <TableCell>
                        <div className="text-sm">
                          {incident.location && (
                            <p className="font-medium">{incident.location}</p>
                          )}
                          {incident.latitude && incident.longitude && (
                            <p className="text-xs text-muted-foreground">
                              {parseFloat(incident.latitude).toFixed(4)}, {parseFloat(incident.longitude).toFixed(4)}
                            </p>
                          )}
                        </div>
                      </TableCell>
                      
                      <TableCell>
                        {incident.isAnonymous ? (
                          <div className="flex items-center space-x-2">
                            <Avatar className="w-6 h-6">
                              <AvatarFallback className="bg-muted text-muted-foreground text-xs">
                                ?
                              </AvatarFallback>
                            </Avatar>
                            <span className="text-sm text-muted-foreground">Anonymous</span>
                          </div>
                        ) : (
                          <div className="flex items-center space-x-2">
                            <Avatar className="w-6 h-6">
                              <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                                U
                              </AvatarFallback>
                            </Avatar>
                            <span className="text-sm">User {incident.reporterId?.slice(0, 8)}</span>
                          </div>
                        )}
                      </TableCell>
                      
                      <TableCell>
                        <div className="text-sm">
                          <p>{new Date(incident.createdAt).toLocaleDateString()}</p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(incident.createdAt).toLocaleTimeString()}
                          </p>
                        </div>
                      </TableCell>
                      
                      <TableCell>
                        <Badge className={getStatusColor(incident.status)}>
                          {incident.status.replace('_', ' ')}
                        </Badge>
                      </TableCell>
                      
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              size="sm"
                              variant="outline"
                              data-testid={`button-incident-actions-${incident.id}`}
                            >
                              <i className="fas fa-ellipsis-v"></i>
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleViewIncident(incident)}>
                              <i className="fas fa-eye mr-2"></i>
                              View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleViewIncident(incident)}>
                              <i className="fas fa-edit mr-2"></i>
                              Update Status
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-destructive">
                              <i className="fas fa-flag mr-2"></i>
                              Escalate
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Incident Details Dialog */}
      <Dialog open={!!selectedIncident} onOpenChange={(open) => !open && setSelectedIncident(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Incident Details & Actions</DialogTitle>
            <DialogDescription>
              Review incident information and update status or assignment
            </DialogDescription>
          </DialogHeader>
          
          {selectedIncident && (
            <div className="space-y-6">
              {/* Incident Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Incident ID</Label>
                  <p className="text-sm font-mono bg-muted p-2 rounded">{selectedIncident.id}</p>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Type</Label>
                  <Badge variant="outline">{selectedIncident.type.replace('_', ' ')}</Badge>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Severity</Label>
                  <Badge className={getSeverityColor(selectedIncident.severity)}>
                    {selectedIncident.severity}
                  </Badge>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Current Status</Label>
                  <Badge className={getStatusColor(selectedIncident.status)}>
                    {selectedIncident.status.replace('_', ' ')}
                  </Badge>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium">Title</Label>
                <p className="text-sm bg-muted p-2 rounded">{selectedIncident.title}</p>
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium">Description</Label>
                <p className="text-sm bg-muted p-3 rounded whitespace-pre-wrap">
                  {selectedIncident.description}
                </p>
              </div>

              {selectedIncident.location && (
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Location</Label>
                  <p className="text-sm bg-muted p-2 rounded">{selectedIncident.location}</p>
                </div>
              )}

              <div className="space-y-2">
                <Label className="text-sm font-medium">Reported</Label>
                <p className="text-sm">
                  {new Date(selectedIncident.createdAt).toLocaleString()} by{' '}
                  {selectedIncident.isAnonymous ? 'Anonymous User' : `User ${selectedIncident.reporterId?.slice(0, 8)}`}
                </p>
              </div>

              {/* Update Form */}
              <div className="border-t pt-4">
                <h4 className="font-medium mb-4">Update Incident</h4>
                <Form {...updateForm}>
                  <form onSubmit={updateForm.handleSubmit(onUpdateIncident)} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={updateForm.control}
                        name="status"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Status</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger data-testid="select-incident-status">
                                  <SelectValue />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="pending">Pending</SelectItem>
                                <SelectItem value="in_progress">In Progress</SelectItem>
                                <SelectItem value="resolved">Resolved</SelectItem>
                                <SelectItem value="closed">Closed</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={updateForm.control}
                        name="assignedToId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Assign To</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger data-testid="select-incident-assignee">
                                  <SelectValue placeholder="Select admin" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="">Unassigned</SelectItem>
                                <SelectItem value="admin1">Safety Team Lead</SelectItem>
                                <SelectItem value="admin2">Operations Manager</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={updateForm.control}
                      name="adminNotes"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Admin Notes</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="Add notes about actions taken or next steps..."
                              {...field}
                              value={field.value || ""}
                              data-testid="textarea-admin-notes"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="flex justify-end space-x-2">
                      <Button type="button" variant="outline" onClick={() => setSelectedIncident(null)}>
                        Cancel
                      </Button>
                      <Button type="submit" disabled={updateIncidentMutation.isPending} data-testid="button-update-incident">
                        {updateIncidentMutation.isPending ? (
                          <>
                            <i className="fas fa-spinner fa-spin mr-2"></i>
                            Updating...
                          </>
                        ) : (
                          "Update Incident"
                        )}
                      </Button>
                    </div>
                  </form>
                </Form>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* SOS Alert Details Dialog */}
      <Dialog open={!!selectedSosAlert} onOpenChange={(open) => !open && setSelectedSosAlert(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-destructive">
              <i className="fas fa-exclamation-triangle mr-2"></i>
              SOS Emergency Alert
            </DialogTitle>
            <DialogDescription>
              Emergency alert details and response options
            </DialogDescription>
          </DialogHeader>
          
          {selectedSosAlert && (
            <div className="space-y-4">
              <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm font-medium">Alert ID:</span>
                    <span className="text-sm font-mono">{selectedSosAlert.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm font-medium">User ID:</span>
                    <span className="text-sm">{selectedSosAlert.userId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm font-medium">Time:</span>
                    <span className="text-sm">{new Date(selectedSosAlert.createdAt).toLocaleString()}</span>
                  </div>
                  {selectedSosAlert.latitude && selectedSosAlert.longitude && (
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">Location:</span>
                      <span className="text-sm font-mono">
                        {parseFloat(selectedSosAlert.latitude).toFixed(4)}, {parseFloat(selectedSosAlert.longitude).toFixed(4)}
                      </span>
                    </div>
                  )}
                  {selectedSosAlert.message && (
                    <div className="space-y-1">
                      <span className="text-sm font-medium">Message:</span>
                      <p className="text-sm bg-destructive/5 p-2 rounded">{selectedSosAlert.message}</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex space-x-2">
                <Button
                  onClick={() => handleResolveSos(selectedSosAlert.id)}
                  disabled={resolveSosAlertMutation.isPending}
                  className="flex-1"
                  data-testid="button-resolve-sos-dialog"
                >
                  {resolveSosAlertMutation.isPending ? (
                    <i className="fas fa-spinner fa-spin mr-2"></i>
                  ) : (
                    <i className="fas fa-check mr-2"></i>
                  )}
                  Mark Resolved
                </Button>
                <Button variant="outline" onClick={() => setSelectedSosAlert(null)}>
                  Close
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
