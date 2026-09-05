import { redirect } from "next/navigation";

const WHATSAPP_URL = "https://chat.whatsapp.com/JEOJWIxfysfGCIhgauBhmF";

export default function StartPage() {
  redirect(WHATSAPP_URL);
}
