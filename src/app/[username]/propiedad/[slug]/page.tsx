import { redirect } from "next/navigation";
type Props = { params: Promise<{ username: string; slug: string }> };
export default async function Page({ params }: Props) {
  const { username, slug } = await params;
  redirect(`/${encodeURIComponent(username)}/producto/${encodeURIComponent(slug)}`);
}
