export type Booking = {
  id: number;
  booking_reference: string;
  customer?: {
    id: number;
    full_name: string;
    phone?: string | null;
    email?: string | null;
  } | null;
  service_type: string;
  pickup_address: string;
  destination_address: string;
  scheduled_for: string | null;
  status: string;
  estimated_fare: string | number | null;
  final_fare: string | number | null;
  currency: string;
  created_at: string;
  updated_at: string;
};
