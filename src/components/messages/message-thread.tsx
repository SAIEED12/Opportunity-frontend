"use client";

import { useEffect, useRef } from "react";

import { cn } from "@/lib/utils";
import { formatDate } from "@/lib/format";
import type { Message } from "@/lib/types";

const time = new Intl.DateTimeFormat("en", {
  hour: "2-digit",
  minute: "2-digit",
});

export function MessageThread({
  messages,
  currentUserId,
}: {
  messages: Message[];
  currentUserId: string;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const lastId = messages[messages.length - 1]?.id;

  useEffect(() => {
    const container = scrollRef.current;
    if (container) container.scrollTop = container.scrollHeight;
  }, [lastId]);

  const rows = messages.map((message, index) => {
    const previous = index > 0 ? messages[index - 1] : null;
    const day = formatDate(message.createdAt);
    return {
      message,
      day,
      showDay: !previous || formatDate(previous.createdAt) !== day,
    };
  });

  return (
    <div
      ref={scrollRef}
      className="max-h-[55vh] space-y-4 overflow-y-auto overscroll-contain px-4 py-5 lg:max-h-[calc(100dvh-23rem)]"
    >
      {rows.map(({ message, day, showDay }) => {
        const isOwn = message.senderUserId === currentUserId;

        return (
          <div key={message.id}>
            {showDay && (
              <div className="mb-4 flex items-center gap-3" aria-hidden>
                <span className="h-px flex-1 bg-border" />
                <span className="eyebrow text-muted-foreground">{day}</span>
                <span className="h-px flex-1 bg-border" />
              </div>
            )}

            <div
              className={cn(
                "flex flex-col gap-1",
                isOwn ? "items-end" : "items-start",
              )}
            >
              <div className="flex items-baseline gap-2 px-1 text-[11px] text-muted-foreground">
                <span className="font-medium text-foreground/70">
                  {isOwn ? "You" : (message.sender?.fullName ?? "Unknown sender")}
                </span>
                <time dateTime={message.createdAt} className="font-mono">
                  {time.format(new Date(message.createdAt))}
                </time>
              </div>
              <div
                className={cn(
                  "max-w-[85%] rounded-lg px-3.5 py-2 text-sm leading-relaxed whitespace-pre-line sm:max-w-[70%]",
                  isOwn
                    ? "rounded-br-sm bg-primary text-primary-foreground"
                    : "rounded-bl-sm border border-border bg-background text-foreground/85",
                )}
              >
                {message.content}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
