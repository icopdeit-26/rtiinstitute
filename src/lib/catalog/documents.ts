export const PRICING_DOCUMENTS = [
  "01_Banking_LD_Catalog_2027_RTI_Institute.pdf",
  "02_Katalog_Editable_Banking_LD_2027.docx",
  "03_Executive_Summary_Catalog_2027.pdf",
  "04_Master_Program_Pricing_Calendar_2027.xlsx",
  "07_Investment_Pricing_Matrix_2027.pdf",
  "08_Flagship_Training_Brochure_2027.pdf",
] as const;

export const CATALOG_IMPORT_TEMPLATE = "Template_Import_Katalog_RTI_2027.xlsx";

export function isPricingDocument(filename: string) {
  return PRICING_DOCUMENTS.some((document) => document === filename);
}
