export interface Room {
  _id: string;
  roomName: string;
  description: string;
  pricePerNight: number;
  accessibilityFeatures: { key: string; label: string }[];
  images: IRoomImage[];
  isAvailable?: boolean;
  totalRooms?: number;
}

export interface IRoomImage {
  url: string;
  imageDescription: string;
  mainPhoto: boolean;
}
