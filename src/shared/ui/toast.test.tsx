import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";

import { HighlightText } from "./toast";

test("HighlightText uses the theme accent token", () => {
  const markup = renderToStaticMarkup(
    <HighlightText>Channel name</HighlightText>
  );

  expect(markup).toContain('data-slot="toast-highlight-text"');
  expect(markup).toContain("text-primary");
  expect(markup).toContain("Channel name");
});