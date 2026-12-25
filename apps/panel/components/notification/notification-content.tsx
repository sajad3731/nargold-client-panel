import ReactMarkdown, { type Components } from "react-markdown";
import rehypeSanitize, { type Options as SanitizeSchema } from "rehype-sanitize";

import { cn } from "@nargold/uikit";

/**
 * Safely renders notification Markdown (bold / italic) as React elements.
 * Layered XSS defense:
 * 1. skipHtml — raw HTML in the API string is ignored
 * 2. allowedElements — only notification-safe tags reach React
 * 3. rehype-sanitize — hast tree is scrubbed before render
 * Mixed Persian / English / numbers use dir="auto" + unicode-bidi isolate.
 */
const ALLOWED_ELEMENTS = ["p", "strong", "em", "br"] as const;

/** Notification-only schema: no links, images, attrs, or scripts. */
const notificationSanitizeSchema: SanitizeSchema = {
  tagNames: [...ALLOWED_ELEMENTS],
  attributes: {},
  protocols: {},
  strip: ["script"],
};

const markdownComponents: Components = {
  p: ({ children }) => (
    <span className="m-0 block whitespace-pre-wrap [unicode-bidi:inherit]">{children}</span>
  ),
  strong: ({ children }) => <strong className="font-semibold text-inherit">{children}</strong>,
  em: ({ children }) => <em className="text-inherit italic">{children}</em>,
  br: () => <br />,
};

export interface NotificationContentProps {
  /** Raw Markdown string from the notifications API (`null` when absent). */
  content: string | null | undefined;
  className?: string;
  /** Clamp to 2 lines (list previews / toast bodies). */
  truncate?: boolean;
}

export function NotificationContent({
  content,
  className,
  truncate = false,
}: NotificationContentProps) {
  if (!content) {
    return null;
  }

  return (
    <div
      dir="auto"
      className={cn(
        "notification-content leading-relaxed text-inherit [unicode-bidi:isolate]",
        "[&>*+*]:mt-1",
        truncate && "line-clamp-2 overflow-hidden",
        className,
      )}
    >
      <ReactMarkdown
        allowedElements={[...ALLOWED_ELEMENTS]}
        unwrapDisallowed
        skipHtml
        rehypePlugins={[[rehypeSanitize, notificationSanitizeSchema]]}
        components={markdownComponents}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

export default NotificationContent;
