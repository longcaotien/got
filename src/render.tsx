import katex from "katex";
import "katex/contrib/mhchem";
import "katex/dist/katex.min.css";
import { Figure as ChemFigure } from "./integrated/ChemFigures";
import { PhysicsFigure } from "./integrated/PhysicsFigures";
function tex(source: string, display = false, chem = false) {
  try {
    return katex.renderToString(chem ? `\\ce{${source}}` : source, {
      throwOnError: false,
      displayMode: display,
      strict: false,
      output: "html",
    });
  } catch {
    return source;
  }
}
export function RichText({
  value = "",
  raw = false,
  className = "",
}): React.ReactNode {
  if (raw)
    return (
      <div
        className={`question-rich-html ${className}`}
        dangerouslySetInnerHTML={{ __html: value }}
      />
    );
  const parts = value.split(
    /(\{\{[^}]+?\}\}|\$\$[\s\S]+?\$\$|\$[^$]+?\$|\*\*[^*]+?\*\*|\n)/g,
  );
  return (
    <span className={className}>
      {parts.map((part, index) => {
        if (!part) return null;
        if (part === "\n") return <br key={index} />;
        if (part.startsWith("{{"))
          return (
            <span
              key={index}
              dangerouslySetInnerHTML={{
                __html: tex(part.slice(2, -2), false, true),
              }}
            />
          );
        if (part.startsWith("$$"))
          return (
            <span
              className="math-block"
              key={index}
              dangerouslySetInnerHTML={{ __html: tex(part.slice(2, -2), true) }}
            />
          );
        if (part.startsWith("$"))
          return (
            <span
              key={index}
              dangerouslySetInnerHTML={{ __html: tex(part.slice(1, -1)) }}
            />
          );
        if (part.startsWith("**"))
          return (
            <strong key={index}>
              <RichText value={part.slice(2, -2)} />
            </strong>
          );
        return <span key={index}>{part}</span>;
      })}
    </span>
  );
}

export function QuestionFigure({
  figure,
}: {
  figure?: {
    kind: string;
    id?: string;
    html?: string;
    url?: string;
    alt?: string;
    caption?: string;
  };
}) {
  if (!figure) return null;
  if (figure.kind === "image" && figure.url)
    return (
      <figure className="study-figure uploaded-question-image">
        <img
          src={figure.url}
          alt={figure.alt || "Hình minh họa câu hỏi"}
          loading="lazy"
        />
        <figcaption>{figure.caption || ""}</figcaption>
      </figure>
    );
  if (figure.kind === "biology")
    return (
      <div
        className="study-figure bio-figure"
        dangerouslySetInnerHTML={{ __html: figure.html! }}
      />
    );
  if (figure.kind === "chemistry") return <ChemFigure id={figure.id!} />;
  return <PhysicsFigure visual={figure.id!} />;
}
