import { GoogleGenerativeAI } from "@google/generative-ai";

// We'll init this with the key from env or user input
let genAI: GoogleGenerativeAI | null = null;
let model: any = null;

export const initGemini = (apiKey: string) => {
    genAI = new GoogleGenerativeAI(apiKey);
    model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
};

const DECISION_TREE_KNOWLEDGE = `
[... Insert the detailed Decision Tree Logic from the user prompt here ...]
1. Grafik Seçim Mantığı (Decision Tree Logic)
A. Dağılım (1 Numeric): Histogram, Density, Boxplot, Violin.
B. İlişki (2 Numeric): Scatter, Heatmap, 2D Density.
C. Sıralama (1 Numeric + 1 Categorical): Barplot, Lollipop.
D. Zaman (Ordered Numeric/Date): Line, Area, Stacked Area.
E. Parça-Bütün: Treemap, Donut (avoid if possible), Stacked Bar.
F. Harita: Choropleth, Bubble Map.

Common Mistakes:
- Avoid Pie/Donut if possible.
- Avoid Spaghetti charts.
- Start Bars at 0.
- Avoid Rainbow palettes.
`;

export interface ChartSuggestion {
    chartType:
    | "bar"
    | "line"
    | "area"
    | "scatter"
    | "pie"
    | "radar"
    | "composed"
    | "treemap"
    | "histogram" // mapped to bar
    | "violin"    // specialized
    | "density"   // specialized
    | "heatmap"   // specialized
    | "other";
    reasoning: string;
    config: {
        xAxisKey: string;
        yAxisKey: string | string[];
        groupByKey?: string;
        title: string;
        description: string;
    };
}

export const analyzeDatasetWithGemini = async (
    fileName: string,
    columns: string[],
    sampleData: any[],
    rowCount: number,
    imageBase64?: string
): Promise<ChartSuggestion> => {
    if (!model) throw new Error("Gemini API not initialized");

    let promptText = `
    You are an expert Data Visualization Architect. Use the following "Decision Tree Logic" to select the BEST chart type.
    
    KNOWLEDGE BASE:
    ${DECISION_TREE_KNOWLEDGE}

    DATASET META:
    File: ${fileName}
    Rows: ${rowCount}
    Columns: ${columns.join(", ")}
    Sample Data (first 5 rows):
    ${JSON.stringify(sampleData.slice(0, 5), null, 2)}

    TASK:
    Analyze the columns and values (detect types: numeric, categorical, date) and choose the most effective visualization.
    Refuse to use Pie charts unless absolutely perfect for "Part of Whole" with few categories. Prefer Bar/Treemap.
    If 2 Numeric: Scatter.
    If 1 Numeric + 1 Categorical: Bar.
    If Date involved: Line/Area.

    CRITICAL: You MUST use the exact column names listed in "DATASET META > Columns" for the xAxisKey and yAxisKey.
    DO NOT infer new names or use values from the rows as keys. Use the keys exactly as provided (e.g. if column is "Column_1", use "Column_1").
    `;

    if (imageBase64) {
        promptText += `\n\nUSER REFERENCE IMAGE PROVIDED: The user has attached an image of a chart style they like. PRIORITIZE identifying the chart type in the image and using that SAME Chart Type for the dataset if applicable.`;
    }

    promptText += `
    RETURN JSON ONLY (No markdown):
    {
      "chartType": "bar" | "line" | "area" | "scatter" | "pie" | "radar" | "treemap" | "composed",
      "reasoning": "Explanation based on the decision tree rules...",
      "config": {
        "xAxisKey": "exact_column_name_from_metadata",
        "yAxisKey": "exact_column_name_from_metadata", 혹은 ["col1", "col2"] for multi-line,
        "groupByKey": "optional_column_for_grouping",
        "title": "Chart Title",
        "description": "Chart Description"
      }
    }
  `;

    try {
        let result;
        if (imageBase64) {
            // Remove header if present (e.g., "data:image/png;base64,")
            const base64Data = imageBase64.split(",")[1] || imageBase64;
            const imagePart = {
                inlineData: {
                    data: base64Data,
                    mimeType: "image/png", // Assuming PNG or JPEG, Gemini is usually flexible
                },
            };
            result = await model.generateContent([promptText, imagePart]);
        } else {
            result = await model.generateContent(promptText);
        }

        const response = result.response;
        const text = response.text();
        // Clean code blocks if present
        const cleanedText = text.replace(/```json/g, "").replace(/```/g, "").trim();
        return JSON.parse(cleanedText);
    } catch (error) {
        console.error("Gemini Analysis Error:", error);
        throw error;
    }
};
