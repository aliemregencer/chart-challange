import React, { useRef } from "react";
import {
    BarChart,
    Bar,
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    ScatterChart,
    Scatter,
    AreaChart,
    Area,
    PieChart,
    Pie,
    Cell,
    RadarChart,
    Radar,
    PolarGrid,
    PolarAngleAxis,
    PolarRadiusAxis,
} from "recharts";
import { toPng } from 'html-to-image';
import download from 'downloadjs';
import { Download, Info, AlertOctagon } from "lucide-react";

import type { ChartSuggestion } from "@/lib/ai";

const COLORS = ["#8884d8", "#82ca9d", "#ffc658", "#ff8042", "#0088FE", "#00C49F"];

interface SmartChartProps {
    data: any[];
    suggestion: ChartSuggestion;
}

export const SmartChart: React.FC<SmartChartProps> = ({ data, suggestion }) => {
    const { chartType, config } = suggestion;
    const chartRef = useRef<HTMLDivElement>(null);

    const handleDownload = async () => {
        if (chartRef.current) {
            try {
                const dataUrl = await toPng(chartRef.current, { backgroundColor: '#111' });
                download(dataUrl, 'chart-export.png');
            } catch (error) {
                console.error('Could not download chart', error);
            }
        }
    };

    // Debugging info
    const allKeys = data && data.length > 0 ? Object.keys(data[0]) : [];
    const usedKeys = [config.xAxisKey, ...(Array.isArray(config.yAxisKey) ? config.yAxisKey : [config.yAxisKey])];
    const missingKeys = usedKeys.filter(k => k && !allKeys.includes(k));

    const CommonAxis = () => (
        <>
            <XAxis
                dataKey={config.xAxisKey}
                stroke="#888888"
                fontSize={12}
                tickLine={false}
                axisLine={false}
            />
            <YAxis
                stroke="#888888"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `${value}`}
            />
            <Tooltip
                contentStyle={{ backgroundColor: "#1f1f1f", border: "1px solid #333", borderRadius: "8px" }}
                labelStyle={{ color: "#fff" }}
            />
            <Legend />
        </>
    );

    const renderChart = () => {
        // If critical keys are missing, don't try to render
        if (missingKeys.length > 0) return null;

        switch (chartType) {
            case "bar":
            case "histogram":
                return (
                    <BarChart data={data}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                        <CommonAxis />
                        {Array.isArray(config.yAxisKey) ? (
                            config.yAxisKey.map((key, index) => (
                                <Bar key={key} dataKey={key} fill={COLORS[index % COLORS.length]} radius={[4, 4, 0, 0]} />
                            ))
                        ) : (
                            <Bar dataKey={config.yAxisKey} fill="#8884d8" radius={[4, 4, 0, 0]} />
                        )}
                    </BarChart>
                );

            case "line":
                return (
                    <LineChart data={data}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                        <CommonAxis />
                        {Array.isArray(config.yAxisKey) ? (
                            config.yAxisKey.map((key, index) => (
                                <Line
                                    key={key}
                                    type="monotone"
                                    dataKey={key}
                                    stroke={COLORS[index % COLORS.length]}
                                    strokeWidth={2}
                                    dot={{ r: 4 }}
                                    activeDot={{ r: 8 }}
                                />
                            ))
                        ) : (
                            <Line
                                type="monotone"
                                dataKey={config.yAxisKey}
                                stroke="#8884d8"
                                strokeWidth={2}
                                dot={{ r: 4 }}
                                activeDot={{ r: 8 }}
                            />
                        )}
                    </LineChart>
                );

            case "area":
                return (
                    <AreaChart data={data}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                        <CommonAxis />
                        <defs>
                            <linearGradient id="colorArea" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8} />
                                <stop offset="95%" stopColor="#8884d8" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <Area
                            type="monotone"
                            dataKey={Array.isArray(config.yAxisKey) ? config.yAxisKey[0] : config.yAxisKey}
                            stroke="#8884d8"
                            fillOpacity={1}
                            fill="url(#colorArea)"
                        />
                    </AreaChart>
                );

            case "scatter":
                return (
                    <ScatterChart>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                        <XAxis type="number" dataKey={config.xAxisKey} name={config.xAxisKey} stroke="#888888" />
                        <YAxis type="number" dataKey={Array.isArray(config.yAxisKey) ? config.yAxisKey[0] : config.yAxisKey} name={String(config.yAxisKey)} stroke="#888888" />
                        <Tooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={{ backgroundColor: "#1f1f1f", border: "1px solid #333" }} />
                        <Scatter name="Data" data={data} fill="#8884d8" />
                    </ScatterChart>
                );

            case "pie":
                return (
                    <PieChart>
                        <Pie
                            data={data}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label
                            outerRadius={120}
                            fill="#8884d8"
                            dataKey={Array.isArray(config.yAxisKey) ? config.yAxisKey[0] : config.yAxisKey}
                            nameKey={config.xAxisKey} // Often Pie uses Label as X
                        >
                            {data.map((_, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip contentStyle={{ backgroundColor: "#1f1f1f", border: "1px solid #333" }} />
                        <Legend />
                    </PieChart>
                );

            case "composed":
                return (
                    <BarChart data={data}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                        <CommonAxis />
                        {Array.isArray(config.yAxisKey) ? (
                            config.yAxisKey.map((key, index) => (
                                <Bar key={key} dataKey={key} fill={COLORS[index % COLORS.length]} radius={[4, 4, 0, 0]} />
                            ))
                        ) : (
                            <Bar dataKey={config.yAxisKey} fill="#8884d8" radius={[4, 4, 0, 0]} />
                        )}
                    </BarChart>
                );

            case "radar":
                return (
                    <RadarChart cx="50%" cy="50%" outerRadius={120} data={data}>
                        <PolarGrid stroke="#333" />
                        <PolarAngleAxis dataKey={config.xAxisKey} tick={{ fill: '#888' }} />
                        <PolarRadiusAxis angle={30} domain={[0, 'auto']} tick={{ fill: '#888' }} />
                        <Radar
                            name={String(config.yAxisKey)}
                            dataKey={Array.isArray(config.yAxisKey) ? config.yAxisKey[0] : config.yAxisKey}
                            stroke="#8884d8"
                            fill="#8884d8"
                            fillOpacity={0.6}
                        />
                        <Legend />
                        <Tooltip contentStyle={{ backgroundColor: "#1f1f1f", border: "1px solid #333" }} />
                    </RadarChart>
                );

            default:
                return (
                    <div className="flex items-center justify-center h-full text-zinc-500">
                        Unsupported chart type: {chartType}. Falling back to default...
                    </div>
                );
        }
    };

    return (
        <div
            ref={chartRef}
            className="w-full h-[600px] glass-card p-6 rounded-2xl flex flex-col relative"
        >
            <div className="mb-6 shrink-0 flex justify-between items-start">
                <div>
                    <h3 className="text-xl font-bold text-white">{config.title || "Data Visualization"}</h3>
                    <p className="text-zinc-400 text-sm mt-1">{config.description}</p>
                    <div className="text-xs text-indigo-400 mt-2 bg-indigo-500/10 px-2 py-1 rounded w-max border border-indigo-500/20">
                        AI Reasoning: {suggestion.reasoning.slice(0, 100)}...
                    </div>
                    {/* Debug info */}
                    <div className="mt-2 text-[10px] text-zinc-600 flex gap-2">
                        <span className="flex items-center gap-1"><Info className="w-3 h-3" /> Active Keys: {usedKeys.join(", ")}</span>
                    </div>
                </div>
                <button
                    onClick={handleDownload}
                    className="p-2 hover:bg-white/10 rounded-lg transition-colors text-zinc-400 hover:text-white"
                    title="Download Chart as PNG"
                >
                    <Download className="w-5 h-5" />
                </button>
            </div>

            {missingKeys.length > 0 && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-10 rounded-2xl">
                    <div className="bg-zinc-900 border border-red-500/30 p-6 rounded-xl max-w-md text-center">
                        <AlertOctagon className="w-10 h-10 text-red-500 mx-auto mb-4" />
                        <h3 className="text-lg font-bold text-white mb-2">Data Mismatch Error</h3>
                        <p className="text-zinc-400 text-sm mb-4">
                            The AI suggested a chart using columns that don't satisfy the renderer.
                        </p>
                        <div className="text-left bg-black/50 p-3 rounded-lg text-xs font-mono text-red-300">
                            Missing Keys: {missingKeys.join(", ")}<br />
                            Available Keys: {allKeys.slice(0, 5).join(", ")}...
                        </div>
                    </div>
                </div>
            )}

            <div className="flex-1 w-full min-h-0 bg-transparent">
                <ResponsiveContainer width="100%" height="100%">
                    {renderChart() || <div className="flex items-center justify-center h-full text-zinc-500">Rendering Error</div>}
                </ResponsiveContainer>
            </div>
        </div>
    );
};
