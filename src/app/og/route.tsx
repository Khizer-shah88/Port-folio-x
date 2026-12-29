import { ImageResponse } from "next/og";
import { baseURL } from "@/app/resources/config";
import { profile } from "@/app/resources/site";

export const runtime = "edge";

const font = fetch(new URL("../../../public/fonts/Inter.ttf", import.meta.url)).then((res) =>
  res.arrayBuffer(),
);

export async function GET(request: Request) {
  const title = new URL(request.url).searchParams.get("title") || profile.role;

  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        width: "100%",
        height: "100%",
        padding: 72,
        background: "#4a1026",
        color: "#f8e9df",
        fontFamily: "Inter",
      }}
    >
      <div style={{ fontSize: title.length > 40 ? 76 : 104, lineHeight: 1.05, letterSpacing: "-0.04em" }}>
        {title}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 34 }}>
        <span>{profile.name}</span>
        <span>{baseURL}</span>
      </div>
    </div>,
    {
      width: 1200,
      height: 630,
      fonts: [{ name: "Inter", data: await font, style: "normal" }],
    },
  );
}
