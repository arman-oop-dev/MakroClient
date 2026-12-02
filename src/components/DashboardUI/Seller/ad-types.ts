export type AdStatus = "pending" | "approved" | "rejected";

export type Ad = {
  _id: string;
  title: string;
  description?: string;
  category?: string;
  price: number;
  rentType?: "hour" | "day" | "week" | "month";
  location?: string;
  quantity?: number;
  image: string;
  status: AdStatus;
  createdAt?: string;
  updatedAt?: string;
};
