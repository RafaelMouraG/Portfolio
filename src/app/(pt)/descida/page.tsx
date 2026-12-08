import { redirect } from "next/navigation";

/* O protótipo virou a home. Links antigos para /descida continuam funcionando. */
export default function DescidaPt() {
  redirect("/");
}
