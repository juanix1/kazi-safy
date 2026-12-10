export function formatKES(amount: number): string {
  return `KES ${Math.round(amount).toLocaleString("en-KE")}`;
}

export function calculateCommissionBreakdown(laborCost: number, materialsCost: number) {
  const commissionRate = 0.1; // 10% commission on labor only
  const platformFee = Math.round(laborCost * commissionRate);
  const carpenterNetPayout = Math.round(laborCost - platformFee + materialsCost);
  const clientTotalEscrow = Math.round(laborCost + materialsCost);

  return {
    laborCost,
    materialsCost,
    platformFee,
    carpenterNetPayout,
    clientTotalEscrow,
  };
}

export function formatRelativeDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString("en-KE", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}