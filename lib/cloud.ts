export const cloudPlans = [
  { id: "mini", name: "Mini", gb: 10, month: 149, year: 1499 },
  { id: "pro", name: "Pro", gb: 50, month: 349, year: 3499 },
  { id: "max", name: "Max", gb: 100, month: 599, year: 5999 },
] as const;

export type CloudPlan = typeof cloudPlans[number];
export type Interval = "month" | "year";
export const GB = 1024 ** 3;
export const money = (cents: number) => "$" + (cents / 100).toFixed(2);

export type CloudStatus = {
  used: number;
  limit: number;
  plan?: string;
  interval?: Interval;
  managed: boolean;
  ends?: number;
  canceling?: boolean;
  pending: boolean;
};
