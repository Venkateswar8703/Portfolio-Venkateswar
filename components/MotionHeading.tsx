import { Fragment, type CSSProperties } from "react";

// Keep words intact at line breaks. The heading supplies one accessible name
// while the decorative letters run on their own staggered scroll timelines.
export function MotionHeading({ text, accent }: { text: string; accent: string }) {
  let index = 0;
  function phrase(value: string) {
    return value.split(" ").map((word, i) => (
      <Fragment key={i}>
        {i > 0 && " "}
        <span className="word">
          {Array.from(word, (letter, j) => (
            <span key={j} style={{ "--i": index++ } as CSSProperties}>
              {letter}
            </span>
          ))}
        </span>
      </Fragment>
    ));
  }
  return (
    <h2 aria-label={text.replace("\n", " ") + " " + accent}>
      <span aria-hidden="true">
        {text.split("\n").map((line, i) => (
          <Fragment key={i}>
            {i > 0 && (
              <>
                {" "}
                <br />
              </>
            )}
            {phrase(line)}
          </Fragment>
        ))}{" "}
        <em>{phrase(accent)}</em>
      </span>
    </h2>
  );
}
