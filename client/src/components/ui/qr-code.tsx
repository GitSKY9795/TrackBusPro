import { useEffect, useRef } from "react";
import QRCode from "qrcode";
import { cn } from "@/lib/utils";

interface QRCodeProps {
  value: string;
  size?: number;
  className?: string;
  errorCorrectionLevel?: "L" | "M" | "Q" | "H";
  margin?: number;
  color?: {
    dark?: string;
    light?: string;
  };
}

export function QRCodeComponent({ 
  value, 
  size = 200, 
  className,
  errorCorrectionLevel = "M",
  margin = 4,
  color = { dark: "#000000", light: "#FFFFFF" }
}: QRCodeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (canvasRef.current && value) {
      QRCode.toCanvas(
        canvasRef.current,
        value,
        {
          width: size,
          margin,
          errorCorrectionLevel,
          color,
        },
        (error) => {
          if (error) {
            console.error("QR Code generation error:", error);
          }
        }
      );
    }
  }, [value, size, margin, errorCorrectionLevel, color]);

  return (
    <div className={cn("inline-block", className)}>
      <canvas
        ref={canvasRef}
        className="border border-border rounded-md"
        style={{ maxWidth: "100%", height: "auto" }}
      />
    </div>
  );
}

export async function generateQRCodeDataURL(
  value: string,
  options?: {
    width?: number;
    margin?: number;
    errorCorrectionLevel?: "L" | "M" | "Q" | "H";
    color?: { dark?: string; light?: string };
  }
): Promise<string> {
  try {
    return await QRCode.toDataURL(value, {
      width: options?.width || 200,
      margin: options?.margin || 4,
      errorCorrectionLevel: options?.errorCorrectionLevel || "M",
      color: options?.color || { dark: "#000000", light: "#FFFFFF" },
    });
  } catch (error) {
    console.error("QR Code generation error:", error);
    throw error;
  }
}

export { QRCodeComponent as QRCode };
