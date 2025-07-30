export interface Reservation {
  _id: string;
  userId: string;
  hotelId: string;
  hotelName: string;
  roomId: string;
  roomName: string;
  checkInDate: string; // YYYY-MM-DD format
  checkOutDate: string; // YYYY-MM-DD format
  totalPrice: number;
  status: ReservationStatus;
  guestDetails: {
    primaryGuest: {
      firstName: string;
      lastName: string;
      email: string;
      phone: string;
    };
  };
  specialRequests: string;
  accessibilityNeeds: string[];
  creditCardLast4Digits?: string;
  guests?: number;
  rooms?: number;
}

export type ReservationStatus =
  | "confirmed"
  | "checked_out"
  | "reviewed"
  | "pending_cancellation";
