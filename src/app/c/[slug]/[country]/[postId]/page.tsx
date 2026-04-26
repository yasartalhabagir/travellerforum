import { PostDetail } from "@/components/PostDetail";

export default function NestedPostPage({ params }: { params: { slug: string; country: string; postId: string } }) {
  return <PostDetail postId={params.postId} />;
}
