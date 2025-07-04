export interface Room {
  _id: string;
  roomName: string;
  description: string;
  pricePerNight: number;
  images: IRoomImage[];
}

export interface IRoomImage {
  url: string;
  imageDescription: string;
  mainPhoto: boolean;
}
