// A budget keeps its invoices in a list; older ones have a single invoice.
export const getInvoiceFiles = (budget) =>
  (budget?.invoices?.length ? budget.invoices : [budget?.invoice])
    .filter((file) => file?.link)
    .map((file, index) => ({
      ...file,
      name: file.name || `Invoice ${index + 1}`,
    }));
