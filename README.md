<div align="center">

# 🎓 ClassReady

### Device Check & Troubleshooting Assistant

**Check your devices. Resolve technical issues. Join your class with confidence.**

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)

![Build](https://img.shields.io/badge/Production%20Build-Passed-22c55e?style=flat-square)
![Layout](https://img.shields.io/badge/Layout-Responsive-2563eb?style=flat-square)

[Overview](#-overview) • [Features](#-features) • [Architecture](#-architecture) • [Getting Started](#-getting-started) • [Testing](#-testing)

</div>

---

## 📖 Overview

ClassReady is a browser-based diagnostic assistant designed to help students and tutors identify and resolve common technical issues before joining online classes.

It combines device readiness checks, interactive troubleshooting and shareable diagnostic reports in a single responsive interface.

## ✨ Features

| Feature | Description |
| :--- | :--- |
| 📷 Camera check | Live preview, device selection and user confirmation |
| 🎙️ Microphone check | Real-time audio level monitoring and device selection |
| 🔊 Speaker check | Audio playback with user confirmation |
| 🔐 Permissions | Camera and microphone permission detection |
| 💻 System information | Browser, operating system and secure context detection |
| 🛠️ Troubleshooting | Guided solutions with feedback and escalation |
| 📋 Diagnostics | Generate and copy a technical support report |
| 🔄 Reset | Clear previous results and restart device checks |
| 📱 Responsive UI | Layout designed for desktop and smaller screens |

## 🖼️ Application Preview

<!-- Add screenshots to docs/screenshots/ and uncomment the corresponding lines. -->
<!-- ![Desktop dashboard](docs/screenshots/dashboard.png) -->
<!-- ![Troubleshooting assistant](docs/screenshots/troubleshooting.png) -->
<!-- ![Mobile layout](docs/screenshots/mobile.png) -->

## 🏗️ Architecture

```mermaid
flowchart TD
    A[ClassReady UI] --> B[System and permission checks]
    A --> C[Device testing]
    B --> D[Application state]
    C --> D
    D --> E[Overall readiness]
    D --> F[Troubleshooting assistant]
    F --> D
    D --> G[Diagnostic report]
```

## ⚙️ Technology Stack

| Technology | Purpose |
| :--- | :--- |
| HTML5 & CSS3 | Structure, styling and responsive layout |
| Vanilla JavaScript | Application logic and state management |
| Vite | Development server and production build |
| MediaDevices API | Camera and microphone access |
| Web Audio API | Audio monitoring and playback |
| Permissions API | Permission status detection |
| Clipboard API | Copy diagnostic reports |

## 📂 Project Structure

```text
ClassReady/
├── src/
│   ├── main.js              # Application orchestration
│   ├── deviceCheck.js       # Device testing
│   ├── diagnostics.js       # Diagnostic logic
│   ├── environment.js       # System information
│   ├── permissions.js       # Permission handling
│   ├── troubleshooting.js  # Guided troubleshooting
│   └── style.css            # Application styling
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
├── .gitignore
└── README.md
```

## 🚀 Getting Started

**Prerequisites:** Node.js (compatible with the installed Vite version), npm and a modern browser.

### 1. Clone the repository

```bash
git clone https://github.com/bishnu-sah/ClassReady.git
cd ClassReady
```

### 2. Install dependencies

```bash
npm ci
```

### 3. Start the development server

```bash
npm run dev
```

Open the local URL displayed in the terminal (typically `http://localhost:5173`).

### 4. Build and preview

```bash
npm run build
npm run preview
```

Open the preview URL (typically `http://localhost:4173`).

## 🛠️ Troubleshooting Workflow

1. Select the problem you are experiencing.
2. Follow the suggested troubleshooting step.
3. Confirm whether the solution worked.
4. Continue to the next step if necessary.
5. Retest the affected device after a successful solution.
6. If the issue persists, generate and share a diagnostic report with technical support.

## 📋 Diagnostic Report

The report summarizes system information, device availability, permissions, test results, detected errors, troubleshooting history, overall readiness and generation time.

## 🧪 Testing

| Verification | Status |
| :--- | :--- |
| Production build | Passed |
| Production preview initialization | Passed |
| Device enumeration and granted permission detection | Verified |
| Reset functionality | Verified |
| Mobile layout in Chrome DevTools (393 px) | Visible upper sections verified |
| Physical mobile devices and cross-browser compatibility | Further testing required |

## ⚠️ Limitations

- Camera and microphone access generally requires HTTPS or localhost.
- Device availability depends on hardware, browser support and permissions.
- Camera and speaker tests require user confirmation.
- Mobile emulation does not verify physical mobile hardware compatibility.
- A successful device check does not guarantee connectivity to an online class platform.

## 🔮 Future Enhancements

- Network connectivity and latency diagnostics
- Downloadable diagnostic reports
- Expanded browser-specific troubleshooting
- Technical support ticketing integration

---

<div align="center">

### 👨‍💻 Developed by Bishnu Sah

[![GitHub](https://img.shields.io/badge/GitHub-bishnu--sah-181717?style=for-the-badge&logo=github)](https://github.com/bishnu-sah)

**Built to make online learning more reliable.**

</div>
