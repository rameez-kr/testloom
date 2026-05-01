import * as XLSX from "xlsx";

/** Default sheet name — matches import panel placeholder and seed data. */
export const TEST_CASE_TEMPLATE_SHEET = "Tests";

const HEADERS = [
  "Test ID",
  "Suite",
  "Title",
  "Description",
  "Steps",
  "Expected Result",
  "Priority",
  "Tags",
  "Test Data",
] as const;

const SAMPLE_ROWS: string[][] = [
  [
    "TC-001",
    "Checkout",
    "Guest can add item to cart",
    "Verify anonymous user cart badge updates",
    "1. Open home page\n2. Click first \"Add to cart\"\n3. Open mini-cart or cart page",
    "Cart shows quantity 1 and correct SKU title",
    "P1",
    "smoke, checkout",
    "SKU=demo-tee\nQty=1",
  ],
  [
    "TC-002",
    "Auth",
    "User can sign in with valid credentials",
    "Happy path login",
    "1. Go to /login\n2. Enter email and password\n3. Submit",
    "User lands on dashboard or home with signed-in state",
    "P2",
    "auth, regression",
    "Use staging test accounts only",
  ],
];

const GUIDE_ROWS: [string, string][] = [
  ["Test ID", "Optional. Stable identifier (e.g. TC-042). Leave blank if your tool assigns IDs."],
  ["Suite", "Optional. Group tests by feature, epic, or area (e.g. Checkout, Profile)."],
  ["Title", "Required. Short, unique name for the scenario."],
  ["Description", "Optional. Context, risk, or what requirement this maps to."],
  [
    "Steps",
    "Required. Manual steps in one cell — use numbered lines or bullets (Alt+Enter in Excel for new lines).",
  ],
  ["Expected Result", "Required. Clear pass/fail criteria the tester (or automation) checks."],
  ["Priority", "Optional. P1 / P2 / P3 or High / Medium / Low."],
  ["Tags", "Optional. Comma-separated labels for filtering (e.g. smoke, nightly)."],
  [
    "Test Data",
    "Optional. Example inputs, accounts, or JSON-like key=value lines — avoid real secrets.",
  ],
];

function setColumnWidths(ws: XLSX.WorkSheet, widths: number[]) {
  ws["!cols"] = widths.map((wch) => ({ wch }));
}

/**
 * SheetJS returns an empty `type: "array"` payload in browser builds where `buffer` is
 * stubbed (see package `browser` field). `type: "binary"` is the supported path for downloads.
 */
function binaryStringToArrayBuffer(binary: string): ArrayBuffer {
  const buf = new ArrayBuffer(binary.length);
  const view = new Uint8Array(buf);
  for (let i = 0; i < binary.length; i++) {
    view[i] = binary.charCodeAt(i) & 0xff;
  }
  return buf;
}

/**
 * Builds a workbook blob users can save as .xlsx, fill in, and upload on the Import page.
 */
export function buildTestCaseTemplateWorkbook(): Blob {
  const wb = XLSX.utils.book_new();

  const testsAoA: string[][] = [[...HEADERS], ...SAMPLE_ROWS];
  const testsSheet = XLSX.utils.aoa_to_sheet(testsAoA);
  setColumnWidths(testsSheet, [10, 14, 28, 36, 44, 36, 10, 20, 24]);
  XLSX.utils.book_append_sheet(wb, testsSheet, TEST_CASE_TEMPLATE_SHEET);

  const guideAoA: string[][] = [["Column", "How to fill"], ...GUIDE_ROWS.map(([a, b]) => [a, b])];
  const guideSheet = XLSX.utils.aoa_to_sheet(guideAoA);
  setColumnWidths(guideSheet, [18, 72]);
  XLSX.utils.book_append_sheet(wb, guideSheet, "How to use");

  const bin = XLSX.write(wb, { bookType: "xlsx", type: "binary" }) as string;
  const buf = binaryStringToArrayBuffer(bin);
  return new Blob([buf], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
}

export function triggerTestCaseTemplateDownload(fileName = "testloom-test-cases-template.xlsx") {
  const blob = buildTestCaseTemplateWorkbook();
  const url = URL.createObjectURL(blob);
  try {
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    a.rel = "noopener";
    document.body.appendChild(a);
    a.click();
    a.remove();
  } finally {
    URL.revokeObjectURL(url);
  }
}
