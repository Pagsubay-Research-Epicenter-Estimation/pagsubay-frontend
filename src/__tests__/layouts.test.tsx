import { renderToStaticMarkup } from "react-dom/server";
import AuthLayout from "../app/(auth)/layout";
import MainLayout from "../app/(main)/layout";

describe("nested route layouts", () => {
  it.each([AuthLayout, MainLayout])("renders content without a second document shell", (Layout) => {
    const html = renderToStaticMarkup(<Layout><div>Page content</div></Layout>);
    expect(html).toBe("<div>Page content</div>");
  });
});
