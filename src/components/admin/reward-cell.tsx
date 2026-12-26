import { RewardButton } from "./dialogs";
import { formatDay, toDay, today } from "@/lib/dates";
import { RULES } from "@/lib/errors";
import { rewardDates } from "@/lib/membership";
import type { ReferralStatus } from "@/generated/prisma/enums";

type Props = {
  referral: { id: string; status: ReferralStatus };
  referrer: { name: string; endDate: Date | null; deactivatedAt: Date | null };
  friend: string;
};

/** Works out what the admin will see; giveReward() recalculates and re-checks everything on save. */
export function RewardCell({ referral, referrer, friend }: Props) {
  const { endDate } = referrer;
  return (
    <RewardButton referralId={referral.id} status={referral.status} referrer={referrer.name} friend={friend}
      blocked={referrer.deactivatedAt ? RULES.REFERRER_DEACTIVATED : !endDate ? RULES.REFERRER_NOT_MEMBER : undefined}
      dates={endDate && {
        oldEnd: toDay(endDate), oldEndLabel: formatDay(endDate),
        newEndLabel: formatDay(rewardDates(endDate).newEnd), expired: endDate < today(),
      }} />
  );
}
