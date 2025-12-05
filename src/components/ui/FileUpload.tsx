import React, { useState } from "react";
import { FileSpreadsheet, X, Loader2 } from "lucide-react";
// I'll stick to standard input for simplicity or install it. 
// Let's use a standard drag/drop implementation without extra lib to save time/bandwidth or install it quickly.
// Actually, I'll just use a hidden input and custom drag events.

import { cn } from "@/lib/utils";
import Papa from "papaparse";
import * as XLSX from "xlsx";

interface FileUploadProps {
    onDataLoaded: (data: any[], fileName: string) => void;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onDataLoaded }) => {
    const [isDragging, setIsDragging] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const processFile = (file: File) => {
        setLoading(true);
        setError(null);

        const extension = file.name.split(".").pop()?.toLowerCase();

        if (extension === "csv") {
            Papa.parse(file, {
                header: true,
                dynamicTyping: true,
                skipEmptyLines: true,
                complete: (results) => {
                    setLoading(false);
                    if (results.data && results.data.length > 0) {
                        onDataLoaded(results.data, file.name);
                    } else {
                        setError("File appears to be empty or invalid.");
                    }
                },
                error: (err) => {
                    setLoading(false);
                    setError("Error parsing CSV: " + err.message);
                },
            });
        } else if (["xlsx", "xls"].includes(extension || "")) {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const data = e.target?.result;
                    const workbook = XLSX.read(data, { type: "binary" });
                    const sheetName = workbook.SheetNames[0];
                    const sheet = workbook.Sheets[sheetName];
                    const jsonData = XLSX.utils.sheet_to_json(sheet, { defval: "" });

                    // improved cleaning: rename __EMPTY keys instead of dropping
                    const cleanedData = jsonData.map((row: any) => {
                        const newRow: any = {};
                        Object.keys(row).forEach((key, index) => {
                            let newKey = key;
                            if (key.startsWith("__EMPTY")) {
                                newKey = `Column_${index + 1}`; // Start at 1
                            }
                            // Also trim keys if they are strings
                            newKey = newKey.trim();
                            if (!newKey) newKey = `Column_${index + 1}`;

                            newRow[newKey] = row[key];
                        });
                        return newRow;
                    });

                    setLoading(false);
                    if (cleanedData.length > 0) {
                        onDataLoaded(cleanedData, file.name);
                    } else {
                        setError("Excel sheet appears to be empty.");
                    }
                } catch (err) {
                    setLoading(false);
                    setError("Error parsing Excel file.");
                }
            };
            reader.readAsBinaryString(file);
        } else {
            setLoading(false);
            setError("Unsupported file type. Please use CSV or Excel.");
        }
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            processFile(files[0]);
        }
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            processFile(e.target.files[0]);
        }
    };

    return (
        <div
            className={cn(
                "relative group cursor-pointer w-full max-w-xl mx-auto min-h-[300px] border-2 border-dashed rounded-3xl flex flex-col items-center justify-center transition-all duration-300 ease-out p-8",
                isDragging
                    ? "border-primary bg-primary/5 scale-[1.02]"
                    : "border-white/10 hover:border-white/20 hover:bg-white/5 bg-black/20"
            )}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => document.getElementById("file-upload")?.click()}
        >
            <input
                id="file-upload"
                type="file"
                className="hidden"
                accept=".csv, .xlsx, .xls"
                onChange={handleFileSelect}
            />

            {loading ? (
                <div className="flex flex-col items-center animate-pulse">
                    <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
                    <p className="text-zinc-400 font-medium">Analyzing Data Structure...</p>
                </div>
            ) : (
                <>
                    <div className="w-20 h-20 rounded-full bg-linear-to-br from-indigo-500/20 to-purple-500/20 flex items-center justify-center mb-6 ring-1 ring-white/10 group-hover:scale-110 transition-transform duration-500">
                        <FileSpreadsheet className="w-10 h-10 text-indigo-400" />
                    </div>
                    <h3 className="text-xl font-bold bg-clip-text text-transparent bg-linear-to-r from-white to-white/60 mb-2">
                        Upload Dataset
                    </h3>
                    <p className="text-zinc-400 text-center text-sm max-w-xs mb-8">
                        Drag & drop your CSV or Excel file here to automatically generate insights.
                    </p>
                    <div className="px-4 py-2 rounded-full bg-white/5 border border-white/10 text-xs text-zinc-500 font-mono">
                        .CSV .XLSX supported
                    </div>
                </>
            )}

            {error && (
                <div className="absolute bottom-4 left-0 right-0 mx-auto w-max px-4 py-2 bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-lg flex items-center gap-2">
                    <X className="w-4 h-4" /> {error}
                </div>
            )}
        </div>
    );
};
