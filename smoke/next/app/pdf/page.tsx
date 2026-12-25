"use client";

// The app's one line of set-up: this client module runs before any preview it renders.
import "../pdf-loader";
import { PdfDemo } from "../pdf-demo";

export default function PdfPage() {
  return <main><PdfDemo /></main>;
}
