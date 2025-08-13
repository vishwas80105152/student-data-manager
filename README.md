# Student Data Manager

A modern React application for managing student records with advanced search, filtering, and sorting capabilities. Built with React functional components and hooks, featuring a sophisticated fuzzy search algorithm and beautiful UI themes.

## ✨ Features

### 🎯 Core Functionality
- **Add/Edit/Delete Students** - Full CRUD operations for student records
- **Form Validation** - Required fields, CGPA range (0-10), unique roll numbers
- **Responsive Table** - Clean display of student information with action buttons

### 🔍 Advanced Search & Filtering
- **Fuzzy Search** - Typo-tolerant search across Roll Numbers and Names
- **Accent-Insensitive** - Handles international characters (José → jose)
- **One Edit Tolerance** - Allows 1 character mistake (rvi matches ravi)
- **Department Filter** - Filter by CSE, ECE, ME, CE, EE
- **Year Filter** - Filter by academic year (1, 2, 3, 4)

### 📊 Sorting & Organization
- **Name Sorting** - Toggle between A→Z and Z→A
- **CGPA Sorting** - Toggle between High→Low and Low→High
- **Reset Filters** - Clear all search, filter, and sort settings

### 🧪 Built-in Testing
- **Test Suite** - Automated validation of fuzzy search functionality
- **Console Assertions** - Verify accent handling, case sensitivity, and fuzzy matching
- **Visual Feedback** - "All tests passed" confirmation

### 🎨 User Experience
- **Light/Dark Mode Toggle** - Switch between themes with smooth transitions
- **Responsive Design** - Works on desktop and mobile devices
- **Keyboard Navigation** - Full Tab/Shift+Tab support for accessibility
- **Local Storage** - Optional data persistence across browser sessions

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation
```bash
# Clone the repository
git clone <your-repo-url>
cd student-data-manager

# Install dependencies
npm install

# Start development server
npm run dev
```

### Build for Production
```bash
npm run build
npm run preview
```

## 🏗️ Project Structure

```
student-data-manager/
├── src/
│   ├── App.jsx          # Main application component
│   ├── App.css          # Styling with CSS variables
│   ├── utils.js         # Fuzzy search utilities
│   ├── main.jsx         # React entry point
│   └── index.css        # Base styles
├── public/               # Static assets
├── package.json          # Dependencies and scripts
└── README.md            # This file
```

## 🔧 Technical Implementation

### Fuzzy Search Algorithm
The `isFuzzyMatch(query, text)` function implements:
- **Accent normalization** using Unicode NFD decomposition
- **Case-insensitive matching**
- **Levenshtein distance ≤ 1** for typo tolerance
- **Substring matching** with edit distance validation

### State Management
- **React Hooks** - useState, useEffect, useMemo, useRef
- **Local Storage** - Optional persistence with error handling
- **Form State** - Controlled inputs with validation

### CSS Architecture
- **CSS Variables** - Theme-aware color system
- **Responsive Grid** - CSS Grid for layout
- **Smooth Transitions** - 0.2s animations for theme switching

## 📱 Usage Examples

### Adding a Student
1. Fill in the form fields (Roll, Name, Department, Year, CGPA)
2. Click "Save" to add the student
3. Validation ensures data integrity

### Searching Students
- **Exact Match**: "CSE2025-001" finds the exact roll number
- **Fuzzy Match**: "cse2025-01" finds "CSE2025-001" (missing 0)
- **Accent Match**: "jose" finds "José" and "Jose"
- **Typo Match**: "rvi" finds "Ravi"

### Filtering & Sorting
1. Use department/year dropdowns to filter
2. Click sort buttons to organize by name or CGPA
3. Combine search, filters, and sorting
4. Use "Reset Filters" to clear all settings

### Theme Switching
- Click the ☀️/🌙 button in the top-right corner
- Choose between dark and light themes
- Your preference is automatically saved

## 🧪 Running Tests

Click the **"Run Tests"** button to verify:
- Accent normalization (José → jose)
- Case handling (JOSE → jose)
- Fuzzy matching (rvi matches ravi)
- Complex fuzzy matching (cse2025-01 matches CSE2025-001)
- Negative cases (ana does not match arun)

## 🎯 Requirements Met

### ✅ Required Features
- [x] Add Student Form with validation
- [x] Student Table with Edit/Delete actions
- [x] Search & Sort functionality
- [x] Department and Year filters
- [x] Fuzzy search implementation
- [x] Built-in test suite
- [x] Accessibility features

### ✅ Nice-to-Have Features
- [x] Light/Dark mode toggle
- [x] Reset Filters button
- [x] Local storage persistence
- [x] Responsive design

## 🔒 Data Persistence

- **Session Storage**: Data persists while the app is open
- **Local Storage**: Optional persistence across browser sessions
- **No Backend**: All data is stored locally in the browser

## 🌐 Browser Support

- **Modern Browsers**: Chrome, Firefox, Safari, Edge
- **ES6+ Features**: Arrow functions, destructuring, template literals
- **CSS Grid**: Modern layout system
- **Unicode Support**: Full international character handling

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Ensure tests pass
5. Submit a pull request

## 📄 License

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
