"use client";

import { useRef, useState } from "react";
import { createProduct, fetchCategories } from "@/app/lib/api";
import {
  downloadProductTemplate,
  parseProductFile,
  rowsToProducts,
  type ImportRowError,
} from "@/app/lib/product-sheet";

type ProductImportPanelProps = {
  onImported: () => Promise<void> | void;
};

export default function ProductImportPanel({ onImported }: ProductImportPanelProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<ImportRowError[]>([]);

  async function onFile(file: File) {
    setBusy(true);
    setProgress("");
    setMessage("");
    setErrors([]);

    try {
      const [{ items: categories }, rows] = await Promise.all([
        fetchCategories("all"),
        parseProductFile(file),
      ]);
      const { ready, errors: parseErrors } = rowsToProducts(rows, categories);
      if (!ready.length) {
        setErrors(parseErrors.length ? parseErrors : [{ row: 1, message: "No products found in this sheet." }]);
        setMessage("No products were added.");
        return;
      }

      const failed: ImportRowError[] = [...parseErrors];
      let created = 0;
      for (let i = 0; i < ready.length; i += 1) {
        const item = ready[i];
        setProgress(`Saving ${i + 1} of ${ready.length}: ${item.name}`);
        try {
          await createProduct(item.payload);
          created += 1;
        } catch (err) {
          failed.push({
            row: item.row,
            message: `"${item.name}": ${err instanceof Error ? err.message : "Could not save"}`,
          });
        }
      }

      await onImported();
      setErrors(failed);
      setMessage(
        `${created} product${created === 1 ? "" : "s"} saved as draft. Add photos later from Edit Product.`,
      );
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Could not read this file.");
    } finally {
      setBusy(false);
      setProgress("");
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="flex flex-col items-stretch gap-2 sm:items-end">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={downloadProductTemplate}
          className="admin-btn admin-btn-muted uppercase tracking-wide"
        >
          Download Template
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
          className="admin-btn uppercase tracking-wide"
        >
          {busy ? "Importing..." : "Import Excel"}
        </button>
        <input
          ref={inputRef}
          type="file"
          accept=".xlsx,.xls,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void onFile(file);
          }}
        />
      </div>
      {progress ? <p className="text-[12px] text-fb-mute">{progress}</p> : null}
      {message ? <p className="max-w-[420px] text-right text-[12px] text-fb-charcoal">{message}</p> : null}
      {errors.length ? (
        <ul className="max-w-[420px] text-right text-[12px] text-fb-red">
          {errors.slice(0, 8).map((item) => (
            <li key={`${item.row}-${item.message}`}>
              Row {item.row}: {item.message}
            </li>
          ))}
          {errors.length > 8 ? <li>+{errors.length - 8} more</li> : null}
        </ul>
      ) : null}
    </div>
  );
}
