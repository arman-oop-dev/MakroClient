import { cn } from "cn";
import {
  AlertCircle,
  CalendarCheck2,
  CheckCircle2,
  Clock3,
  CreditCard,
  Package,
  ReceiptText,
  Users,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import { redirect } from "next/navigation";

import { getDashboardSession } from "@/app/api/Session/GetDashboardSession";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatPaymentDate, formatUsd } from "@/lib/payment";
import {
  getAllRentalsForAdmin,
  type AdminRentalRecord,
} from "@/lib/rental-store";

const normalizeStatus = (status: string) => status.trim().toLowerCase();

const successStatuses = new Set([
  "paid",
  "confirmed",
  "active",
  "completed",
  "approved",
]);
const pendingStatuses = new Set(["pending", "processing", "unpaid"]);
const negativeStatuses = new Set([
  "cancelled",
  "canceled",
  "rejected",
  "failed",
  "refunded",
]);

type StatusKind = "success" | "pending" | "negative" | "unknown";

const statusIcons: Record<StatusKind, LucideIcon> = {
  success: CheckCircle2,
  pending: Clock3,
  negative: XCircle,
  unknown: AlertCircle,
};

const statusTones: Record<StatusKind, string> = {
  success:
    "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300",
  negative:
    "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-300",
  pending:
    "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300",
  unknown: "border-border bg-muted text-muted-foreground",
};

const getStatusKind = (status: string): StatusKind => {
  const normalized = normalizeStatus(status);

  if (successStatuses.has(normalized)) return "success";
  if (negativeStatuses.has(normalized)) return "negative";
  if (pendingStatuses.has(normalized)) return "pending";
  return "unknown";
};

const formatStatusLabel = (status: string) => {
  const normalized = normalizeStatus(status);

  if (!normalized) return "Unknown";
  if (normalized === "missing") return "Missing";

  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
};

const StatusBadge = ({ status }: { status: string }) => {
  const kind = getStatusKind(status);
  const Icon = statusIcons[kind];

  return (
    <Badge
      variant="outline"
      className={cn("h-6 gap-1 px-2", statusTones[kind])}
    >
      <Icon className="size-3" aria-hidden="true" />
      {formatStatusLabel(status)}
    </Badge>
  );
};

const StatCard = ({
  label,
  value,
  icon: Icon,
  tone,
}: {
  label: string;
  value: string | number;
  icon: LucideIcon;
  tone: string;
}) => (
  <Card>
    <CardHeader className="flex flex-row items-center justify-between gap-3 pb-2">
      <CardTitle className="text-sm font-medium text-muted-foreground">
        {label}
      </CardTitle>
      <div
        className={cn(
          "flex size-8 items-center justify-center rounded-lg border",
          tone,
        )}
      >
        <Icon className="size-4" aria-hidden="true" />
      </div>
    </CardHeader>
    <CardContent>
      <p className="text-2xl font-semibold tracking-tight">{value}</p>
    </CardContent>
  </Card>
);

const EquipmentCell = ({ rental }: { rental: AdminRentalRecord }) => (
  <div className="flex items-center gap-3">
    <div className="relative size-11 shrink-0 overflow-hidden rounded-lg border bg-muted">
      {rental.equipmentImage ? (
        <Image
          src={rental.equipmentImage}
          alt={`${rental.equipmentTitle} preview`}
          fill
          unoptimized
          sizes="44px"
          className="object-cover"
        />
      ) : (
        <div className="flex size-full items-center justify-center text-muted-foreground">
          <Package className="size-5" aria-hidden="true" />
        </div>
      )}
    </div>
    <div className="min-w-0">
      <p className="truncate font-medium text-foreground">
        {rental.equipmentTitle}
      </p>
      {rental.equipmentCategory && (
        <p className="mt-0.5 text-xs capitalize text-muted-foreground">
          {rental.equipmentCategory}
        </p>
      )}
    </div>
  </div>
);

const AllRentals = async () => {
  const session = await getDashboardSession();

  if (!session?.user) {
    redirect(
      `/?signIn=1&redirectTo=${encodeURIComponent("/dashboard/admin/all-rentals")}`,
    );
  }

  if (session.user.role?.toLowerCase() !== "admin") {
    redirect("/dashboard");
  }

  const rentals = await getAllRentalsForAdmin();
  const paidRentals = rentals.filter(
    (rental) => normalizeStatus(rental.paymentStatus) === "paid",
  );
  const totalRevenue = paidRentals.reduce(
    (total, rental) => total + rental.amountCents,
    0,
  );
  const uniqueCustomers = new Set(
    rentals.map((rental) => rental.customerEmail || rental.customerName),
  ).size;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total rentals"
          value={rentals.length}
          icon={CalendarCheck2}
          tone="border-primary/20 bg-primary/10 text-primary"
        />
        <StatCard
          label="Paid bookings"
          value={paidRentals.length}
          icon={CheckCircle2}
          tone="border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300"
        />
        <StatCard
          label="Rental revenue"
          value={formatUsd(totalRevenue)}
          icon={CreditCard}
          tone="border-sky-500/25 bg-sky-500/10 text-sky-600 dark:text-sky-300"
        />
        <StatCard
          label="Customers"
          value={uniqueCustomers}
          icon={Users}
          tone="border-violet-500/25 bg-violet-500/10 text-violet-600 dark:text-violet-300"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All rentals</CardTitle>
          <CardDescription>
            Every rental booking with its customer, owner, equipment, duration,
            amount, and current payment and booking status.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {rentals.length === 0 ? (
            <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border py-14 text-center">
              <div className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <ReceiptText className="size-6" aria-hidden="true" />
              </div>
              <div>
                <p className="font-medium">No rentals yet</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Confirmed rental bookings will appear here after checkout.
                </p>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-muted/40">
                  <TableRow>
                    <TableHead className="pl-4">Date</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Owner</TableHead>
                    <TableHead>Equipment</TableHead>
                    <TableHead>Duration</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Payment</TableHead>
                    <TableHead className="pr-4">Booking</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rentals.map((rental) => (
                    <TableRow key={rental.id}>
                      <TableCell className="whitespace-nowrap pl-4">
                        {formatPaymentDate(rental.paidAt || rental.createdAt)}
                      </TableCell>
                      <TableCell>
                        <p className="font-medium text-foreground">
                          {rental.customerName}
                        </p>
                        {rental.customerEmail && (
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {rental.customerEmail}
                          </p>
                        )}
                      </TableCell>
                      <TableCell>
                        <p className="font-medium text-foreground">
                          {rental.ownerName}
                        </p>
                        {rental.ownerEmail && (
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {rental.ownerEmail}
                          </p>
                        )}
                      </TableCell>
                      <TableCell className="max-w-64">
                        <EquipmentCell rental={rental} />
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        {rental.rentalDuration}
                      </TableCell>
                      <TableCell className="whitespace-nowrap font-semibold text-primary">
                        {formatUsd(rental.amountCents)}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={rental.paymentStatus} />
                      </TableCell>
                      <TableCell className="pr-4">
                        <StatusBadge status={rental.bookingStatus} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AllRentals;
