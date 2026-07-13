"use client";

import React, { useState } from "react";
import { Button, Card, Field, Input, Select, Textarea } from "@iss/ui";

export default function ToolsClient() {
  const [captionInput, setCaptionInput] = useState("");
  const [captionOutput, setCaptionOutput] = useState<string[]>([]);
  
  const [widthInput, setWidthInput] = useState("1920");
  const [heightInput, setHeightInput] = useState("1080");
  const [targetRatio, setTargetRatio] = useState("9:16");
  const [ratioOutput, setRatioOutput] = useState("");

  const handleProcessCaptions = () => {
    if (!captionInput.trim()) return;
    const words = captionInput.trim().split(/\s+/);
    const lines: string[] = [];
    let currentLine = "";
    
    for (const word of words) {
      if ((currentLine + " " + word).trim().length <= 42) {
        currentLine = (currentLine + " " + word).trim();
      } else {
        lines.push(currentLine);
        currentLine = word;
      }
    }
    if (currentLine) {
      lines.push(currentLine);
    }
    setCaptionOutput(lines);
  };

  const handleCalculateRatio = () => {
    const w = parseFloat(widthInput);
    const h = parseFloat(heightInput);
    if (isNaN(w) || isNaN(h) || w <= 0 || h <= 0) {
      setRatioOutput("Invalid dimensions.");
      return;
    }
    
    let targetW = w;
    let targetH = h;
    
    if (targetRatio === "9:16") {
      const targetHeight = (w * 16) / 9;
      if (targetHeight <= h) {
        targetW = w;
        targetH = targetHeight;
      } else {
        targetW = (h * 9) / 16;
        targetH = h;
      }
    } else if (targetRatio === "16:9") {
      const targetHeight = (w * 9) / 16;
      if (targetHeight <= h) {
        targetW = w;
        targetH = targetHeight;
      } else {
        targetW = (h * 16) / 9;
        targetH = h;
      }
    } else if (targetRatio === "1:1") {
      const minSide = Math.min(w, h);
      targetW = minSide;
      targetH = minSide;
    }
    
    const cropX = Math.max(0, (w - targetW) / 2);
    const cropY = Math.max(0, (h - targetH) / 2);
    
    setRatioOutput(
      `Target Crop dimensions: ${Math.round(targetW)} x ${Math.round(targetH)}. Offset crop coordinates: X=${Math.round(cropX)}, Y=${Math.round(cropY)}.`
    );
  };

  return (
    <div className="grid two">
      <Card>
        <h2>Caption Splitter Helper</h2>
        <p style={{ marginBottom: "1rem", fontSize: "14px" }}>
          Splits raw transcription or copy paragraphs to a maximum caption length of 42 characters per line, optimal for reels, titles, and mobile screens.
        </p>
        <Field id="captions" label="Raw Copy Input">
          <Textarea
            id="captions"
            rows={4}
            value={captionInput}
            onChange={(e) => setCaptionInput(e.target.value)}
            placeholder="Type or paste long text paragraphs here..."
          />
        </Field>
        
        <div style={{ marginTop: "1rem" }}>
          <Button onClick={handleProcessCaptions} variant="primary">
            Format Captions & Subtitles
          </Button>
        </div>

        {captionOutput.length > 0 && (
          <div style={{ marginTop: "1.5rem" }}>
            <h4>Subtitles Preview Output:</h4>
            <div className="page-list" style={{ marginTop: "0.5rem", padding: "0.75rem", background: "var(--color-bg)", border: "1px solid var(--color-border)", borderRadius: "4px" }}>
              {captionOutput.map((l, index) => (
                <div key={index} style={{ fontFamily: "monospace", fontSize: "13px", padding: "2px 0" }}>
                  <span style={{ color: "var(--color-bg-fg-muted)", marginRight: "1rem" }}>Line {index + 1}:</span>
                  <strong>{l}</strong> ({l.length} chars)
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>

      <Card>
        <h2>Aspect Ratio Planner Converter</h2>
        <p style={{ marginBottom: "1rem", fontSize: "14px" }}>
          Calculate crop dimensions and offsets to reframe high-resolution landscape assets (16:9) to vertical video feeds (9:16) or square cards (1:1).
        </p>
        <div className="grid two">
          <Field id="width" label="Original Width (px)">
            <Input
              id="width"
              type="number"
              value={widthInput}
              onChange={(e) => setWidthInput(e.target.value)}
            />
          </Field>
          
          <Field id="height" label="Original Height (px)">
            <Input
              id="height"
              type="number"
              value={heightInput}
              onChange={(e) => setHeightInput(e.target.value)}
            />
          </Field>
        </div>

        <Field id="ratio" label="Target Aspect Ratio Ratio">
          <Select
            id="ratio"
            value={targetRatio}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setTargetRatio(e.target.value)}
          >
            <option value="9:16">9:16 (Vertical Reels/Shorts)</option>
            <option value="16:9">16:9 (Landscape Cinematic)</option>
            <option value="1:1">1:1 (Square Instagram/Feed)</option>
          </Select>
        </Field>

        <div style={{ marginTop: "1rem" }}>
          <Button onClick={handleCalculateRatio} variant="primary">
            Calculate Dimensions Crop
          </Button>
        </div>

        {ratioOutput && (
          <div style={{ marginTop: "1.5rem", padding: "0.75rem", background: "var(--color-bg)", border: "1px solid var(--color-border)", borderRadius: "4px", fontSize: "14px" }}>
            <strong>Results:</strong>
            <p style={{ marginTop: "0.25rem" }}>{ratioOutput}</p>
          </div>
        )}
      </Card>
    </div>
  );
}
