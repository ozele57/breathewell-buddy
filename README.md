# BreatheWell Buddy 🫁
### Paediatric Asthma Drug Recommender System
**GINA 2023 · BTS/SIGN 2019 · NAEPP 2020 · Forward-Chaining Rule Engine**

Final Year Project — Department of Computer Science, April 2026  
Author: Divine-Favour Kingsley-Ozele Chukwuyem (22/SCI01/095)

---

## 🚀 Getting started in VS Code

### Prerequisites
Make sure you have these installed:
- **Node.js** v16 or higher — https://nodejs.org
- **npm** (comes with Node.js)

Check your versions:
```bash
node --version   # should be v16+
npm --version    # should be v8+
```

### 1. Open the project folder in VS Code
```
File → Open Folder → select the `breathewell-buddy` folder
```

### 2. Install dependencies
Open the VS Code terminal (`Ctrl + `` ` `` ` or `View → Terminal`) and run:
```bash
npm install
```
This downloads all required packages (React, etc.) into the `node_modules/` folder.

### 3. Start the development server
```bash
npm start
```
The app will open automatically at **http://localhost:3000** in your browser.  
Any edits you save will hot-reload instantly.

### 4. Build for production (optional)
```bash
npm run build
```
Creates an optimised production bundle in the `build/` folder ready for deployment.

---

## 📁 Project structure

```
breathewell-buddy/
├── public/
│   └── index.html              # HTML shell
├── src/
│   ├── data/
│   │   └── knowledgeBase.js    # GINA steps, drug classes, interactions, dosing equations, production rules
│   ├── utils/
│   │   └── ruleEngine.js       # Forward-chaining inference engine (pure functions)
│   ├── components/
│   │   ├── PatientForm.js      # Patient data entry form
│   │   ├── PatientForm.module.css
│   │   ├── RecommendationOutput.js   # Recommendation display
│   │   ├── RecommendationOutput.module.css
│   │   ├── GuidelinesTab.js    # GINA steps, drug classes, dosing, rules reference
│   │   ├── GuidelinesTab.module.css
│   │   ├── SafetyChecker.js    # Drug interaction lookup tool
│   │   ├── SafetyChecker.module.css
│   │   ├── AboutTab.js         # System info, evaluation results, sources
│   │   └── AboutTab.module.css
│   ├── App.js                  # Root component with tab navigation
│   ├── App.css                 # App shell and header styles
│   ├── index.js                # React entry point
│   └── index.css               # Global CSS variables and resets
├── package.json
└── README.md
```

---

## 🔬 System architecture

The app implements a **forward-chaining rule engine** with 5 stages:

1. **Data Collection** — Patient demographics, symptoms, severity, medications, allergies
2. **Data Processing** — Validation, age-band computation, normalisation
3. **Asthma Knowledge Base** — GINA 2023, BTS/SIGN 2019, NAEPP 2020 modules + Drug Interaction Database
4. **Inference Engine** — Forward-chaining Recognise → Resolve → Act cycle
   - Severity Classification Rules (R-CTRL-1 … R-SEV-2)
   - Dosage Calculation Rules (R-DOSE-1, R-DOSE-2)
   - Device Recommendation Rules (R-DEV-1, R-DEV-2)
   - Drug Interaction Rules (R-SAFE-*)
   - Allergy Contraindication Rules
5. **Evaluation & Validation** — Guideline compliance, dosing accuracy, usability

---

## 📊 Evaluation results (n=50 gold-standard cases)

| Metric                  | Result   |
|-------------------------|----------|
| Macro-averaged F1       | 0.92     |
| Overall accuracy        | 0.93     |
| Dosing accuracy         | 96%      |
| Interaction sensitivity | 100%     |
| Allergy sensitivity     | 91.7%    |
| SUS usability score     | 86.2/100 |

---

## ⚕ Clinical disclaimer

This tool is a **clinical decision support aid** developed as an undergraduate final year project.  
All recommendations must be reviewed and approved by a **qualified clinician** before prescribing.  
The drug interaction matrix is a curated subset — not a substitute for BNFc or Lexicomp.

---

## 📚 Knowledge base sources

- **GINA 2023** — Global Strategy for Asthma Management and Prevention
- **BTS/SIGN 2019** — British Guideline on the Management of Asthma (SIGN 158)
- **NAEPP 2020** — Focused Updates to the Asthma Management Guidelines (NHLBI)
- **BNFc 2024** — British National Formulary for Children
