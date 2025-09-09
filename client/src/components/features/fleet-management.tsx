import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Checkbox } from "@/components/ui/checkbox";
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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertBusSchema, insertDriverSchema } from "@shared/schema";
import { z } from "zod";
import { cn } from "@/lib/utils";

const busFormSchema = insertBusSchema.extend({
  routeId: z.coerce.number().optional(),
  driverId: z.coerce.number().optional(),
});

const driverFormSchema = insertDriverSchema.extend({
  experience: z.coerce.number().min(0, "Experience must be non-negative"),
});

type BusFormData = z.infer<typeof busFormSchema>;
type DriverFormData = z.infer<typeof driverFormSchema>;

export default function FleetManagement() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [isAddBusOpen, setIsAddBusOpen] = useState(false);
  const [isAddDriverOpen, setIsAddDriverOpen] = useState(false);
  const [editingBus, setEditingBus] = useState<any>(null);
  const [editingDriver, setEditingDriver] = useState<any>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch data
  const { data: buses = [], isLoading: busesLoading } = useQuery({
    queryKey: ["/api/buses"],
  });

  const { data: drivers = [], isLoading: driversLoading } = useQuery({
    queryKey: ["/api/drivers"],
  });

  const { data: routes = [] } = useQuery({
    queryKey: ["/api/routes"],
  });

  // Bus form
  const busForm = useForm<BusFormData>({
    resolver: zodResolver(busFormSchema),
    defaultValues: {
      busNumber: "",
      model: "",
      capacity: 0,
      status: "active",
      hasAC: false,
      hasWifi: false,
      hasCCTV: false,
      isWomenOnly: false,
    },
  });

  // Driver form
  const driverForm = useForm<DriverFormData>({
    resolver: zodResolver(driverFormSchema),
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      licenseNumber: "",
      experience: 0,
      isActive: true,
    },
  });

  // Mutations
  const createBusMutation = useMutation({
    mutationFn: async (data: BusFormData) => {
      return await apiRequest("POST", "/api/buses", data);
    },
    onSuccess: () => {
      toast({
        title: "Bus Added",
        description: "New bus has been added to the fleet successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/buses"] });
      setIsAddBusOpen(false);
      busForm.reset();
    },
    onError: (error: any) => {
      toast({
        title: "Failed to Add Bus",
        description: "There was an error adding the bus. Please try again.",
        variant: "destructive",
      });
      console.error("Create bus error:", error);
    },
  });

  const updateBusMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<BusFormData> }) => {
      return await apiRequest("PUT", `/api/buses/${id}`, data);
    },
    onSuccess: () => {
      toast({
        title: "Bus Updated",
        description: "Bus information has been updated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/buses"] });
      setEditingBus(null);
    },
    onError: (error: any) => {
      toast({
        title: "Failed to Update Bus",
        description: "There was an error updating the bus. Please try again.",
        variant: "destructive",
      });
      console.error("Update bus error:", error);
    },
  });

  const deleteBusMutation = useMutation({
    mutationFn: async (id: number) => {
      return await apiRequest("DELETE", `/api/buses/${id}`, undefined);
    },
    onSuccess: () => {
      toast({
        title: "Bus Deleted",
        description: "Bus has been removed from the fleet.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/buses"] });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to Delete Bus",
        description: "There was an error deleting the bus. Please try again.",
        variant: "destructive",
      });
      console.error("Delete bus error:", error);
    },
  });

  const createDriverMutation = useMutation({
    mutationFn: async (data: DriverFormData) => {
      return await apiRequest("POST", "/api/drivers", data);
    },
    onSuccess: () => {
      toast({
        title: "Driver Added",
        description: "New driver has been added successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/drivers"] });
      setIsAddDriverOpen(false);
      driverForm.reset();
    },
    onError: (error: any) => {
      toast({
        title: "Failed to Add Driver",
        description: "There was an error adding the driver. Please try again.",
        variant: "destructive",
      });
      console.error("Create driver error:", error);
    },
  });

  // Filter buses
  const filteredBuses = buses.filter((bus: any) => {
    const matchesSearch = bus.busNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         bus.model?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || bus.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const onSubmitBus = (data: BusFormData) => {
    if (editingBus) {
      updateBusMutation.mutate({ id: editingBus.id, data });
    } else {
      createBusMutation.mutate(data);
    }
  };

  const onSubmitDriver = (data: DriverFormData) => {
    if (editingDriver) {
      // Update mutation would go here
    } else {
      createDriverMutation.mutate(data);
    }
  };

  const handleEditBus = (bus: any) => {
    setEditingBus(bus);
    busForm.reset({
      busNumber: bus.busNumber,
      model: bus.model || "",
      capacity: bus.capacity || 0,
      routeId: bus.routeId || undefined,
      driverId: bus.driverId || undefined,
      status: bus.status,
      hasAC: bus.hasAC || false,
      hasWifi: bus.hasWifi || false,
      hasCCTV: bus.hasCCTV || false,
      isWomenOnly: bus.isWomenOnly || false,
    });
  };

  const handleDeleteBus = (busId: number) => {
    deleteBusMutation.mutate(busId);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-secondary text-secondary-foreground";
      case "maintenance":
        return "bg-amber-100 text-amber-800";
      case "inactive":
        return "bg-muted text-muted-foreground";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const getDriverForBus = (driverId: number | null) => {
    if (!driverId) return null;
    return drivers.find((driver: any) => driver.id === driverId);
  };

  const getRouteForBus = (routeId: number | null) => {
    if (!routeId) return null;
    return routes.find((route: any) => route.id === routeId);
  };

  if (busesLoading || driversLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-foreground">Fleet Management</h2>
        </div>
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <i className="fas fa-spinner fa-spin text-4xl text-muted-foreground mb-4"></i>
            <p className="text-muted-foreground">Loading fleet data...</p>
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
          <h2 className="text-2xl font-bold text-foreground">Fleet Management</h2>
          <p className="text-muted-foreground">Manage buses, drivers, and fleet operations</p>
        </div>
        <div className="flex space-x-2">
          <Dialog open={isAddDriverOpen} onOpenChange={setIsAddDriverOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" data-testid="button-add-driver">
                <i className="fas fa-user-plus mr-2"></i>
                Add Driver
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Add New Driver</DialogTitle>
                <DialogDescription>
                  Enter driver information to add them to the fleet
                </DialogDescription>
              </DialogHeader>
              <Form {...driverForm}>
                <form onSubmit={driverForm.handleSubmit(onSubmitDriver)} className="space-y-4">
                  <FormField
                    control={driverForm.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Full Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter driver name" {...field} data-testid="input-driver-name" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={driverForm.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Phone</FormLabel>
                          <FormControl>
                            <Input placeholder="Phone number" {...field} value={field.value || ""} data-testid="input-driver-phone" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={driverForm.control}
                      name="experience"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Experience (years)</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="Years" {...field} data-testid="input-driver-experience" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={driverForm.control}
                    name="licenseNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>License Number</FormLabel>
                        <FormControl>
                          <Input placeholder="Driver license number" {...field} data-testid="input-driver-license" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={driverForm.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email (Optional)</FormLabel>
                        <FormControl>
                          <Input type="email" placeholder="driver@example.com" {...field} value={field.value || ""} data-testid="input-driver-email" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="flex justify-end space-x-2">
                    <Button type="button" variant="outline" onClick={() => setIsAddDriverOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" disabled={createDriverMutation.isPending} data-testid="button-save-driver">
                      {createDriverMutation.isPending ? (
                        <>
                          <i className="fas fa-spinner fa-spin mr-2"></i>
                          Adding...
                        </>
                      ) : (
                        "Add Driver"
                      )}
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>

          <Dialog open={isAddBusOpen || editingBus} onOpenChange={(open) => {
            if (!open) {
              setIsAddBusOpen(false);
              setEditingBus(null);
              busForm.reset();
            }
          }}>
            <DialogTrigger asChild>
              <Button data-testid="button-add-bus">
                <i className="fas fa-plus mr-2"></i>
                Add New Bus
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>{editingBus ? "Edit Bus" : "Add New Bus"}</DialogTitle>
                <DialogDescription>
                  {editingBus ? "Update bus information" : "Enter bus details to add to the fleet"}
                </DialogDescription>
              </DialogHeader>
              <Form {...busForm}>
                <form onSubmit={busForm.handleSubmit(onSubmitBus)} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={busForm.control}
                      name="busNumber"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Bus Number</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g., PB-42-A-1234" {...field} data-testid="input-bus-number" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={busForm.control}
                      name="model"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Bus Model</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g., Volvo AC 45-seater" {...field} value={field.value || ""} data-testid="input-bus-model" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <FormField
                      control={busForm.control}
                      name="capacity"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Capacity</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="45" {...field} data-testid="input-bus-capacity" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={busForm.control}
                      name="routeId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Route</FormLabel>
                          <Select onValueChange={(value) => field.onChange(value ? parseInt(value) : undefined)} value={field.value?.toString()}>
                            <FormControl>
                              <SelectTrigger data-testid="select-bus-route">
                                <SelectValue placeholder="Select route" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="">No route assigned</SelectItem>
                              {routes.map((route: any) => (
                                <SelectItem key={route.id} value={route.id.toString()}>
                                  {route.routeNumber} - {route.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={busForm.control}
                      name="driverId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Driver</FormLabel>
                          <Select onValueChange={(value) => field.onChange(value ? parseInt(value) : undefined)} value={field.value?.toString()}>
                            <FormControl>
                              <SelectTrigger data-testid="select-bus-driver">
                                <SelectValue placeholder="Select driver" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="">No driver assigned</SelectItem>
                              {drivers.filter((driver: any) => driver.isActive).map((driver: any) => (
                                <SelectItem key={driver.id} value={driver.id.toString()}>
                                  {driver.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={busForm.control}
                    name="status"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Status</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-bus-status">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="active">Active</SelectItem>
                            <SelectItem value="maintenance">Maintenance</SelectItem>
                            <SelectItem value="inactive">Inactive</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Features */}
                  <div className="space-y-3">
                    <Label>Bus Features</Label>
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={busForm.control}
                        name="hasAC"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                            <FormControl>
                              <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                                data-testid="checkbox-bus-ac"
                              />
                            </FormControl>
                            <div className="space-y-1 leading-none">
                              <FormLabel>Air Conditioning</FormLabel>
                            </div>
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={busForm.control}
                        name="hasWifi"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                            <FormControl>
                              <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                                data-testid="checkbox-bus-wifi"
                              />
                            </FormControl>
                            <div className="space-y-1 leading-none">
                              <FormLabel>WiFi</FormLabel>
                            </div>
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={busForm.control}
                        name="hasCCTV"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                            <FormControl>
                              <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                                data-testid="checkbox-bus-cctv"
                              />
                            </FormControl>
                            <div className="space-y-1 leading-none">
                              <FormLabel>CCTV Camera</FormLabel>
                            </div>
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={busForm.control}
                        name="isWomenOnly"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                            <FormControl>
                              <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                                data-testid="checkbox-bus-women-only"
                              />
                            </FormControl>
                            <div className="space-y-1 leading-none">
                              <FormLabel>Women-Only Service</FormLabel>
                            </div>
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>

                  <div className="flex justify-end space-x-2">
                    <Button type="button" variant="outline" onClick={() => {
                      setIsAddBusOpen(false);
                      setEditingBus(null);
                      busForm.reset();
                    }}>
                      Cancel
                    </Button>
                    <Button type="submit" disabled={createBusMutation.isPending || updateBusMutation.isPending} data-testid="button-save-bus">
                      {(createBusMutation.isPending || updateBusMutation.isPending) ? (
                        <>
                          <i className="fas fa-spinner fa-spin mr-2"></i>
                          {editingBus ? "Updating..." : "Adding..."}
                        </>
                      ) : (
                        editingBus ? "Update Bus" : "Add Bus"
                      )}
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center space-x-4">
            <div className="flex-1">
              <Input
                placeholder="Search by bus number or model..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="max-w-md"
                data-testid="input-search-buses"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40" data-testid="select-status-filter">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="maintenance">Maintenance</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Fleet Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Buses</p>
                <p className="text-2xl font-bold">{buses.length}</p>
              </div>
              <i className="fas fa-bus text-primary text-xl"></i>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Buses</p>
                <p className="text-2xl font-bold text-secondary">
                  {buses.filter((bus: any) => bus.status === "active").length}
                </p>
              </div>
              <i className="fas fa-check-circle text-secondary text-xl"></i>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Women-Only</p>
                <p className="text-2xl font-bold text-purple-600">
                  {buses.filter((bus: any) => bus.isWomenOnly).length}
                </p>
              </div>
              <i className="fas fa-female text-purple-600 text-xl"></i>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">In Maintenance</p>
                <p className="text-2xl font-bold text-amber-600">
                  {buses.filter((bus: any) => bus.status === "maintenance").length}
                </p>
              </div>
              <i className="fas fa-wrench text-amber-600 text-xl"></i>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bus Fleet Table */}
      <Card>
        <CardHeader>
          <CardTitle>Fleet Overview</CardTitle>
          <CardDescription>
            Manage your bus fleet with real-time status and driver assignments
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredBuses.length === 0 ? (
            <div className="text-center py-8">
              <i className="fas fa-bus text-4xl text-muted-foreground mb-4"></i>
              <p className="text-muted-foreground">
                {searchTerm || statusFilter !== "all" ? "No buses match your search criteria" : "No buses in the fleet"}
              </p>
              {!searchTerm && statusFilter === "all" && (
                <Button onClick={() => setIsAddBusOpen(true)} className="mt-4">
                  <i className="fas fa-plus mr-2"></i>
                  Add Your First Bus
                </Button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Bus Details</TableHead>
                    <TableHead>Route</TableHead>
                    <TableHead>Driver</TableHead>
                    <TableHead>Features</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredBuses.map((bus: any) => {
                    const driver = getDriverForBus(bus.driverId);
                    const route = getRouteForBus(bus.routeId);
                    
                    return (
                      <TableRow key={bus.id}>
                        <TableCell>
                          <div className="flex items-center space-x-3">
                            <div className={cn(
                              "w-10 h-10 rounded-lg flex items-center justify-center",
                              bus.isWomenOnly ? "bg-purple-100" : "bg-primary/10"
                            )}>
                              <i className={cn(
                                "fas fa-bus",
                                bus.isWomenOnly ? "text-purple-600" : "text-primary"
                              )}></i>
                            </div>
                            <div>
                              <div className="flex items-center space-x-2">
                                <p className="font-medium">{bus.busNumber}</p>
                                {bus.isWomenOnly && (
                                  <Badge className="bg-purple-100 text-purple-800 text-xs">
                                    <i className="fas fa-female mr-1"></i>Women
                                  </Badge>
                                )}
                              </div>
                              <p className="text-sm text-muted-foreground">
                                {bus.model} • {bus.capacity} seats
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        
                        <TableCell>
                          {route ? (
                            <div>
                              <p className="font-medium">{route.routeNumber}</p>
                              <p className="text-sm text-muted-foreground">{route.name}</p>
                            </div>
                          ) : (
                            <span className="text-muted-foreground">Unassigned</span>
                          )}
                        </TableCell>
                        
                        <TableCell>
                          {driver ? (
                            <div className="flex items-center space-x-2">
                              <Avatar className="w-8 h-8">
                                <AvatarImage src={driver.profileImageUrl} alt={driver.name} />
                                <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                                  {driver.name.split(' ').map((n: string) => n[0]).join('')}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="font-medium text-sm">{driver.name}</p>
                                <p className="text-xs text-muted-foreground">
                                  {driver.experience}y exp
                                </p>
                              </div>
                            </div>
                          ) : (
                            <span className="text-muted-foreground">Unassigned</span>
                          )}
                        </TableCell>
                        
                        <TableCell>
                          <div className="flex space-x-1">
                            {bus.hasAC && (
                              <Badge variant="outline" className="text-xs">
                                <i className="fas fa-snowflake mr-1"></i>AC
                              </Badge>
                            )}
                            {bus.hasCCTV && (
                              <Badge variant="outline" className="text-xs">
                                <i className="fas fa-video mr-1"></i>CCTV
                              </Badge>
                            )}
                            {bus.hasWifi && (
                              <Badge variant="outline" className="text-xs">
                                <i className="fas fa-wifi mr-1"></i>WiFi
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        
                        <TableCell>
                          <Badge className={getStatusColor(bus.status)}>
                            {bus.status}
                          </Badge>
                        </TableCell>
                        
                        <TableCell>
                          <div className="flex space-x-1">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleEditBus(bus)}
                              data-testid={`button-edit-bus-${bus.id}`}
                            >
                              <i className="fas fa-edit"></i>
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              data-testid={`button-track-bus-${bus.id}`}
                            >
                              <i className="fas fa-map-marker-alt"></i>
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="text-destructive hover:text-destructive"
                                  data-testid={`button-delete-bus-${bus.id}`}
                                >
                                  <i className="fas fa-trash"></i>
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Delete Bus</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Are you sure you want to delete bus {bus.busNumber}? This action cannot be undone.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => handleDeleteBus(bus.id)}
                                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                  >
                                    Delete
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
