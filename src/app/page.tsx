"use client";
import React from "react";
import { Github, Linkedin } from "lucide-react";

const GITHUB_URL = "https://github.com/sanjib2006";
const LINKEDIN_URL = "https://www.linkedin.com/in/sanjib-behera06/";

export default function HomePage() {
  return (
    <main
      style={{
        maxWidth: 950,
        margin: "3rem auto",
        padding: "3rem",
        fontFamily: "system-ui, -apple-system, sans-serif",
        background: "linear-gradient(135deg, #f9f9ff 0%, #f3f6fa 100%)",
        color: "#1e293b",
        borderRadius: "28px",
        boxShadow: "0 25px 70px rgba(0,0,0,0.1)",
        border: "1px solid #e5e7eb",
      }}
    >
      {/* Hero Section */}
      <div style={{ textAlign: "center", marginBottom: "4rem" }}>
        <h1
          style={{
            fontSize: "3.5rem",
            marginBottom: "1rem",
            background:
              "linear-gradient(90deg, #667eea, #764ba2, #ff6ec7, #4ade80)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            fontWeight: "800",
            letterSpacing: "-1px",
          }}
        >
          Welcome to Webfinity
        </h1>
        <p
          style={{
            fontSize: "1.3rem",
            color: "#475569",
            maxWidth: "720px",
            margin: "0 auto",
            lineHeight: 1.7,
          }}
        >
          <span style={{ fontWeight: "600", color: "#111827" }}>
            Webfinity
          </span>{" "}
          is an{" "}
          <span
            style={{
              background: "#eef2ff",
              color: "#4338ca",
              fontWeight: "700",
              padding: "2px 8px",
              borderRadius: "6px",
            }}
          >
            infinite web
          </span>
          — you can type any{" "}
          <span
            style={{
              background: "#ecfdf5",
              color: "#047857",
              fontWeight: "700",
              padding: "2px 8px",
              borderRadius: "6px",
            }}
          >
            endpoint / url / page
          </span>{" "}
          after <code style={{ color: "#334155" }}>/</code> and it will be
          instantly generated.
        </p>
      </div>

      {/* About Section */}
      <section
        style={{
          marginBottom: "3rem",
          padding: "2.5rem",
          background: "rgba(255, 255, 255, 0.9)",
          backdropFilter: "blur(12px)",
          borderRadius: "22px",
          border: "1px solid #e2e8f0",
          boxShadow: "0 8px 24px rgba(0,0,0,0.05)",
        }}
      >
        <h2
          style={{
            fontSize: "2rem",
            marginBottom: "1.2rem",
            fontWeight: "700",
            color: "#1e293b",
          }}
        >
          About Webfinity
        </h2>
        <p
          style={{
            lineHeight: 1.8,
            fontSize: "1.15rem",
            color: "#475569",
            margin: 0,
          }}
        >
          This project is a unique exploration of{" "}
          <span
            style={{
              color: "#6366f1",
              fontWeight: "600",
              background: "#eef2ff",
              padding: "2px 6px",
              borderRadius: "6px",
            }}
          >
            web navigation without limits
          </span>
          . It’s inspired by a concept I first came across on{" "}
          <span
            style={{
              color: "#ec4899",
              fontWeight: "600",
              background: "#fdf2f8",
              padding: "2px 6px",
              borderRadius: "6px",
            }}
          >
            Instagram Reels
          </span>{" "}
          — reimagined into an interactive experience.
        </p>
      </section>

      {/* Connect Section */}
      <section
        style={{
          padding: "2.5rem",
          background: "#fff",
          borderRadius: "22px",
          border: "1px solid #e5e7eb",
          boxShadow: "0 6px 20px rgba(0,0,0,0.06)",
          marginBottom: "2.5rem",
        }}
      >
        <h2
          style={{
            fontSize: "2rem",
            marginBottom: "1.5rem",
            fontWeight: "700",
            color: "#1e293b",
          }}
        >
          Connect with Me
        </h2>
        <div
          style={{
            display: "flex",
            gap: "1.2rem",
            flexWrap: "wrap",
          }}
        >
          {/* GitHub */}
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              padding: "14px 28px",
              backgroundColor: "#f9fafb",
              color: "#111827",
              textDecoration: "none",
              fontWeight: "600",
              borderRadius: "14px",
              border: "2px solid #e5e7eb",
              transition: "all 0.3s ease",
              fontSize: "1.05rem",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "#24292f";
              e.currentTarget.style.color = "#fff";
              e.currentTarget.style.borderColor = "#24292f";
              e.currentTarget.style.transform = "translateY(-3px)";
              e.currentTarget.style.boxShadow =
                "0 8px 20px rgba(0,0,0,0.15)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "#f9fafb";
              e.currentTarget.style.color = "#111827";
              e.currentTarget.style.borderColor = "#e5e7eb";
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "none";
            }}
          >
            <Github size={20} /> GitHub
          </a>

          {/* LinkedIn */}
          <a
            href={LINKEDIN_URL}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              padding: "14px 28px",
              backgroundColor: "#f9fafb",
              color: "#111827",
              textDecoration: "none",
              fontWeight: "600",
              borderRadius: "14px",
              border: "2px solid #e5e7eb",
              transition: "all 0.3s ease",
              fontSize: "1.05rem",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "#0077b5";
              e.currentTarget.style.color = "#fff";
              e.currentTarget.style.borderColor = "#0077b5";
              e.currentTarget.style.transform = "translateY(-3px)";
              e.currentTarget.style.boxShadow =
                "0 8px 20px rgba(0,118,181,0.2)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "#f9fafb";
              e.currentTarget.style.color = "#111827";
              e.currentTarget.style.borderColor = "#e5e7eb";
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "none";
            }}
          >
            <Linkedin size={20} /> LinkedIn
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer
        style={{
          textAlign: "center",
          fontSize: "0.95rem",
          color: "#64748b",
          paddingTop: "1rem",
          borderTop: "1px solid #e2e8f0",
        }}
      >
        <p>
          Credits — inspired from an{" "}
          <span style={{ color: "#ec4899", fontWeight: "600" }}>
            Instagram Reel
          </span>
          .
        </p>
      </footer>
    </main>
  );
}
