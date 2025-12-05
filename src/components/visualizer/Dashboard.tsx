import React, { useState, useEffect } from "react";
import { FileUpload } from "@/components/ui/FileUpload";
import { SmartChart } from "@/components/charts/SmartChart";
import { initGemini, analyzeDatasetWithGemini, type ChartSuggestion } from "@/lib/ai";
import { LayoutDashboard, RefreshCcw, AlertTriangle, ArrowRight, Activity, Image as ImageIcon } from "lucide-react";

export const Dashboard: React.FC = () => {
    const [data, setData] = useState<any[] | null>(null);
    const [fileName, setFileName] = useState<string>("");
    const [analyzing, setAnalyzing] = useState(false);
    const [suggestion, setSuggestion] = useState<ChartSuggestion | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [showChart, setShowChart] = useState(false);
    const [referenceImage, setReferenceImage] = useState<string | undefined>(undefined);

    // Initialize Gemini on mount
    useEffect(() => {
        const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
        if (apiKey && apiKey !== "YOUR_API_KEY_HERE") {
            initGemini(apiKey);
        } else {
            console.warn("Gemini API Key missing in .env");
        }
    }, []);

    const handleDataLoaded = async (loadedData: any[], name: string) => {
        setData(loadedData);
        setFileName(name);
        await analyzeData(loadedData, name);
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setReferenceImage(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const analyzeData = async (dataset: any[], name: string) => {
        const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
        if (!apiKey || apiKey === "YOUR_API_KEY_HERE") {
            setError("Please set VITE_GEMINI_API_KEY in .env file.");
            return;
        }

        setAnalyzing(true);
        setError(null);
        setShowChart(false);
        try {
            const columns = Object.keys(dataset[0]);
            // Limit sample to 10 rows to save tokens
            const result = await analyzeDatasetWithGemini(name, columns, dataset.slice(0, 10), dataset.length, referenceImage);
            setSuggestion(result);
        } catch (err: any) {
            setError("Analysis failed. Please check your API Key or try again.");
            console.error(err);
        } finally {
            setAnalyzing(false);
        }
    };

    const reset = () => {
        setData(null);
        setSuggestion(null);
        setError(null);
        setShowChart(false);
        setFileName("");
        setReferenceImage(undefined);
    };

    return (
        <div className="min-h-screen bg-background text-foreground p-8 flex flex-col">
            <header className="flex justify-between items-center mb-12">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-indigo-500 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
                        <LayoutDashboard className="text-white w-6 h-6" />
                    </div>
                    <h1 className="text-2xl font-bold tracking-tight">DataVision AI</h1>
                </div>
                <div>
                    {data && (
                        <button
                            onClick={reset}
                            className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-sm transition-colors"
                        >
                            <RefreshCcw className="w-4 h-4" /> Reset
                        </button>
                    )}
                </div>
            </header>

            <main className="flex-1 flex flex-col items-center justify-center w-full">
                {error && (
                    <div className="mb-8 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 flex items-center gap-3">
                        <AlertTriangle className="w-5 h-5" />
                        {error}
                    </div>
                )}

                {!data && (
                    <div className="flex flex-col gap-6 w-full max-w-xl animate-in fade-in slide-in-from-bottom-5 duration-700">
                        <FileUpload onDataLoaded={handleDataLoaded} />

                        {/* Reference Image Upload Section */}
                        <div className="w-full p-4 border border-dashed border-white/10 rounded-2xl bg-black/20 hover:bg-white/5 transition-colors">
                            <label className="flex items-center gap-4 cursor-pointer">
                                <div className="w-12 h-12 rounded-full bg-pink-500/10 flex items-center justify-center shrink-0">
                                    <ImageIcon className="w-6 h-6 text-pink-400" />
                                </div>
                                <div className="flex-1">
                                    <h4 className="text-sm font-semibold text-white">Reference Chart (Optional)</h4>
                                    <p className="text-xs text-zinc-400">Upload an image to guide the AI style.</p>
                                </div>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleImageUpload}
                                    className="hidden"
                                />
                                {referenceImage ? (
                                    <div className="w-12 h-12 rounded-lg bg-cover bg-center border border-white/20" style={{ backgroundImage: `url(${referenceImage})` }} />
                                ) : (
                                    <div className="px-3 py-1.5 text-xs bg-white/10 rounded-full hover:bg-white/20 transition-colors">Select Image</div>
                                )}
                            </label>
                        </div>
                    </div>
                )}

                {analyzing && (
                    <div className="flex flex-col items-center animate-in fade-in duration-500">
                        <div className="w-16 h-16 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin mb-6"></div>
                        <h2 className="text-2xl font-bold">Analyzing Dataset...</h2>
                        <p className="text-zinc-400 mt-2">
                            {referenceImage ? "Consulting Decision Tree & Reference Image..." : "Our AI is consulting the Decision Tree logic."}
                        </p>
                    </div>
                )}

                {data && !analyzing && suggestion && !showChart && (
                    <div className="w-full max-w-2xl glass-card p-8 rounded-3xl animate-in fade-in zoom-in duration-500 flex flex-col items-center text-center">
                        <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mb-6 ring-1 ring-green-500/20">
                            <Activity className="w-10 h-10 text-green-400" />
                        </div>
                        <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-linear-to-r from-white to-white/60 mb-2">
                            Analiz Başarıyla Tamamlandı
                        </h2>
                        <p className="text-lg text-zinc-300 mt-4 leading-relaxed">
                            <span className="font-semibold text-indigo-400">{fileName}</span> isimli tablo için en uygun grafik türü <span className="font-bold text-white uppercase bg-white/10 px-2 py-0.5 rounded">{suggestion.chartType}</span> olarak belirlenmiştir.
                        </p>

                        {referenceImage && (
                            <div className="mt-4 flex items-center justify-center gap-2 text-xs text-pink-400 bg-pink-500/10 px-3 py-1 rounded-full border border-pink-500/20">
                                <ImageIcon className="w-3 h-3" /> Image Style Applied
                            </div>
                        )}

                        <div className="mt-8">
                            <button
                                onClick={() => setShowChart(true)}
                                className="group flex items-center gap-2 px-8 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-medium transition-all duration-300 shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40"
                            >
                                Grafiği Çiz
                                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                            </button>
                        </div>
                    </div>
                )}

                {data && !analyzing && suggestion && showChart && (
                    <div className="w-full max-w-5xl animate-in fade-in slide-in-from-bottom-10 duration-700">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                            {/* Stats */}
                            <div className="glass-panel p-6 rounded-2xl">
                                <h4 className="text-sm text-zinc-400 uppercase tracking-wider font-semibold mb-1">Rows</h4>
                                <p className="text-3xl font-bold">{data.length}</p>
                            </div>
                            <div className="glass-panel p-6 rounded-2xl">
                                <h4 className="text-sm text-zinc-400 uppercase tracking-wider font-semibold mb-1">Columns</h4>
                                <p className="text-3xl font-bold">{Object.keys(data[0]).length}</p>
                            </div>
                            <div className="glass-panel p-6 rounded-2xl">
                                <h4 className="text-sm text-zinc-400 uppercase tracking-wider font-semibold mb-1">Suggested Chart</h4>
                                <p className="text-2xl font-bold text-indigo-400 capitalize">{suggestion.chartType}</p>
                            </div>
                        </div>

                        <SmartChart data={data} suggestion={suggestion} />
                    </div>
                )}
            </main>
        </div>
    );
};
