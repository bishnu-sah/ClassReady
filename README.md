
# ClassReady — Device Check & Troubleshooting Assistant

## Project Overview

ClassReady is a browser-based device diagnostic and troubleshooting
application designed to help students and tutors verify their device
readiness before joining online classes.

The application checks camera, microphone, speaker, browser compatibility,
device permissions, and secure connection status. It also provides guided
troubleshooting and generates diagnostic reports for technical support teams.

## Key Features

- Browser and operating system detection
- Secure connection verification
- Camera and microphone permission checks
- Live camera preview
- Real-time microphone audio level monitoring
- Speaker audio testing
- Camera and microphone device selection
- Complete device readiness check
- Interactive troubleshooting assistant
- Step-by-step troubleshooting guidance
- Diagnostic report generation
- Copy diagnostic report to clipboard
- Reset device check functionality
- Responsive user interface

## Technology Stack

| Technology | Purpose |
|------------|---------|
| HTML5 | Application structure |
| CSS3 | Styling and responsive design |
| JavaScript (ES6+) | Application logic |
| Vite | Development and production build |
| MediaDevices API | Camera and microphone access |
| Web Audio API | Audio monitoring and testing |
| Permissions API | Browser permission detection |
| Clipboard API | Copy diagnostic reports |

## Project Structure

```text
ClassReady/
├── src/
│   ├── main.js
│   ├── deviceCheck.js
│   ├── diagnostics.js
│   ├── environment.js
│   ├── permissions.js
│   ├── troubleshooting.js
│   └── style.css
├── public/
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js
- npm
- Modern web browser
- Camera, microphone and speakers

### Install Dependencies

```bash
npm install
```

### Run Development Server

```bash
npm run dev
```

Open http://localhost:5173 in your browser.

### Production Build

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

Open http://localhost:4173 in your browser.

## Application Workflow

1. Detect browser and operating system.
2. Check device availability and permissions.
3. Test camera functionality.
4. Monitor microphone audio levels.
5. Test speaker functionality.
6. Display overall device readiness.
7. Provide troubleshooting guidance when required.
8. Generate a diagnostic report for technical support.

## Troubleshooting Assistant

The application provides guided solutions for:

- Camera not working
- Microphone not working
- Speaker not working
- Device permission issues

Users can confirm whether a suggested solution worked or continue
to the next troubleshooting step.

If all troubleshooting steps fail, the application recommends
sharing the diagnostic report with the technical support team.

## Diagnostic Report

The generated report includes:

- System information
- Browser and operating system
- Secure connection status
- Device availability
- Permission status
- Device test results
- Detected errors
- Troubleshooting steps attempted
- Overall readiness status
- Report generation timestamp

## Testing

- Camera and microphone permission handling
- Camera preview functionality
- Microphone audio monitoring
- Speaker audio playback
- Troubleshooting workflows
- Diagnostic report generation
- Reset functionality
- Responsive layout using Chrome DevTools
- Production build verification

## Limitations

- Camera and microphone access requires HTTPS or localhost.
- Device availability depends on connected hardware.
- Browser API support may vary across browsers.
- Speaker and camera verification require user confirmation.
- Mobile layout simulation does not guarantee physical device compatibility.

## Future Improvements

- Network connectivity and latency testing
- Automatic device change detection improvements
- Downloadable diagnostic reports
- Additional browser-specific troubleshooting
- Integration with technical support ticketing systems

## Author

**Bishnu Sah**

GitHub: https://github.com/bishnu-sah

## Conclusion

ClassReady simplifies device readiness checks and helps users
identify and troubleshoot common technical issues before joining
online classes.
