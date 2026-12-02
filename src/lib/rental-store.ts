import "server-only";

import { getRentLabel } from "@/lib/booking";
import { getPaymentsDb } from "@/lib/payment-store";

type StoredBooking = {
  _id?: { toString(): string };
  sessionId?: string;
  adId?: string;
  adTitle?: string;
  amountCents?: number;
  currency?: string;
  rentType?: string;
  sellerId?: string;
  userId?: string;
  userEmail?: string;
  status?: string;
  paidAt?: Date;
  createdAt?: Date;
};

type StoredUser = {
  _id: { toString(): string };
  name?: string;
  email?: string;
};

type StoredAd = {
  _id: { toString(): string };
  title?: string;
  image?: string;
  category?: string;
  sellerID?: { toString(): string } | string;
};

type StoredPayment = {
  sessionId?: string;
  status?: string;
  amountCents?: number;
  product?: string;
};

export type AdminRentalRecord = {
  id: string;
  sessionId: string;
  customerName: string;
  customerEmail: string;
  ownerName: string;
  ownerEmail: string;
  adId: string;
  equipmentTitle: string;
  equipmentImage: string;
  equipmentCategory: string;
  rentType: string;
  rentalDuration: string;
  amountCents: number;
  currency: string;
  bookingStatus: string;
  paymentStatus: string;
  paidAt: string;
  createdAt: string;
};

const toIso = (value?: Date | string) => {
  if (!value) return "";

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString();
};

export async function getAllRentalsForAdmin(): Promise<AdminRentalRecord[]> {
  const db = await getPaymentsDb();

  const [bookings, users, ads, payments] = await Promise.all([
    db.collection<StoredBooking>("bookings").find({}).toArray(),
    db
      .collection<StoredUser>("user")
      .find({}, { projection: { name: 1, email: 1 } })
      .toArray(),
    db
      .collection<StoredAd>("adsposts")
      .find({}, { projection: { title: 1, image: 1, category: 1, sellerID: 1 } })
      .toArray(),
    db
      .collection<StoredPayment>("payments")
      .find({}, { projection: { sessionId: 1, status: 1, amountCents: 1, product: 1 } })
      .toArray(),
  ]);

  const usersById = new Map(users.map((user) => [String(user._id), user]));
  const adsById = new Map(ads.map((ad) => [String(ad._id), ad]));
  const paymentsBySession = new Map(
    payments
      .filter((payment) => payment.sessionId)
      .map((payment) => [String(payment.sessionId), payment]),
  );

  const rentals = bookings.map((booking) => {
    const sessionId = String(booking.sessionId ?? "");
    const ad = booking.adId ? adsById.get(String(booking.adId)) : undefined;
    const payment = paymentsBySession.get(sessionId);
    const customer = usersById.get(String(booking.userId ?? ""));
    const sellerId = String(
      booking.sellerId ?? (ad?.sellerID ? String(ad.sellerID) : ""),
    );
    const seller = usersById.get(sellerId);
    const rentType = String(booking.rentType ?? "day");

    return {
      id: booking._id?.toString() ?? sessionId,
      sessionId,
      customerName: customer?.name?.trim() || "Unknown customer",
      customerEmail: customer?.email || booking.userEmail || "",
      ownerName: seller?.name?.trim() || "Unknown owner",
      ownerEmail: seller?.email || "",
      adId: String(booking.adId ?? ""),
      equipmentTitle:
        booking.adTitle?.trim() || ad?.title?.trim() || "Deleted equipment",
      equipmentImage: ad?.image ?? "",
      equipmentCategory: ad?.category ?? "",
      rentType,
      rentalDuration: `1 ${getRentLabel(rentType)}`,
      amountCents: Number(booking.amountCents ?? payment?.amountCents ?? 0),
      currency: String(booking.currency ?? "usd"),
      bookingStatus: String(booking.status ?? "unknown"),
      paymentStatus: payment ? String(payment.status ?? "unknown") : "missing",
      paidAt: toIso(booking.paidAt),
      createdAt: toIso(booking.createdAt),
    };
  });

  return rentals.sort(
    (a, b) =>
      new Date(b.paidAt || b.createdAt).getTime() -
      new Date(a.paidAt || a.createdAt).getTime(),
  );
}
