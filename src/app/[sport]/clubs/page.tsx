import { ClubList } from "@/components/ClubList";

export default async function Clubs({ params }: PageProps<"/[sport]/clubs">) {
  const { sport } = await params;
  return <ClubList slug={sport} kind="club" />;
}
