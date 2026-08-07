import { ImageResponse } from "next/og";

export const alt = "CiviSense Joinville — a cidade em um só mapa";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0f172a",
          color: "#f8fafc",
          padding: "72px 80px",
          fontFamily: "sans-serif",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            width: 520,
            height: 520,
            borderRadius: 520,
            right: -100,
            top: -120,
            background: "radial-gradient(circle, #0369a1 0%, rgba(3,105,161,0) 70%)",
            opacity: 0.9,
          }}
        />
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              width: 54,
              height: 54,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 18,
              background: "#38bdf8",
              color: "#0f172a",
              fontSize: 30,
              fontWeight: 800,
            }}
          >
            C
          </div>
          <div style={{ display: "flex", fontSize: 30, fontWeight: 700 }}>
            CiviSense Joinville
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", maxWidth: 860 }}>
          <div style={{ fontSize: 78, lineHeight: 0.98, letterSpacing: -3, fontWeight: 800 }}>
            Joinville, vista por quem vive a cidade.
          </div>
          <div style={{ marginTop: 30, fontSize: 27, color: "#cbd5e1" }}>
            Ocorrências urbanas em um mapa colaborativo, acessível e transparente.
          </div>
        </div>
        <div style={{ display: "flex", fontSize: 20, color: "#7dd3fc" }}>
          Dados demonstrativos • Projeto independente
        </div>
      </div>
    ),
    size,
  );
}
