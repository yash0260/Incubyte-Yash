export type Category = "CONCERT" | "CONFERENCE" | "SPORTS" | "THEATRE";
export interface Event {
  id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: Category;
  startsAt: string;
  ticketPricePaise: number;
  seatsAvailable: number;
}
