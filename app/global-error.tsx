"use client";

import { ErrorScreen } from "@/components/shell/error-screen";

/** Last resort when the root layout itself fails; must render html/body. */
export default function GlobalError({
  error,
}: {
  error: Error & { digest?: string };
}) {
  return (
    <html lang="en-GB">
      <body style={{ margin: 0 }}>
        <ErrorScreen error={error} />
      </body>
    </html>
  );
}
