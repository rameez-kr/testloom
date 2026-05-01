"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { useAuth } from "@/features/auth/auth-context";
import {
  TEST_CASE_TEMPLATE_SHEET,
  triggerTestCaseTemplateDownload,
} from "@/features/import/lib/build-test-case-template";
import { HttpError } from "@/shared/lib/api/errors";
import { apiUploadFile } from "@/shared/lib/api/http";
import { routes } from "@/shared/lib/routes";
import type { ImportJobDto } from "@/shared/types/api";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardHeader } from "@/shared/ui/card";
import { FileDropzone } from "@/shared/ui/file-dropzone";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";

type ExcelImportPanelProps = {
  projectId: string;
};

export function ExcelImportPanel({ projectId }: ExcelImportPanelProps) {
  const router = useRouter();
  const { accessToken } = useAuth();
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileRef, setFileRef] = useState<File | null>(null);
  const [sheet, setSheet] = useState("Tests");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [importStaged, setImportStaged] = useState(false);

  function onFileChosen(file: File) {
    setFileRef(file);
    setFileName(file.name);
    setImportStaged(false);
    setMessage(`Selected ${file.name} (${file.size} bytes).`);
  }

  async function submit() {
    if (!fileRef || !accessToken) return;
    setPending(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", fileRef);
      const q = sheet.trim() ? `?sheet_name=${encodeURIComponent(sheet.trim())}` : "";
      const data = (await apiUploadFile(
        `/projects/${projectId}/imports${q}`,
        fd,
        accessToken,
      )) as ImportJobDto;
      setImportStaged(true);
      setMessage(`Import staged: ${data.filename} (job ${data.id}, status ${data.status}).`);
    } catch (e) {
      setImportStaged(false);
      setError(e instanceof HttpError ? e.message : "Upload failed");
      setMessage(
        fileRef ? `Selected ${fileRef.name} (${fileRef.size} bytes). Staging failed — try again.` : null,
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <h2 className="text-sm font-semibold">Excel template</h2>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Download a sample <span className="font-medium">{TEST_CASE_TEMPLATE_SHEET}</span> sheet with
            column headers, two example rows, and a &quot;How to use&quot; reference. Edit in Excel or
            Google Sheets, keep the header row, then upload the file below. Sheet name defaults to{" "}
            <span className="font-mono text-xs">{TEST_CASE_TEMPLATE_SHEET}</span> — change the import field
            if you use another tab name.
          </p>
          <ul className="list-inside list-disc text-xs text-zinc-500 dark:text-zinc-400">
            <li>
              Columns: Test ID, Suite, Title, Description, Steps, Expected Result, Priority, Tags, Test Data
            </li>
            <li>Title, Steps, and Expected Result are the minimum you should fill for a clear scenario.</li>
            <li>Use line breaks inside a cell (Excel: Alt+Enter) for multi-step instructions.</li>
          </ul>
          <Button
            type="button"
            variant="secondary"
            onClick={() => triggerTestCaseTemplateDownload()}
          >
            Download sample (.xlsx)
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-sm font-semibold">Upload</h2>
        </CardHeader>
        <CardContent className="space-y-4">
          <FileDropzone
            label="Drop your .xlsx here or choose a file"
            hint={`Project: ${projectId}`}
            onFile={(file) => onFileChosen(file)}
          >
            <div className="mt-4">
              <Input
                type="file"
                accept=".xlsx,.xls"
                className="cursor-pointer text-sm file:mr-3 file:rounded file:border-0 file:bg-zinc-100 file:px-2 file:py-1 dark:file:bg-zinc-800"
                onChange={(ev) => {
                  const file = ev.target.files?.[0];
                  if (file) onFileChosen(file);
                }}
              />
            </div>
          </FileDropzone>
          {error ? (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800 dark:bg-red-950/50 dark:text-red-200">
              {error}
            </p>
          ) : null}
          {message ? (
            <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-100">
              {message}
            </p>
          ) : null}
          {fileName ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="sheet" className="normal-case">
                  Sheet name
                </Label>
                <Input id="sheet" value={sheet} onChange={(e) => setSheet(e.target.value)} />
              </div>
            </div>
          ) : null}
          <Button type="button" disabled={!fileRef || pending} onClick={() => void submit()}>
            {pending ? "Uploading…" : "Validate & stage import"}
          </Button>
        </CardContent>
      </Card>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Backend will parse sheets, normalize to IR, and flag row-level errors. Continue after a successful
          import above.
        </p>
        <Button
          type="button"
          disabled={!importStaged}
          onClick={() => router.push(routes.projectGenerate(projectId))}
        >
          Continue to Generate
        </Button>
      </div>
    </div>
  );
}
