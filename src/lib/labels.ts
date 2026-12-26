import type { PlanCode, ReferralStatus, SubscriptionStatus } from "@/generated/prisma/enums";
import type { MemberStatus } from "./dates";
import { site } from "./site";

export const planLabel: Record<PlanCode, string> = { MONTHLY: "Monthly", QUARTERLY: "Quarterly", YEARLY: "Yearly" };
export const statusLabel: Record<MemberStatus, string> = {
  ACTIVE: "Active", EXPIRING: "Expiring soon", EXPIRED: "Expired", UNPAID: "Awaiting payment", DEACTIVATED: "Deactivated",
};
export const referralLabel: Record<ReferralStatus, string> = { PENDING: "Pending", ELIGIBLE: "Eligible", REWARDED: "Rewarded" };
export const paymentLabel: Record<SubscriptionStatus, string> = { PENDING: "Unpaid", CONFIRMED: "Paid", CANCELLED: "Cancelled" };

export const money = (amount: number, locale = "en") =>
  `${new Intl.NumberFormat(locale === "fr" ? "fr-FR" : "en-US").format(amount)} ${site.currency}`;

export const adminErrors: Record<string, string> = {
  name: "Enter a name of 2 to 80 characters.",
  phone: "Enter a valid phone number, for example 06 12 34 56 78.",
  plan: "Choose a plan.",
  date: "Enter a valid date.",
  price: "Enter a whole amount above 0.",
  email: "Enter a valid email address.",
  password: "Enter your password.",
  tooLong: "This text is too long.",
  required: "This field is required.",
  form: "Check the highlighted fields.",
};
