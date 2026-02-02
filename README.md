# 🌐 NETFLOW ANALYZER [NETPHANTOM EDITION]

![Version](https://img.shields.io/badge/VERSION-1.0.0-00ff41?style=flat-square&logo=terminal)
![License](https://img.shields.io/badge/LICENSE-MIT-00d9ff?style=flat-square)
![Status](https://img.shields.io/badge/STATUS-OPERATIONAL-00ff41?style=flat-square&animate=pulse)

> "The wire never lies. You just have to know how to listen." — **NetPhantom**

An elite, high-performance network forensics and traffic analysis dashboard designed for modern security operatives. This tool provides real-time traffic visualization, heuristic anomaly detection, and AI-powered threat hunting via the Gemini 3 Pro Neural Core.

---

## ⚡ KEY FEATURES

*   **LIVE_CAPTURE**: Real-time bitstream velocity monitoring and packet dissection.
*   **THREAT_HUNTER v2.0**: Direct uplink to Gemini AI for deep heuristic analysis of suspicious traffic patterns.
*   **METRIC_VISUALS**: Dynamic bandwidth distribution and protocol breakdown charts powered by Recharts.
*   **FORENSIC_INSPECTOR**: Deep-dive into packet payloads with hexadecimal views and risk scoring.
*   **SYSTEM_REBOOT**: Full kernel purge and telemetry reset functionality.
*   **CYBERPUNK_UI**: Matrix-inspired aesthetics with reactive scanlines and glitch-text effects.

---

## 🛠 TECH STACK

*   **Core**: [React 19](https://react.dev/)
*   **Intelligence**: [Google Gemini API (@google/genai)](https://ai.google.dev/)
*   **Dynamics**: [Framer Motion](https://www.framer.com/motion/)
*   **Visualization**: [Recharts](https://recharts.org/)
*   **Styling**: [Tailwind CSS](https://tailwindcss.com/)
*   **Icons**: [Lucide React](https://lucide.dev/)

---

## 🚀 DEPLOYMENT & SETUP

### Local Environment
This project uses **ESM Modules** and **CDN-based imports** for maximum portability and zero-config setup.

1.  **Clone the Repository**:
    ```bash
    git clone https://github.com/your-username/netflow-analyzer.git
    cd netflow-analyzer
    ```

2.  **Configure API Access**:
    Ensure your environment variable `API_KEY` is set with a valid Google Gemini API Key.

3.  **Serve the Application**:
    Since it's a static ESM-based project, you can use any static server:
    ```bash
    # Using python
    python -m http.server 8000
    
    # Using npx
    npx serve .
    ```

---

## 🛡 SECURITY NOTICE
This application is intended for educational and authorized network forensic purposes only. **NetPhantom** reminds you to always operate within ethical boundaries and legal frameworks.

---

## 👤 AUTHOR
**NetPhantom**
*Legendary Ethical Hacker | Network Forensics Master*

---

## 📄 LICENSE
This project is licensed under the **MIT License**. Use it to secure the world, one packet at a time.
