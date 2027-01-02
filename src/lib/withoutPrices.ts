/** The site shows no prices. Rows saved in the database may still carry price lines, so drop them. */
export const withoutPrices = (lines: string[] | null | undefined) =>
  (lines ?? []).filter((l) => !/price|₹|lakh|crore/i.test(l));
