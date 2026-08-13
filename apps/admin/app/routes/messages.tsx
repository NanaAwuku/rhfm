import { formatDateTime, useContactMessages, useMarkMessageRead } from "@rhfm/api";
import { Badge, Button, Card, cn, EmptyState, Pagination, Skeleton } from "@rhfm/ui";
import { Inbox, Mail, MailOpen, Phone, Reply } from "lucide-react";
import { useSearchParams } from "react-router";

import { PageHeader } from "../components/admin-ui";

export function meta() {
  return [{ title: "Messages · RHFM Admin" }];
}

export default function Messages() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Number(searchParams.get("page")) || 1;

  const query = useContactMessages({ page, per_page: 10 });
  const markRead = useMarkMessageRead();

  const pageInfo = query.data?.meta;

  return (
    <>
      <PageHeader
        title="Messages"
        description="Enquiries sent through the website's contact form."
      />

      {query.isPending ? (
        <div className="space-y-4">
          {Array.from({ length: 5 }, (_, index) => (
            <Skeleton key={index} className="h-28 w-full" />
          ))}
        </div>
      ) : query.data?.data.length === 0 ? (
        <EmptyState
          icon={<Inbox className="size-8" aria-hidden />}
          title="Inbox empty"
          description="Nothing has come through the contact form yet."
        />
      ) : (
        <ul className="space-y-3">
          {query.data?.data.map((message) => (
            <li key={message.id}>
              <Card className={cn("p-5", !message.is_read && "border-l-4 border-l-navy-600")}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p
                        className={cn(
                          "text-ink-800",
                          message.is_read ? "font-medium" : "font-semibold",
                        )}
                      >
                        {message.subject}
                      </p>
                      {!message.is_read ? <Badge tone="navy">Unread</Badge> : null}
                      {message.branch ? <Badge tone="gold">{message.branch.name}</Badge> : null}
                    </div>
                    <p className="mt-1 text-xs text-ink-400">
                      {message.name} · {message.email}
                      {message.phone ? ` · ${message.phone}` : ""} ·{" "}
                      {formatDateTime(message.created_at)}
                    </p>
                  </div>

                  <div className="flex shrink-0 gap-2">
                    <a
                      href={`mailto:${message.email}?subject=${encodeURIComponent(`Re: ${message.subject}`)}`}
                    >
                      <Button variant="secondary" size="sm">
                        <Reply className="size-4" aria-hidden />
                        Reply
                      </Button>
                    </a>

                    {message.phone ? (
                      <a href={`tel:${message.phone}`}>
                        <Button variant="ghost" size="sm">
                          <Phone className="size-4" aria-hidden />
                          Call
                        </Button>
                      </a>
                    ) : null}

                    {!message.is_read ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => markRead.mutate(message.id)}
                        loading={markRead.isPending && markRead.variables === message.id}
                      >
                        <MailOpen className="size-4" aria-hidden />
                        Mark read
                      </Button>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2 text-xs text-ink-400">
                        <Mail className="size-3.5" aria-hidden />
                        Read
                      </span>
                    )}
                  </div>
                </div>

                <p className="mt-4 text-sm leading-relaxed whitespace-pre-line text-ink-600">
                  {message.body}
                </p>
              </Card>
            </li>
          ))}
        </ul>
      )}

      {pageInfo ? (
        <Pagination
          className="mt-8"
          currentPage={pageInfo.current_page}
          lastPage={pageInfo.last_page}
          total={pageInfo.total}
          from={pageInfo.from}
          to={pageInfo.to}
          onPageChange={(next) =>
            setSearchParams((current) => {
              const params = new URLSearchParams(current);
              params.set("page", String(next));
              return params;
            })
          }
        />
      ) : null}
    </>
  );
}
