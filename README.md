# Dream Journal

An elegant, high-fidelity React-based dream tracking application. It features a cozy **"Astronomical Star Atlas"** light-theme design, liquid glass panels, and premium animations powered by **GSAP** and **HTML5 Canvas**.

---

## 🌌 Aesthetics & Design Philosophy

Dream Journal is designed as a digital star-atlas and astronomical sketchbook, trading heavy dark modes for a sleek, light **Onyx White** aesthetic with **Midnight Blue** accents.

*   **Onyx White Background**: A soft, premium, off-white background overlayed with a subtle astronomical coordinate grid.
*   **Liquid Glass Panels**: Cards and forms rendered as semi-transparent white containers with high backdrop blur, crisp border highlights, and soft liquid-like drop shadows.
*   **Constellation Particles**: A background canvas animating a drift of connecting starry nodes, forming elegant constellations that slide behind your entries.
*   **GSAP Orchestrated Motion**: High-fidelity micro-interactions and transitions, including tab slide-fades, card list staggers, crystal ball breathing effects, and drawing vector path traces for trend charts.

---

## 🛠️ Features

1.  **Constellation Background**: Dynamic canvas-based star coordinate system drifting at a relaxing speed, connecting nearby nodes with delicate midnight blue vector lines.
2.  **Dream Logging (DreamForm)**: A comprehensive logger featuring moon-phase lucidity selectors (1-5), emoji-based emotional tags, customizable search tags, and pre-defined theme selectors.
3.  **Memory Timeline Feed (DreamTimeline)**: A responsive, wide-screen feed displaying chronological dream entries in collapsible drawers. Includes instant search, type filters (Normal, Lucid, Nightmare, Recurring), mood filters, and date/lucidity sorting.
4.  **Pattern Analytics (DreamInsights)**: An interactive analytics panel rendering custom responsive SVG charts:
    *   *Lucidity Trend*: A vector path showing lucidity fluctuations across last 7 entries, animated to draw itself on mount.
    *   *Mood Concentric Gauge*: Nested ring charts displaying percentages of emotional states.
    *   *Category Breakdown*: Stacked comparison progress bars.
    *   *Theme Tag Cloud*: Size-weighted word cloud organizing top topics.
5.  **Simulated Symbolic AI (DreamOracle)**: An interactive interpreter analyzing entry text for psychological archetypes. Features a liquid glass crystal ball that pulses and rotates using GSAP during analysis.
6.  **Celestial Ambient Soundscape**: A Web Audio API-driven synthesizer that generates a gentle, high-pitched chord of celestial bells and filter-modulated sine sweeps to establish a meditative environment.

---

## 💻 Tech Stack

| Technology | Purpose |
| :--- | :--- |
| **React 19** | Core UI framework |
| **TypeScript** | Strict compile-time type safety |
| **GSAP (GreenSock)** | Premium physics-based and timeline animations |
| **Tailwind CSS v4** | Modern CSS styling and layout |
| **Web Audio API** | Dynamic ambient synthesizer |
| **HTML5 Canvas** | High-performance particle constellation rendering |
| **Vite** | Lightning-fast development server & bundler |

---

## 🚀 Getting Started

### Prerequisites

*   **Node.js** (v18.0.0 or higher)
*   **npm** (or yarn/pnpm)

### Installation & Run

1.  Navigate to the project directory:
    ```bash
    cd dream-journal
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Run the development server:
    ```bash
    npm run dev
    ```
4.  Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 📂 Project Structure

```text
dream-journal/
├── public/
├── src/
│   ├── components/
│   │   ├── ConstellationBackground.tsx  # Canvas particle constellation web
│   │   ├── DreamForm.tsx                 # Logging form with tags & lucidity
│   │   ├── DreamTimeline.tsx             # Filterable chronological dream feed
│   │   ├── DreamInsights.tsx             # Custom SVG charts & analytics
│   │   ├── DreamOracle.tsx               # Simulated AI interpreter & crystal ball
│   ├── mockData.ts                       # Preset dream memory entries
│   ├── types.ts                          # Shared TypeScript interfaces
│   ├── index.css                         # CSS theme config & liquid glass styles
│   ├── App.tsx                           # Tab navigation, state, & audio synth
│   └── main.tsx
├── index.html
├── package.json
└── vite.config.ts
```

---

## 🔒 Privacy & Data

*   **User Sessions & Authentication**: The application features a secure Sign In and Sign Up gateway to isolate and protect your personal dream entries.
*   **Database & Server Storage**: Credentials and dream records are stored securely on the database server. All transmission of sensitive information is encrypted over the network to guarantee that your private thoughts, feelings, and personal dreamscapes remain entirely confidential and secure.
