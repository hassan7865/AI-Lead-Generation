import { Skeleton } from "@/components/ui/skeleton";

export function ListLoader({ rows = 6 }: { rows?: number }) {
  return (
    <div className="space-y-2 rounded-sm border border-[#DDD8CE] bg-white p-4">
      {Array.from({ length: rows }).map((_, index) => (
        <div
          key={index}
          className="flex items-center gap-3 border-b border-[#EFECE4] py-3 last:border-b-0"
        >
          <Skeleton className="h-8 w-8 rounded-sm bg-[#EFECE4]" />
          <Skeleton className="h-4 w-44 rounded-sm bg-[#EFECE4]" />
          <Skeleton className="h-4 w-28 rounded-sm bg-[#EFECE4]" />
          <Skeleton className="ml-auto h-4 w-20 rounded-sm bg-[#EFECE4]" />
        </div>
      ))}
    </div>
  );
}
