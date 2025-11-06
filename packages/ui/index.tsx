import React from "react";
import { tokens } from "@leek/theme";

const shadowPill = (bg: string = "#FFFFFF"): React.CSSProperties => ({
  background: bg,
  border: `1px solid ${tokens.colors.border}`,
  borderRadius: tokens.radius.pill,
  boxShadow: [
    "0 6px 12px rgba(0,0,0,0.08)",
    "0 1px 2px rgba(0,0,0,0.04)",
    "inset 0 1px 0 rgba(255,255,255,0.90)",
    "inset 0 -1px 0 rgba(0,0,0,0.03)",
  ].join(", "),
});

const shadowPillActive = (bg: string = tokens.colors.primary): React.CSSProperties => ({
  background: `linear-gradient(180deg, ${tokens.colors.primaryTint} 0%, ${bg} 100%)`,
  border: "1px solid transparent",
  borderRadius: tokens.radius.pill,
  boxShadow: [
    "inset 0 2px 4px rgba(255,255,255,0.15)",
    "inset 0 -4px 8px rgba(0,0,0,0.18)",
    `0 10px 18px ${tokens.colors.primary}30`,
    "0 2px 4px rgba(0,0,0,0.08)",
  ].join(", "),
});

const shadowCard: React.CSSProperties = {
  border: `1px solid ${tokens.colors.border}`,
  borderRadius: 24,
  boxShadow: "0 18px 40px rgba(0,0,0,0.12), 0 4px 10px rgba(0,0,0,0.06)",
  background: "#FFFFFF",
};

export const Button: React.FC<{ primary?: boolean }> = ({ children, primary = true }) => {
  const base = primary ? shadowPillActive(tokens.colors.primary) : shadowPill("#FFFFFF");
  const color = primary ? "#FFFFFF" : tokens.colors.ink2;
  return (
    <button
      style={{
        ...base,
        minHeight: 44,
        padding: "0 20px",
        fontSize: 14,
        fontWeight: 600,
        color,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {children}
    </button>
  );
};

export const Pill: React.FC<{ selected?: boolean } & React.HTMLAttributes<HTMLSpanElement>> = ({
  children,
  selected,
  ...rest
}) => {
  const base = selected ? shadowPillActive(tokens.colors.primary) : shadowPill("#FFFFFF");
  const color = selected ? "#FFFFFF" : tokens.colors.ink2;
  return (
    <span
      {...rest}
      style={{
        ...base,
        padding: "8px 16px",
        fontSize: 13,
        fontWeight: 500,
        color,
        display: "inline-flex",
        alignItems: "center",
        whiteSpace: "nowrap",
        cursor: "pointer",
      }}
    >
      {children}
    </span>
  );
};

export const ProductCard: React.FC<{ title: string; price: string; old?: string; tag?: string }> = ({
  title,
  price,
  old,
  tag,
}) => {
  return (
    <div style={{ ...shadowCard, padding: 12, width: 184 }}>
      <div
        style={{
          borderRadius: 20,
          overflow: "hidden",
          marginBottom: 12,
          background: `linear-gradient(135deg, ${tokens.colors.soft} 0%, ${tokens.colors.soft2} 100%)`,
          boxShadow: "inset 0 2px 0 rgba(255,255,255,0.8)",
        }}
      >
        <div
          style={{
            width: "100%",
            paddingTop: "100%",
            position: "relative",
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "grid",
              placeItems: "center",
            }}
          >
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: 28,
                background: `linear-gradient(135deg, ${tokens.colors.primaryTint}, ${tokens.colors.primary})`,
              }}
            />
          </div>
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
        <div>
          <div style={{ fontSize: 16, fontWeight: 600, color: tokens.colors.ink }}>{title}</div>
          <div style={{ fontSize: 12, color: tokens.colors.ink3 }}>1 kg • Local</div>
          <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
            <div style={{ fontSize: 18, fontWeight: 700, color: tokens.colors.ink }}>{price}</div>
            {old && (
              <div style={{ fontSize: 12, color: tokens.colors.ink3, textDecoration: "line-through" }}>{old}</div>
            )}
          </div>
        </div>
        <button
          style={{
            ...shadowPillActive(tokens.colors.primary),
            width: 44,
            height: 44,
            borderRadius: 22,
            display: "grid",
            placeItems: "center",
            color: "#FFFFFF",
          }}
        >
          +
        </button>
      </div>
      {tag && (
        <div style={{ marginTop: 10 }}>
          <span
            style={{
              ...shadowPill("#FFFFFF"),
              padding: "4px 10px",
              fontSize: 11,
              fontWeight: 500,
              color: tokens.colors.primaryDark,
            }}
          >
            {tag}
          </span>
        </div>
      )}
    </div>
  );
};
