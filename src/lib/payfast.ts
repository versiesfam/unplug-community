import crypto from "node:crypto";

/**
 * PayFast custom integration helpers.
 * Verify against the PayFast sandbox before going live (PAYFAST_SANDBOX=true).
 */
export const PAYFAST_SANDBOX = process.env.PAYFAST_SANDBOX !== "false";
const HOST = PAYFAST_SANDBOX ? "sandbox.payfast.co.za" : "www.payfast.co.za";
export const PAYFAST_PROCESS_URL = `https://${HOST}/eng/process`;
const VALIDATE_URL = `https://${HOST}/eng/query/validate`;

// PayFast signs fields in this documented order (not alphabetical).
const FIELD_ORDER = [
  "merchant_id", "merchant_key", "return_url", "cancel_url", "notify_url",
  "name_first", "name_last", "email_address", "cell_number",
  "m_payment_id", "amount", "item_name", "item_description",
  "custom_int1", "custom_int2", "custom_int3", "custom_int4", "custom_int5",
  "custom_str1", "custom_str2", "custom_str3", "custom_str4", "custom_str5",
  "email_confirmation", "confirmation_address", "payment_method",
  "subscription_type", "billing_date", "recurring_amount", "frequency", "cycles",
];

/** Same output as PHP urlencode(): spaces become "+", hex is upper case. */
export function phpUrlencode(value: string) {
  return encodeURIComponent(value)
    .replace(/[!'()*~]/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase())
    .replace(/%20/g, "+");
}

function signatureFor(pairs: [string, string][], passphrase?: string) {
  let s = pairs
    .filter(([, v]) => v !== "")
    .map(([k, v]) => `${k}=${phpUrlencode(v.trim())}`)
    .join("&");
  if (passphrase) s += `&passphrase=${phpUrlencode(passphrase.trim())}`;
  return crypto.createHash("md5").update(s).digest("hex");
}

export type CheckoutInput = {
  paymentId: string;
  amountCents: number;
  itemName: string;
  email: string;
  firstName?: string;
  recurring?: "monthly" | "yearly";
  siteUrl: string;
};

/** Build the signed form fields for a redirect to PayFast. */
export function buildCheckout(input: CheckoutInput) {
  const amount = (input.amountCents / 100).toFixed(2);
  const fields: Record<string, string> = {
    merchant_id: process.env.PAYFAST_MERCHANT_ID ?? "",
    merchant_key: process.env.PAYFAST_MERCHANT_KEY ?? "",
    return_url: `${input.siteUrl}/membership?paid=1`,
    cancel_url: `${input.siteUrl}/membership?cancelled=1`,
    notify_url: `${input.siteUrl}/api/payfast/notify`,
    name_first: input.firstName ?? "",
    email_address: input.email,
    m_payment_id: input.paymentId,
    amount,
    item_name: input.itemName.slice(0, 100),
  };
  if (input.recurring) {
    fields.subscription_type = "1";
    fields.recurring_amount = amount;
    fields.frequency = input.recurring === "monthly" ? "3" : "6"; // 3 = monthly, 6 = annual
    fields.cycles = "0"; // 0 = until cancelled
  }
  const ordered = FIELD_ORDER.filter((k) => fields[k] !== undefined).map((k) => [k, fields[k]] as [string, string]);
  const signature = signatureFor(ordered, process.env.PAYFAST_PASSPHRASE);
  return { action: PAYFAST_PROCESS_URL, fields: [...ordered, ["signature", signature]] as [string, string][] };
}

/** Check an ITN: signature, then ask PayFast to confirm the data is genuine. */
export async function verifyItn(rawBody: string) {
  const pairs: [string, string][] = [];
  let received = "";
  for (const part of rawBody.split("&")) {
    const [k, v = ""] = part.split("=");
    const value = decodeURIComponent(v.replace(/\+/g, " "));
    if (k === "signature") received = value;
    else pairs.push([k, value]);
  }
  // ITN signatures use the fields in the order PayFast posted them, empty values included.
  let s = pairs.map(([k, v]) => `${k}=${phpUrlencode(v.trim())}`).join("&");
  if (process.env.PAYFAST_PASSPHRASE) s += `&passphrase=${phpUrlencode(process.env.PAYFAST_PASSPHRASE.trim())}`;
  const expected = crypto.createHash("md5").update(s).digest("hex");
  if (!received || expected !== received) return { ok: false as const, reason: "signature" };

  const body = rawBody.replace(/&?signature=[^&]*/, "");
  const res = await fetch(VALIDATE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  const text = (await res.text()).trim();
  if (text !== "VALID") return { ok: false as const, reason: "validate" };
  return { ok: true as const, data: Object.fromEntries(pairs) };
}
