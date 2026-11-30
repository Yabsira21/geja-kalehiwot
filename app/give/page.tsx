import { getSession } from "@/lib/get-session";
import GiveClient from "./GiveClient";

export const metadata = {
  title: "Give | Geja Kale Hiwot Church",
};

export default async function GivePage() {
  const session = await getSession();

  return (
    <GiveClient
      user={
        session
          ? {
              name: session.user.name,
              email: session.user.email,
              image: session.user.image,
            }
          : null
      }
    />
  );
}
