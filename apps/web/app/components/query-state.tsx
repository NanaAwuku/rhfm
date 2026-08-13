import type { ApiError } from "@rhfm/api";
import { Alert, EmptyState } from "@rhfm/ui";
import { SearchX } from "lucide-react";
import type { ReactNode } from "react";

interface QueryStateProps {
  isPending: boolean;
  error: ApiError | null;
  isEmpty?: boolean;
  skeleton: ReactNode;
  emptyTitle?: string;
  emptyDescription?: string;
  children: ReactNode;
}

export function QueryState({
  isPending,
  error,
  isEmpty = false,
  skeleton,
  emptyTitle = "Nothing here yet",
  emptyDescription = "Check back soon — this section is updated regularly.",
  children,
}: QueryStateProps) {
  if (isPending) return <>{skeleton}</>;

  if (error) {
    return (
      <Alert tone="danger" title="We couldn't load this just now">
        {error.isNotFound
          ? "That content is no longer available."
          : "Please refresh the page. If it keeps happening, let us know and we'll look into it."}
      </Alert>
    );
  }

  if (isEmpty) {
    return (
      <EmptyState
        icon={<SearchX className="size-8" aria-hidden />}
        title={emptyTitle}
        description={emptyDescription}
      />
    );
  }

  return <>{children}</>;
}
