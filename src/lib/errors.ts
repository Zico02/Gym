export const RULES = {
  NOT_FOUND: "This record no longer exists.",
  DUPLICATE_PHONE: "A customer with this phone number already exists. Open their profile and renew instead.",
  SELF_REFERRAL: "A customer cannot refer themselves.",
  REFERRER_NOT_MEMBER: "The referrer must be an existing customer with at least one paid subscription.",
  YEARLY_REQUIRED: "The new customer needs a yearly subscription.",
  ALREADY_REWARDED: "This referral has already been rewarded.",
  REFERRER_DEACTIVATED: "The referrer is deactivated. Reactivate them before adding the free month.",
  STALE_END_DATE: "The end date changed since you opened this. Check the new dates and save again.",
  CUSTOMER_DEACTIVATED: "This customer is deactivated. Reactivate them first.",
  NOT_PENDING: "This has already been handled.",
  HAS_UNPAID: "This customer already has an unpaid subscription. Confirm or cancel it first.",
  CANNOT_UNDO: "This payment can no longer be undone because the end date has changed since.",
} as const;

export type RuleCode = keyof typeof RULES;

/** A broken business rule. The message is safe to show to the admin. */
export class RuleError extends Error {
  constructor(public code: RuleCode) {
    super(RULES[code]);
    this.name = "RuleError";
  }
}
