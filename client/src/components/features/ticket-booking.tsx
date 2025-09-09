import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { QRCode } from "@/components/ui/qr-code";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertTicketSchema } from "@shared/schema";
import { z } from "zod";
import { cn } from "@/lib/utils";

const bookingFormSchema = z.object({
  from: z.string().min(1, "Starting location is required"),
  to: z.string().min(1, "Destination is required"),
  travelDate: z.string().min(1, "Travel date is required"),
  passengers: z.string().default("1"),
  womenOnlyPreferred: z.boolean().default(false),
  acBusPreferred: z.boolean().default(false),
  directRoutePreferred: z.boolean().default(false),
});

type BookingFormData = z.infer<typeof bookingFormSchema>;

interface TicketData {
  id: string;
  busId: number;
  routeId: number;
  seatNumber: string;
  price: string;
  travelDate: string;
  qrCode?: string;
  busDetails?: any;
  driverDetails?: any;
}

export default function TicketBooking() {
  const [bookingStep, setBookingStep] = useState<"search" | "select" | "seats" | "payment" | "confirmation">("search");
  const [selectedBus, setSelectedBus] = useState<any>(null);
  const [selectedSeat, setSelectedSeat] = useState<string | null>(null);
  const [bookedTicket, setBookedTicket] = useState<TicketData | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<BookingFormData>({
    resolver: zodResolver(bookingFormSchema),
    defaultValues: {
      from: "",
      to: "",
      travelDate: new Date().toISOString().split('T')[0],
      passengers: "1",
      womenOnlyPreferred: false,
      acBusPreferred: false,
      directRoutePreferred: false,
    },
  });

  // Fetch available buses
  const { data: buses = [] } = useQuery({
    queryKey: ["/api/buses"],
  });

  // Fetch routes for context
  const { data: routes = [] } = useQuery({
    queryKey: ["/api/routes"],
  });

  // Fetch drivers for bus details
  const { data: drivers = [] } = useQuery({
    queryKey: ["/api/drivers"],
    enabled: !!selectedBus,
  });

  // Fetch user's tickets
  const { data: userTickets = [] } = useQuery({
    queryKey: ["/api/tickets"],
  });

  // Book ticket mutation
  const bookTicketMutation = useMutation({
    mutationFn: async (ticketData: any) => {
      return await apiRequest("POST", "/api/tickets", ticketData);
    },
    onSuccess: (response: any) => {
      setBookedTicket(response);
      setBookingStep("confirmation");
      toast({
        title: "Ticket Booked Successfully!",
        description: "Your QR code has been generated. Save it for boarding.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/tickets"] });
    },
    onError: (error: any) => {
      toast({
        title: "Booking Failed",
        description: "Failed to book ticket. Please try again.",
        variant: "destructive",
      });
      console.error("Booking error:", error);
    },
  });

  const handleSearch = (data: BookingFormData) => {
    // In a real app, this would filter buses based on search criteria
    setBookingStep("select");
    toast({
      title: "Searching Buses",
      description: `Found ${buses.length} available buses for your route.`,
    });
  };

  const handleBusSelect = (bus: any) => {
    setSelectedBus(bus);
    setBookingStep("seats");
  };

  const handleSeatSelect = (seatNumber: string) => {
    setSelectedSeat(seatNumber);
  };

  const handlePayment = () => {
    if (!selectedBus || !selectedSeat) return;

    const ticketData = {
      busId: selectedBus.id,
      routeId: selectedBus.routeId,
      seatNumber: selectedSeat,
      price: "25.00", // Mock price
      travelDate: new Date(form.getValues("travelDate")).toISOString(),
    };

    bookTicketMutation.mutate(ticketData);
  };

  // Mock available buses with enhanced data
  const mockBuses = buses.map((bus: any) => ({
    ...bus,
    route: routes.find((r: any) => r.id === bus.routeId),
    driver: drivers.find((d: any) => d.id === bus.driverId),
    eta: Math.floor(Math.random() * 15) + 5, // 5-19 minutes
    price: bus.isWomenOnly ? 35 : 25,
    availableSeats: Math.floor(Math.random() * 20) + 10, // 10-29 seats
  }));

  // Mock seat layout
  const generateSeatLayout = () => {
    const seats = [];
    const rows = 12;
    const seatsPerRow = 4;
    const occupiedSeats = ["A2", "B3", "D5", "C8", "A10"]; // Mock occupied seats

    for (let row = 1; row <= rows; row++) {
      const rowSeats = [];
      const seatLetters = ["A", "B", "C", "D"];
      
      for (let i = 0; i < seatsPerRow; i++) {
        const seatNumber = `${seatLetters[i]}${row}`;
        rowSeats.push({
          number: seatNumber,
          isOccupied: occupiedSeats.includes(seatNumber),
          isSelected: selectedSeat === seatNumber,
        });
      }
      seats.push(rowSeats);
    }
    return seats;
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground mb-2">Book Bus Ticket</h2>
        <p className="text-muted-foreground">
          Safe and secure bus booking with QR code tickets
        </p>
      </div>

      {/* Booking Steps Progress */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-2">
        {[
          { key: "search", label: "Search", icon: "search" },
          { key: "select", label: "Select Bus", icon: "bus" },
          { key: "seats", label: "Choose Seat", icon: "couch" },
          { key: "payment", label: "Payment", icon: "credit-card" },
          { key: "confirmation", label: "Ticket", icon: "ticket-alt" },
        ].map((step, index) => (
          <div key={step.key} className="flex items-center">
            <div className={cn(
              "w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium",
              bookingStep === step.key || (index < ["search", "select", "seats", "payment", "confirmation"].indexOf(bookingStep)) 
                ? "bg-primary text-primary-foreground" 
                : "bg-muted text-muted-foreground"
            )}>
              <i className={`fas fa-${step.icon}`}></i>
            </div>
            <span className="ml-2 text-sm font-medium whitespace-nowrap">{step.label}</span>
            {index < 4 && (
              <div className={cn(
                "w-8 h-px mx-4",
                index < ["search", "select", "seats", "payment", "confirmation"].indexOf(bookingStep) 
                  ? "bg-primary" 
                  : "bg-muted"
              )}></div>
            )}
          </div>
        ))}
      </div>

      {/* Search Form */}
      {bookingStep === "search" && (
        <Card>
          <CardHeader>
            <CardTitle>Plan Your Journey</CardTitle>
            <CardDescription>Enter your travel details to find available buses</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleSearch)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <FormField
                    control={form.control}
                    name="from"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>From</FormLabel>
                        <FormControl>
                          <Input placeholder="Departure city" {...field} data-testid="input-from" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="to"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>To</FormLabel>
                        <FormControl>
                          <Input placeholder="Destination city" {...field} data-testid="input-to" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="travelDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Travel Date</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} data-testid="input-travel-date" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="passengers"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Passengers</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-passengers">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="1">1 Passenger</SelectItem>
                            <SelectItem value="2">2 Passengers</SelectItem>
                            <SelectItem value="3">3 Passengers</SelectItem>
                            <SelectItem value="4">4+ Passengers</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Preferences */}
                <div className="space-y-3">
                  <Label>Travel Preferences</Label>
                  <div className="flex flex-wrap gap-4">
                    <FormField
                      control={form.control}
                      name="womenOnlyPreferred"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              data-testid="checkbox-women-only"
                            />
                          </FormControl>
                          <div className="space-y-1 leading-none">
                            <FormLabel>Women-Only Buses</FormLabel>
                          </div>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="acBusPreferred"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              data-testid="checkbox-ac-bus"
                            />
                          </FormControl>
                          <div className="space-y-1 leading-none">
                            <FormLabel>AC Buses</FormLabel>
                          </div>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="directRoutePreferred"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              data-testid="checkbox-direct-route"
                            />
                          </FormControl>
                          <div className="space-y-1 leading-none">
                            <FormLabel>Direct Routes Only</FormLabel>
                          </div>
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                <Button type="submit" size="lg" className="w-full" data-testid="button-search-buses">
                  <i className="fas fa-search mr-2"></i>
                  Search Available Buses
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      )}

      {/* Bus Selection */}
      {bookingStep === "select" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Available Buses</h3>
            <Button variant="outline" onClick={() => setBookingStep("search")} data-testid="button-back-to-search">
              <i className="fas fa-arrow-left mr-2"></i>
              Back to Search
            </Button>
          </div>

          {mockBuses.slice(0, 3).map((bus) => (
            <Card key={bus.id} className={cn(
              "hover-elevate cursor-pointer transition-all",
              bus.isWomenOnly && "border-purple-200 bg-purple-50/30"
            )}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-4">
                    <div className={cn(
                      "w-16 h-16 rounded-lg flex items-center justify-center",
                      bus.isWomenOnly ? "bg-purple-100" : "bg-primary/10"
                    )}>
                      <i className={cn(
                        "fas fa-bus text-2xl",
                        bus.isWomenOnly ? "text-purple-600" : "text-primary"
                      )}></i>
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <h3 className="text-lg font-semibold">{bus.busNumber}</h3>
                        {bus.isWomenOnly && (
                          <Badge className="bg-purple-100 text-purple-800">
                            <i className="fas fa-female mr-1"></i>Women Only
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {bus.route?.name || `Route ${bus.route?.routeNumber}`}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {bus.model} • {bus.capacity} seats • ETA: {bus.eta} min
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-foreground">₹{bus.price}</p>
                    <p className="text-xs text-muted-foreground">per seat</p>
                  </div>
                </div>

                {/* Driver Information */}
                {bus.driver && (
                  <div className="bg-muted/50 rounded-lg p-4 mb-4">
                    <h4 className="font-medium text-foreground mb-2">Driver Information</h4>
                    <div className="flex items-center space-x-3">
                      <Avatar className="w-12 h-12">
                        <AvatarImage src={bus.driver.profileImageUrl} alt={bus.driver.name} />
                        <AvatarFallback className="bg-primary text-primary-foreground">
                          {bus.driver.name.split(' ').map((n: string) => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium text-foreground">{bus.driver.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {bus.driver.experience} years experience
                        </p>
                        <div className="flex items-center mt-1">
                          <div className="flex text-yellow-400">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <i 
                                key={star}
                                className={`fas fa-star text-xs ${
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

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4 text-sm">
                    <div className="flex items-center space-x-1">
                      <i className="fas fa-couch text-secondary"></i>
                      <span>{bus.availableSeats} seats available</span>
                    </div>
                    {bus.hasAC && (
                      <div className="flex items-center space-x-1">
                        <i className="fas fa-snowflake text-blue-500"></i>
                        <span>AC</span>
                      </div>
                    )}
                    {bus.hasCCTV && (
                      <div className="flex items-center space-x-1">
                        <i className="fas fa-video text-green-500"></i>
                        <span>CCTV</span>
                      </div>
                    )}
                  </div>
                  <Button 
                    onClick={() => handleBusSelect(bus)}
                    data-testid={`button-select-bus-${bus.id}`}
                  >
                    <i className="fas fa-check mr-2"></i>
                    Select This Bus
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Seat Selection */}
      {bookingStep === "seats" && selectedBus && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Select Your Seat</h3>
            <Button variant="outline" onClick={() => setBookingStep("select")} data-testid="button-back-to-buses">
              <i className="fas fa-arrow-left mr-2"></i>
              Back to Buses
            </Button>
          </div>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Bus: {selectedBus.busNumber}</CardTitle>
                  <CardDescription>Choose your preferred seat</CardDescription>
                </div>
                <div className="text-right">
                  <p className="text-xl font-bold">₹{selectedBus.price}</p>
                  <p className="text-sm text-muted-foreground">per seat</p>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {/* Seat Map */}
              <div className="max-w-md mx-auto">
                {/* Driver Section */}
                <div className="text-center mb-6">
                  <div className="w-16 h-8 bg-muted rounded-t-xl mx-auto mb-2 flex items-center justify-center">
                    <i className="fas fa-steering-wheel text-muted-foreground"></i>
                  </div>
                  <p className="text-xs text-muted-foreground">Driver</p>
                </div>

                {/* Seats */}
                <div className="space-y-2">
                  {generateSeatLayout().map((row, rowIndex) => (
                    <div key={rowIndex} className="flex justify-center space-x-2">
                      {row.map((seat, seatIndex) => (
                        <button
                          key={seat.number}
                          onClick={() => !seat.isOccupied && handleSeatSelect(seat.number)}
                          disabled={seat.isOccupied}
                          className={cn(
                            "w-8 h-8 rounded text-xs font-medium transition-all",
                            seat.isOccupied 
                              ? "bg-destructive/20 text-destructive cursor-not-allowed" 
                              : seat.isSelected
                              ? "bg-primary text-primary-foreground"
                              : "bg-secondary/20 text-secondary hover:bg-secondary/30",
                            seatIndex === 1 && "mr-4" // Aisle space
                          )}
                          data-testid={`seat-${seat.number}`}
                        >
                          {seat.number}
                        </button>
                      ))}
                    </div>
                  ))}
                </div>

                {/* Legend */}
                <div className="flex justify-center space-x-6 mt-6 text-xs">
                  <div className="flex items-center">
                    <div className="w-4 h-4 bg-secondary/20 rounded mr-2"></div>
                    <span>Available</span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-4 h-4 bg-primary rounded mr-2"></div>
                    <span>Selected</span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-4 h-4 bg-destructive/20 rounded mr-2"></div>
                    <span>Occupied</span>
                  </div>
                </div>

                {selectedSeat && (
                  <div className="mt-6 text-center">
                    <p className="text-sm mb-4">
                      Selected Seat: <span className="font-semibold text-primary">{selectedSeat}</span>
                    </p>
                    <Button 
                      onClick={() => setBookingStep("payment")}
                      size="lg"
                      data-testid="button-proceed-payment"
                    >
                      <i className="fas fa-credit-card mr-2"></i>
                      Proceed to Payment
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Payment */}
      {bookingStep === "payment" && selectedBus && selectedSeat && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Payment & Confirmation</h3>
            <Button variant="outline" onClick={() => setBookingStep("seats")} data-testid="button-back-to-seats">
              <i className="fas fa-arrow-left mr-2"></i>
              Back to Seats
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Booking Summary */}
            <Card>
              <CardHeader>
                <CardTitle>Booking Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Bus:</span>
                    <span className="font-medium">{selectedBus.busNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Route:</span>
                    <span className="font-medium">{selectedBus.route?.name || 'Unknown Route'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Seat:</span>
                    <span className="font-medium">{selectedSeat}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Travel Date:</span>
                    <span className="font-medium">{form.getValues("travelDate")}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Driver:</span>
                    <span className="font-medium">{selectedBus.driver?.name || 'TBD'}</span>
                  </div>
                  <hr className="my-3" />
                  <div className="flex justify-between font-semibold text-base">
                    <span>Total Amount:</span>
                    <span>₹{selectedBus.price}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Payment Method */}
            <Card>
              <CardHeader>
                <CardTitle>Payment Method</CardTitle>
              </CardHeader>
              <CardContent>
                <RadioGroup defaultValue="upi" className="space-y-3">
                  <div className="flex items-center space-x-3 p-3 border border-border rounded-lg">
                    <RadioGroupItem value="upi" id="upi" />
                    <Label htmlFor="upi" className="flex items-center cursor-pointer flex-1">
                      <i className="fas fa-mobile-alt text-green-600 mr-3"></i>
                      <div>
                        <p className="font-medium">UPI Payment</p>
                        <p className="text-xs text-muted-foreground">Pay with any UPI app</p>
                      </div>
                    </Label>
                  </div>

                  <div className="flex items-center space-x-3 p-3 border border-border rounded-lg">
                    <RadioGroupItem value="card" id="card" />
                    <Label htmlFor="card" className="flex items-center cursor-pointer flex-1">
                      <i className="fas fa-credit-card text-blue-600 mr-3"></i>
                      <div>
                        <p className="font-medium">Credit/Debit Card</p>
                        <p className="text-xs text-muted-foreground">Visa, Mastercard, RuPay</p>
                      </div>
                    </Label>
                  </div>

                  <div className="flex items-center space-x-3 p-3 border border-border rounded-lg">
                    <RadioGroupItem value="wallet" id="wallet" />
                    <Label htmlFor="wallet" className="flex items-center cursor-pointer flex-1">
                      <i className="fas fa-wallet text-purple-600 mr-3"></i>
                      <div>
                        <p className="font-medium">Digital Wallet</p>
                        <p className="text-xs text-muted-foreground">Paytm, PhonePe, etc.</p>
                      </div>
                    </Label>
                  </div>
                </RadioGroup>

                <Button 
                  onClick={handlePayment}
                  disabled={bookTicketMutation.isPending}
                  className="w-full mt-6"
                  size="lg"
                  data-testid="button-complete-booking"
                >
                  {bookTicketMutation.isPending ? (
                    <>
                      <i className="fas fa-spinner fa-spin mr-2"></i>
                      Processing Payment...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-lock mr-2"></i>
                      Complete Booking - ₹{selectedBus.price}
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* Confirmation & QR Code */}
      {bookingStep === "confirmation" && bookedTicket && (
        <div className="space-y-6">
          <div className="text-center">
            <i className="fas fa-check-circle text-5xl text-secondary mb-4"></i>
            <h2 className="text-2xl font-bold text-secondary mb-2">Booking Confirmed!</h2>
            <p className="text-muted-foreground">Your digital ticket is ready for use</p>
          </div>

          <Card className="max-w-md mx-auto">
            <CardContent className="p-6 text-center">
              <div className="mb-6">
                <h3 className="font-bold text-lg mb-1">TrackBus Safe</h3>
                <p className="text-sm text-muted-foreground">Digital Bus Ticket</p>
              </div>

              {/* QR Code */}
              {bookedTicket.qrCode && (
                <div className="mb-6">
                  <img 
                    src={bookedTicket.qrCode} 
                    alt="Ticket QR Code"
                    className="w-32 h-32 mx-auto border border-border rounded"
                    data-testid="ticket-qr-code"
                  />
                </div>
              )}

              {/* Ticket Details */}
              <div className="space-y-2 text-sm border-t border-border pt-4">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Ticket ID:</span>
                  <span className="font-mono">{bookedTicket.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Bus:</span>
                  <span>{selectedBus?.busNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Seat:</span>
                  <span>{bookedTicket.seatNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Amount:</span>
                  <span>₹{bookedTicket.price}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Date:</span>
                  <span>{new Date(bookedTicket.travelDate).toLocaleDateString()}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-center space-x-4">
            <Button variant="outline" data-testid="button-download-ticket">
              <i className="fas fa-download mr-2"></i>
              Download
            </Button>
            <Button variant="outline" data-testid="button-email-ticket">
              <i className="fas fa-envelope mr-2"></i>
              Email
            </Button>
            <Button variant="outline" data-testid="button-share-ticket">
              <i className="fas fa-share mr-2"></i>
              Share
            </Button>
          </div>

          {/* Important Instructions */}
          <Card className="bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
            <CardContent className="p-4">
              <h4 className="font-medium text-blue-800 dark:text-blue-200 mb-2">
                <i className="fas fa-info-circle mr-2"></i>
                Important Instructions
              </h4>
              <ul className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
                <li>• Show this QR code to the driver when boarding</li>
                <li>• Arrive at the bus stop 5 minutes before departure</li>
                <li>• Keep your phone charged for the digital ticket</li>
                <li>• Contact support for any issues: 1800-XXX-XXXX</li>
              </ul>
            </CardContent>
          </Card>

          <div className="text-center">
            <Button onClick={() => {
              setBookingStep("search");
              setSelectedBus(null);
              setSelectedSeat(null);
              setBookedTicket(null);
              form.reset();
            }} data-testid="button-book-another">
              <i className="fas fa-plus mr-2"></i>
              Book Another Ticket
            </Button>
          </div>
        </div>
      )}

      {/* Recent Bookings Sidebar */}
      {userTickets.length > 0 && bookingStep === "search" && (
        <Card>
          <CardHeader>
            <CardTitle>Recent Bookings</CardTitle>
            <CardDescription>Your previously booked tickets</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {userTickets.slice(0, 3).map((ticket: any) => (
                <div key={ticket.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div>
                    <p className="font-medium text-sm">Ticket #{ticket.id.slice(0, 8)}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(ticket.travelDate).toLocaleDateString()} • Seat {ticket.seatNumber}
                    </p>
                  </div>
                  <Badge variant={
                    ticket.status === "completed" ? "default" :
                    ticket.status === "confirmed" ? "secondary" :
                    "outline"
                  }>
                    {ticket.status}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
