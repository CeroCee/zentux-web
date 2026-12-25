import { redirect } from "next/navigation";

/** Todo es gratis: ya no hace falta ganar tiempo de licencia. */
export default function RewardsRedirectPage() {
  redirect("/");
}
