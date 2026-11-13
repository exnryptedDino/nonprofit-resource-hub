import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export function Markdown({ children }: { children: string }) {
  return (
    <div className="prose-hub">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h2: ({ children: value }) => <h2>{value}</h2>,
          p: ({ children: value }) => <p>{value}</p>,
          ul: ({ children: value }) => <ul>{value}</ul>,
          ol: ({ children: value }) => (
            <ol className="list-decimal space-y-2 pl-6">{value}</ol>
          ),
          a: ({ href, children: value }) => (
            <a
              href={href}
              target={href?.startsWith("http") ? "_blank" : undefined}
              rel={href?.startsWith("http") ? "noreferrer" : undefined}
            >
              {value}
            </a>
          ),
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
