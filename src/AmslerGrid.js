import React, { useRef, useEffect, useState } from "react";
import html2canvas from "html2canvas";
import "./App.css" 


export default function AmslerGrid() {
  const canvasRef = useRef(null);
  const [warpPoint, setWarpPoint] = useState(null);

  // --- Grid Parameters ---
  const nLines = 25;
  const gridRange = 5;
  const points = 400;
  const warpStrength = 0.6;
  const waveFrequency = 3;
  const waveAmplitude = 0.3;
  const size = 800;

  // --- Oval parameters ---
  const dotCenter = { x: 0, y: 0 };
  const baseWidth = 0.2;
  const baseHeight = 0.2;

  // Convert logical grid coords to canvas pixels
  const toCanvas = (val) => ((val + gridRange) / (2 * gridRange)) * size;

  // Draw the entire grid
  const drawGrid = (cx = 0, cy = 0, warped = false) => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    ctx.clearRect(0, 0, size, size);
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, size, size);

    // Background shading near warped region
    if (warped) {
      const localRange = gridRange * 0.5;
      const res = 200;
      for (let i = 0; i < res; i++) {
        for (let j = 0; j < res; j++) {
          const x = -gridRange + (2 * gridRange * i) / res;
          const y = -gridRange + (2 * gridRange * j) / res;
          const distance = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2);
          const mask = Math.max(0, 1 - distance / localRange) ** 2;
          const shade = 255 - mask * 250; // gray falloff
          ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
          ctx.fillRect(toCanvas(x), toCanvas(-y), size / res + 1, size / res + 1);
        }
      }
    }

    ctx.strokeStyle = "black";
    ctx.lineWidth = 1;

    const linspace = (start, stop, num) => {
      const arr = [];
      const step = (stop - start) / (num - 1);
      for (let i = 0; i < num; i++) arr.push(start + step * i);
      return arr;
    };

    // Draw vertical lines
    linspace(-gridRange, gridRange, nLines).forEach((xi, i) => {
      const Y = linspace(-gridRange, gridRange, points);
      ctx.beginPath();
      Y.forEach((y, idx) => {
        let Xp = xi;
        if (warped) {
          const distance = Math.sqrt((xi - cx) ** 2 + (y - cy) ** 2);
          const warp = Math.exp(-0.25 * distance ** 2);
          const phaseShift = i * 0.4;
          const wave = Math.sin(waveFrequency * y + phaseShift) * waveAmplitude;
          Xp = xi - warpStrength * (xi - cx) * warp + wave * warp;
        }
        const px = toCanvas(Xp);
        const py = toCanvas(-y);
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();
    });

    // Draw horizontal lines
    linspace(-gridRange, gridRange, nLines).forEach((yi, j) => {
      const X = linspace(-gridRange, gridRange, points);
      ctx.beginPath();
      X.forEach((x, idx) => {
        let Yp = yi;
        if (warped) {
          const distance = Math.sqrt((x - cx) ** 2 + (yi - cy) ** 2);
          const warp = Math.exp(-0.25 * distance ** 2);
          const phaseShift = j * 0.4;
          const wave = Math.sin(waveFrequency * x + phaseShift) * waveAmplitude;
          Yp = yi - warpStrength * (yi - cy) * warp + wave * warp;
        }
        const px = toCanvas(x);
        const py = toCanvas(-Yp);
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();
    });

    // Oval stretching (center dot)
    let stretchX = 1;
    let stretchY = 1;
    if (warped) {
      const dx = cx - dotCenter.x;
      const dy = cy - dotCenter.y;
      stretchX = 0.5 + 1.0 * Math.abs(dx) / gridRange;
      stretchY = 0.5 + 1.0 * Math.abs(dy) / gridRange;
    }

    ctx.beginPath();
    ctx.ellipse(
      toCanvas(dotCenter.x),
      toCanvas(-dotCenter.y),
      (baseWidth * stretchX * size) / (2 * gridRange),
      (baseHeight * stretchY * size) / (2 * gridRange),
      0,
      0,
      2 * Math.PI
    );
    ctx.fillStyle = "black";
    ctx.fill();
  };

  // Initial grid draw
  useEffect(() => {
    drawGrid();
  }, []);

  // Handle canvas click (warp grid)
  const handleClick = (e) => {
    const rect = e.target.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / size) * (2 * gridRange) - gridRange;
    const y = -(((e.clientY - rect.top) / size) * (2 * gridRange) - gridRange);
    setWarpPoint({ x, y });
    drawGrid(x, y, true);
  };

  // Undo
  const handleUndo = () => {
    setWarpPoint(null);
    drawGrid();
  };

  // Download
  const handleDownload = async () => {
    const canvas = canvasRef.current;
    const canvasImage = await html2canvas(canvas);
    const link = document.createElement("a");
    link.download = "amsler_grid.png";
    link.href = canvasImage.toDataURL("image/png");
    link.click();
  };

  return (
    <div style={{ textAlign: "center" }}>
      <h2 style={{ margin: "20px", fontSize: "28px" }}>
        Amsler Grid Vison Test
      </h2>
      <canvas
        ref={canvasRef}
        width={size}
        height={size}
        onClick={handleClick}
        style={{
          border: "2px solid black",
          borderRadius: "12px",
          boxShadow: "0 0 10px rgba(0,0,0,0.2)",
          cursor: "crosshair",
        }}
      />
      <div style={{ marginTop: "15px" }}>
        <button
          onClick={handleUndo}
          style={{
            padding: "10px 20px",
            backgroundColor: "#d83030ff",
            color: "white",
            border: "none",
            borderRadius: "8px",
            fontWeight: "bold",
            marginRight: "10px",
            marginBottom:"20px",
            cursor: "pointer",
          }}
        >
          Undo
        </button>
        <button
          onClick={handleDownload}
          style={{
            padding: "10px 20px",
            backgroundColor: "#27ae60",
            color: "white",
            border: "none",
            borderRadius: "8px",
            fontWeight: "bold",
            cursor: "pointer",
          }}
        >
          Download Image
        </button>
      </div>
    </div>
    
  );
}
