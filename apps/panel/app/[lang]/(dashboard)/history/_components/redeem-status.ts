/** Badge text and colour for a physical-delivery (redeem) order status. */
export function redeemStatusLabel(status: string | undefined): string {
  if (status === "DELIVERED") return "تحویل گرفته شده";
  if (status === "REJECTED" || status === "CANCELED") return "رد شده";
  return "در حال آماده سازی";
}

export function redeemStatusColor(status: string | undefined): string {
  if (status === "DELIVERED") return "text-success";
  if (status === "REJECTED" || status === "CANCELED") return "text-destructive";
  return "text-muted-foreground";
}
