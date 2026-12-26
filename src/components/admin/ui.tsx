import type { ReactNode } from "react";
import type { ReferralStatus, SubscriptionStatus } from "@/generated/prisma/enums";
import { remaining, type MemberStatus } from "@/lib/dates";
import { paymentLabel, referralLabel, statusLabel } from "@/lib/labels";

const tones = {
  good: "text-good", warn: "text-gold", bad: "text-alert", quiet: "text-mute",
};
const Status = ({ tone, children }: { tone: keyof typeof tones; children: ReactNode }) => (
  <span className={`inline-flex items-center gap-2 whitespace-nowrap font-medium ${tones[tone]}`}>
    <span aria-hidden="true" className="size-2 bg-current" />{children}
  </span>
);

export const MemberBadge = ({ status }: { status: MemberStatus }) => (
  <Status tone={({ ACTIVE: "good", EXPIRING: "warn", EXPIRED: "bad", UNPAID: "quiet", DEACTIVATED: "quiet" } as const)[status]}>{statusLabel[status]}</Status>
);
export const ReferralBadge = ({ status }: { status: ReferralStatus }) => (
  <Status tone={({ PENDING: "quiet", ELIGIBLE: "warn", REWARDED: "good" } as const)[status]}>{referralLabel[status]}</Status>
);
export const PaymentBadge = ({ status }: { status: SubscriptionStatus }) => (
  <Status tone={({ PENDING: "warn", CONFIRMED: "good", CANCELLED: "quiet" } as const)[status]}>{paymentLabel[status]}</Status>
);

export function Remaining({ end }: { end: Date | null }) {
  const { months, days } = remaining(end);
  if (!months && !days) return <span className="text-mute">0</span>;
  return <span className="whitespace-nowrap tabular-nums">{months > 0 && `${months} mo`}{months > 0 && days > 0 && " "}{days > 0 && `${days} d`}</span>;
}

export const PageHead = ({ title, children }: { title: ReactNode; children?: ReactNode }) => (
  <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
    <h1 className="text-4xl text-white sm:text-5xl">{title}</h1>{children}
  </div>
);

export const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="mt-10"><h2 className="mb-4 text-2xl text-white">{title}</h2>{children}</section>
);

export const Empty = ({ children }: { children: ReactNode }) => <p className="panel px-5 py-8 text-mute">{children}</p>;

export const Table = ({ head, children, label }: { head: ReactNode[]; children: ReactNode; label: string }) => (
  <div className="panel overflow-x-auto" tabIndex={0} role="region" aria-label={label}>
    <table className="w-full text-start [&_td]:px-4 [&_td]:py-3 [&_th]:px-4 [&_th]:py-3">
      <thead><tr className="border-b border-seam text-sm text-mute">{head.map((h, i) => <th key={i} scope="col" className="whitespace-nowrap text-start font-medium">{h}</th>)}</tr></thead>
      <tbody className="[&>tr+tr]:border-t [&>tr+tr]:border-seam">{children}</tbody>
    </table>
  </div>
);
