import { getPublishedSermons } from "@/app/data/user/sermons";
import { getSession } from "@/lib/get-session";
import SermonsClient from "./SermonsClient";

export const metadata = {
  title: "Sermons & Resources | Geja Kale Hiwot Church",
};

export default async function SermonsPage() {
  const [session, sermons] = await Promise.all([
    getSession(),
    getPublishedSermons(),
  ]);

  return (
    <SermonsClient
      sermons={sermons}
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
