import ReactMarkdown, { defaultUrlTransform, type Components } from "react-markdown";
import rehypeRaw from "rehype-raw";
import rehypeSanitize, { type Options as SanitizeSchema } from "rehype-sanitize";

/**
 * Renders CMS Markdown (and the HTML the editor currently stores) as React elements.
 * XSS layers, in order:
 * 1. rehype-raw — HTML in the string becomes a tree, not a raw innerHTML write
 * 2. rehype-sanitize — only the allowlist remains; script, style, svg, and event handlers are removed
 * 3. allowedElements — a second tag filter before React
 * 4. url transform — javascript:, data:, and protocol-relative links are dropped
 */
const ALLOWED_ELEMENTS = [
  "p",
  "br",
  "strong",
  "em",
  "b",
  "i",
  "h1",
  "h2",
  "h3",
  "h4",
  "ul",
  "ol",
  "li",
  "blockquote",
  "a",
  "hr",
  "code",
  "pre",
] as const;

const sanitizeSchema: SanitizeSchema = {
  tagNames: [...ALLOWED_ELEMENTS],
  attributes: {
    a: ["href"],
  },
  protocols: {
    href: ["http", "https", "mailto"],
  },
  strip: ["script", "style", "iframe", "object", "embed", "svg", "math"],
};

function transformUrl(url: string): string {
  const value = url.trim();
  if (value.startsWith("//") || value.startsWith("\\")) {
    return "";
  }
  return defaultUrlTransform(value);
}

const markdownComponents: Components = {
  a: ({ href, children }) => {
    if (typeof href !== "string" || href.length === 0) {
      return <span>{children}</span>;
    }

    return (
      <a href={href} rel="noopener noreferrer nofollow" target="_blank">
        {children}
      </a>
    );
  },
};

const SafeMarkdown = ({ markdown }: { markdown: string }) => {
  if (!markdown) {
    return null;
  }

  return (
    <ReactMarkdown
      allowedElements={[...ALLOWED_ELEMENTS]}
      unwrapDisallowed
      rehypePlugins={[rehypeRaw, [rehypeSanitize, sanitizeSchema]]}
      urlTransform={transformUrl}
      components={markdownComponents}
    >
      {markdown}
    </ReactMarkdown>
  );
};

export default SafeMarkdown;
