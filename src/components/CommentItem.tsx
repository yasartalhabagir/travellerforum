import Link from "next/link";
import { VoteButtons } from "./VoteButtons";
import { timeAgo } from "@/lib/utils";

type Props = {
  id: string;
  body: string;
  createdAt: Date;
  authorUsername: string;
  score: number;
  userVote: number;
};

export function CommentItem({ id, body, createdAt, authorUsername, score, userVote }: Props) {
  return (
    <div className="bg-white border-b border-reddit-border last:border-b-0 px-3 py-2 flex gap-2">
      <div className="pt-1">
        <VoteButtons targetId={id} target="comment" initialScore={score} initialValue={userVote} vertical />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-xs text-reddit-muted mb-1">
          <Link href={`/u/${authorUsername}`} className="font-bold text-reddit-text hover:underline">
            u/{authorUsername}
          </Link>
          <span> · {timeAgo(createdAt)}</span>
        </div>
        <p className="text-sm whitespace-pre-wrap break-words">{body}</p>
      </div>
    </div>
  );
}
