
import { getEnvironment } from "./environment.js";
import { diagnoseProblem } from "./troubleshooting.js";
import { generateDiagnosticReport } from "./diagnostics.js";

import {
    startCamera,
    stopCamera,
    populateCameras,
    startMicrophone,
    stopMicrophone,
    populateMicrophones,
    playTestSound,
    stopSpeaker,
    getDevices
} from "./deviceCheck.js";

import { checkPermission } from "./permissions.js";

import {
    getPermissions,
    formatPermission,
    watchPermission
} from "./permissions.js";

// Application state
const environment = getEnvironment();


const state = {
    environment,

    permissions: {
        camera: "unknown",
        microphone: "unknown"
    },

    results: {
        camera: "pending",
        microphone: "pending",
        speaker: "pending"
    },

    devices: {
        cameras: [],
        microphones: [],
        speakers: []
    },

    errors: {
        camera: null,
        microphone: null,
        speaker: null
    },

    stepsTried: []
};


/**
 * Display system information.
 */
function displayEnvironment() {
    document.getElementById("browser").textContent =
        environment.browser;

    document.getElementById("os").textContent =
        environment.os;

    const secureElement =
        document.getElementById("secureContext");

    if (environment.secureContext) {
        secureElement.textContent = "Secure";
        secureElement.style.color = "#15803d";
    } else {
        secureElement.textContent = "Not Secure";
        secureElement.style.color = "#dc2626";

        const status =
            document.getElementById("overallStatus");

        status.textContent = "Issues found";
        status.className = "status error";

        document.getElementById("notification")
            .textContent =
            "Please open this website using HTTPS or localhost.";
    }

    console.log("System Information:", environment);
}

/**
 * Update permission status on the dashboard.
 */
function updatePermissionUI(device, permission) {
    state.permissions[device] = permission;

    const elementId = device === "camera"
        ? "cameraPermission"
        : "micPermission";

    const element =
        document.getElementById(elementId);

    element.textContent =
        formatPermission(permission);

    const colors = {
        granted: "#15803d",
        denied: "#dc2626",
        prompt: "#b45309",
        unknown: "#64748b"
    };

    element.style.color =
        colors[permission] || "#64748b";
}

/**
 * Detect current permissions.
 */
async function displayPermissions() {
    const permissions = await getPermissions();

    updatePermissionUI(
        "camera",
        permissions.camera
    );

    updatePermissionUI(
        "microphone",
        permissions.microphone
    );

    console.log(
        "Device Permissions:",
        state.permissions
    );
}

/**
 * Initialize the application.
 */
async function initializeApp() {
    displayEnvironment();

    await displayPermissions();

    await Promise.all([
        watchPermission("camera", (permission) => {
            updatePermissionUI("camera", permission);
        }),

        watchPermission("microphone", (permission) => {
            updatePermissionUI("microphone", permission);
        })
    ]);

    console.log("ClassReady initialized successfully");
}

// Start application
initializeApp();

/**
 * Update device status indicators.
 */
function updateStatus(id, message, type = "") {
    const element = document.getElementById(id);

    element.textContent = message;
    element.className = `status ${type}`;
}

/**
 * Calculate overall readiness.
 */
function updateOverallStatus() {
    const results = Object.values(state.results);

    if (
        !environment.secureContext ||
        results.includes("failed")
    ) {
        updateStatus(
            "overallStatus",
            "Issues found",
            "error"
        );

    } else if (
        results.every(result => result === "passed")
    ) {
        updateStatus(
            "overallStatus",
            "Ready for class",
            "success"
        );

    } else if (
        results.every(result => result === "pending")
    ) {
        updateStatus(
            "overallStatus",
            "Not checked"
        );

    } else {
        updateStatus(
            "overallStatus",
            "Check in progress",
            "checking"
        );
    }
}

/**
 * Prevent overlapping camera requests.
 */
let cameraChecking = false;
let cameraActive = false;

const cameraYes =
    document.getElementById("cameraYes");

const cameraNo =
    document.getElementById("cameraNo");

cameraYes.disabled = true;
cameraNo.disabled = true;

/**
 * Test camera access.
 */
async function testCamera() {
    if (cameraChecking) return;

    cameraChecking = true;
    cameraActive = false;

    const button =
        document.getElementById("testCamera");

    const select =
        document.getElementById("cameraSelect");

    button.disabled = true;
    select.disabled = true;
    cameraYes.disabled = true;
    cameraNo.disabled = true;

    state.results.camera = "checking";
    state.errors.camera = null;

    updateStatus(
        "cameraStatus",
        "Checking...",
        "checking"
    );

    updateOverallStatus();

    document.getElementById("notification")
        .textContent =
        "If asked, please allow camera access.";

    // Handle a permission prompt that remains unanswered
    const waitingTimer = setTimeout(() => {
        document.getElementById("notification")
            .textContent =
            "Still waiting for camera access. " +
            "Please respond to the browser permission prompt.";
    }, 10000);

    try {
        const stream = await startCamera(select.value);

        cameraActive = true;

        state.results.camera = "awaiting-confirmation";

        updatePermissionUI("camera", "granted");

        updateStatus(
            "cameraStatus",
            "Confirm preview",
            "checking"
        );

        cameraYes.disabled = false;
        cameraNo.disabled = false;

        document.getElementById("notification")
            .textContent =
            "Camera started. Can you see yourself?";

        // Detect unexpected camera disconnection
        stream.getVideoTracks().forEach(track => {
            track.addEventListener("ended", () => {
                cameraActive = false;
                cameraYes.disabled = true;
                cameraNo.disabled = true;

                state.results.camera = "failed";

                state.errors.camera = {
                    name: "DeviceDisconnected",
                    message: "Camera connection ended."
                };

                updateStatus(
                    "cameraStatus",
                    "Disconnected",
                    "error"
                );

                updateOverallStatus();
            });
        });

        // Refresh available cameras
        try {
            state.devices.cameras =
                await populateCameras();
        } catch (error) {
            console.warn("Device listing failed:", error);
        }

    } catch (error) {

        state.results.camera = "failed";

        state.errors.camera = {
            name: error.name,
            message: error.message
        };

        updateStatus(
            "cameraStatus",
            "Camera failed",
            "error"
        );

        const permission =
            await checkPermission("camera");

        updatePermissionUI("camera", permission);

        document.getElementById("notification")
            .textContent =
            "Camera could not start. Error: " +
            error.name;

        console.error("Camera error:", error);
        startTroubleshooting("camera");

    } finally {
        clearTimeout(waitingTimer);

        cameraChecking = false;
        button.disabled = false;
        select.disabled = false;

        updateOverallStatus();
    }
}

/**
 * User confirms that video is visible.
 */
cameraYes.addEventListener("click", () => {
    if (!cameraActive) return;

    state.results.camera = "passed";
    state.errors.camera = null;

    updateStatus(
        "cameraStatus",
        "Working",
        "success"
    );

    updateOverallStatus();
});

/**
 * User reports a black or incorrect video.
 */
cameraNo.addEventListener("click", () => {
    if (!cameraActive) return;

    state.results.camera = "failed";

    state.errors.camera = {
        name: "VideoNotVisible",
        message: "User cannot see the camera preview."
    };

    updateStatus(
        "cameraStatus",
        "Video not visible",
        "error"
    );

    document.getElementById("problemSelect")
        .value = "camera";

    updateOverallStatus();
});

/**
 * Connect the camera test button.
 */
document.getElementById("testCamera")
    .addEventListener("click", testCamera);

/**
 * Switch between available cameras.
 */
document.getElementById("cameraSelect")
    .addEventListener("change", testCamera);

/**
 * Release the camera when leaving the page.
 */
window.addEventListener("pagehide", stopCamera);


// ==============================
// Microphone Testing
// ==============================

let microphoneChecking = false;
let microphoneTimer = null;

/**
 * Test microphone access and audio input.
 */
async function testMicrophone() {

    if (microphoneChecking) return;

    microphoneChecking = true;

    clearTimeout(microphoneTimer);

    const button =
        document.getElementById("testMic");

    const select =
        document.getElementById("micSelect");

    button.disabled = true;
    select.disabled = true;

    state.results.microphone = "checking";
    state.errors.microphone = null;

    updateStatus(
        "micStatus",
        "Checking...",
        "checking"
    );

    updateOverallStatus();

    const waitingTimer = setTimeout(() => {

        document.getElementById("notification")
            .textContent =
            "Please respond to the microphone permission prompt.";

    }, 10000);

    try {

        let audioDetected = false;

        const stream = await startMicrophone(
            select.value,

            (level) => {

                if (level >= 5 && !audioDetected) {

                    audioDetected = true;

                    clearTimeout(microphoneTimer);

                    state.results.microphone = "passed";
                    state.errors.microphone = null;

                    updateStatus(
                        "micStatus",
                        "Working",
                        "success"
                    );

                    updateOverallStatus();
                }
            }
        );

        updatePermissionUI(
            "microphone",
            "granted"
        );

        if (!audioDetected) {

            updateStatus(
                "micStatus",
                "Speak now",
                "checking"
            );

            microphoneTimer = setTimeout(() => {

                if (!audioDetected) {

                    state.results.microphone = "failed";

                    state.errors.microphone = {
                        name: "NoAudioDetected",
                        message:
                            "Microphone opened but no audio was detected."
                    };

                    updateStatus(
                        "micStatus",
                        "No audio detected",
                        "error"
                    );

                    updateOverallStatus();
                }

            }, 10000);
        }

        // Detect microphone disconnection
        stream.getAudioTracks().forEach(track => {

            track.addEventListener("ended", () => {

                clearTimeout(microphoneTimer);

                stopMicrophone();

                state.results.microphone = "failed";

                state.errors.microphone = {
                    name: "DeviceDisconnected",
                    message: "Microphone connection ended."
                };

                updateStatus(
                    "micStatus",
                    "Disconnected",
                    "error"
                );

                updateOverallStatus();
            });
        });

        try {

            state.devices.microphones =
                await populateMicrophones();

        } catch (error) {

            console.warn(
                "Microphone listing failed:",
                error
            );
        }

    } catch (error) {

        state.results.microphone = "failed";

        state.errors.microphone = {
            name: error.name,
            message: error.message
        };

        updateStatus(
            "micStatus",
            "Microphone failed",
            "error"
        );

        const permission =
            await checkPermission("microphone");

        updatePermissionUI(
            "microphone",
            permission
        );

        document.getElementById("notification")
            .textContent =
            "Microphone could not start: " +
            error.name;

        console.error("Microphone error:", error);
        startTroubleshooting("microphone");

    } finally {

        clearTimeout(waitingTimer);

        microphoneChecking = false;

        button.disabled = false;
        select.disabled = false;

        updateOverallStatus();
    }
}

/**
 * Connect microphone test button.
 */
document.getElementById("testMic")
    .addEventListener("click", testMicrophone);

/**
 * Switch between microphones.
 */
document.getElementById("micSelect")
    .addEventListener("change", testMicrophone);

/**
 * Release microphone when leaving the page.
 */
window.addEventListener("pagehide", () => {
    clearTimeout(microphoneTimer);
    stopMicrophone();
});


// ==============================
// Speaker Testing
// ==============================

let speakerChecking = false;
let speakerTestPlayed = false;

const speakerYes =
    document.getElementById("speakerYes");

const speakerNo =
    document.getElementById("speakerNo");

speakerYes.disabled = true;
speakerNo.disabled = true;

/**
 * Test speaker audio output.
 */
async function testSpeaker() {

    if (speakerChecking) return;

    speakerChecking = true;
    speakerTestPlayed = false;

    const button =
        document.getElementById("testSpeaker");

    button.disabled = true;
    speakerYes.disabled = true;
    speakerNo.disabled = true;

    state.results.speaker = "checking";
    state.errors.speaker = null;

    updateStatus(
        "speakerStatus",
        "Playing sound...",
        "checking"
    );

    updateOverallStatus();

    try {

        await playTestSound();

        speakerTestPlayed = true;

        state.results.speaker =
            "awaiting-confirmation";

        updateStatus(
            "speakerStatus",
            "Confirm sound",
            "checking"
        );

        speakerYes.disabled = false;
        speakerNo.disabled = false;

        document.getElementById("notification")
            .textContent =
            "Did you hear the test sound?";

    } catch (error) {

        state.results.speaker = "failed";

        state.errors.speaker = {
            name: error.name,
            message: error.message
        };

        updateStatus(
            "speakerStatus",
            "Playback failed",
            "error"
        );

        document.getElementById("notification")
            .textContent =
            "Unable to play the test sound.";

        console.error("Speaker error:", error);
        startTroubleshooting("speaker");

    } finally {

        speakerChecking = false;
        button.disabled = false;

        updateOverallStatus();
    }
}

/**
 * User confirms sound is audible.
 */
speakerYes.addEventListener("click", () => {

    if (!speakerTestPlayed) return;

    state.results.speaker = "passed";
    state.errors.speaker = null;

    updateStatus(
        "speakerStatus",
        "Working",
        "success"
    );

    document.getElementById("notification")
        .textContent =
        "Speaker test passed successfully.";

    updateOverallStatus();
});

/**
 * User reports that sound is not audible.
 */
speakerNo.addEventListener("click", () => {

    if (!speakerTestPlayed) return;

    state.results.speaker = "failed";

    state.errors.speaker = {
        name: "SoundNotAudible",
        message: "User could not hear the test sound."
    };

    updateStatus(
        "speakerStatus",
        "No sound",
        "error"
    );

    document.getElementById("problemSelect")
        .value = "speaker";

    document.getElementById("notification")
        .textContent =
        "Check your volume and audio output device.";

    updateOverallStatus();
});

/**
 * Connect speaker test button.
 */
document.getElementById("testSpeaker")
    .addEventListener("click", testSpeaker);

/**
 * Release speaker resources when leaving.
 */
window.addEventListener("pagehide", () => {
    stopSpeaker().catch(console.warn);
});


// ==============================
// Device Detection and Switching
// ==============================

async function refreshDevices() {
    try {
        state.devices = await getDevices();

        await populateCameras();
        await populateMicrophones();

        console.log("Available devices:", {
            cameras: state.devices.cameras.length,
            microphones: state.devices.microphones.length,
            speakers: state.devices.speakers.length
        });

    } catch (error) {
        console.warn("Device detection failed:", error);
    }
}

// Detect connected or disconnected devices
if (navigator.mediaDevices?.addEventListener) {

    navigator.mediaDevices.addEventListener(
        "devicechange",
        async () => {

            await refreshDevices();

            document.getElementById("notification")
                .textContent =
                "Device list updated. Please check your selected device.";

        }
    );
}

// Load available devices on page load
refreshDevices();


// ==============================
// Start Device Check Workflow
// ==============================

let fullCheckRunning = false;

async function startDeviceCheck() {

    if (fullCheckRunning) return;

    if (cameraChecking || microphoneChecking || speakerChecking) {
        return;
    }

    const button =
        document.getElementById("startCheck");

    const notification =
        document.getElementById("notification");

    if (!environment.secureContext) {

        notification.textContent =
            "Please use HTTPS or localhost.";

        return;
    }

    fullCheckRunning = true;

    button.disabled = true;
    button.textContent = "Checking devices...";

    try {

        // Step 1: Refresh system information
        displayEnvironment();

        await displayPermissions();

        await refreshDevices();

        // Step 2: Start camera test
        notification.textContent =
            "Step 1: Check your camera.";

        await testCamera();

        // Step 3: Start microphone test
        notification.textContent =
            "Step 2: Speak into your microphone.";

        await testMicrophone();

        // Speaker requires a separate user interaction
        notification.textContent =
            "Step 3: Confirm your camera preview " +
            "and click Play Test Sound to test your speakers.";

        document.getElementById("testSpeaker")
            .scrollIntoView({
                behavior: "smooth",
                block: "center"
            });

        updateOverallStatus();

    } catch (error) {

        notification.textContent =
            "Device check encountered an error. " +
            "Please retry the individual tests.";

        console.error("Device check error:", error);

    } finally {

        fullCheckRunning = false;

        button.disabled = false;

        button.textContent = "Run Device Check Again";

        updateOverallStatus();
    }
}

// Connect the main button
document.getElementById("startCheck")
    .addEventListener("click", startDeviceCheck);

// ==============================
// Troubleshooting Controller
// ==============================

let currentDiagnosis = null;
let currentProblem = null;
let currentStep = 0;

const troubleshootingPanel =
    document.getElementById("troubleshootingPanel");

const stepYes =
    document.getElementById("stepYes");

const stepNo =
    document.getElementById("stepNo");


// Start troubleshooting

function startTroubleshooting(problem) {

    if (problem === "permission") {

        const choice = window.prompt(
            "Which permission has a problem? Type camera or microphone.",
            "camera"
        );

        if (choice === null) return;

        problem = choice.trim().toLowerCase();
    }

    if (
        !["camera", "microphone", "speaker"]
            .includes(problem)
    ) {

        document.getElementById("notification")
            .textContent = "Please select a valid problem.";

        return;
    }

    
currentProblem = problem;

currentDiagnosis = diagnoseProblem(problem, state);

currentStep = 0;

troubleshootingPanel.hidden = false;

// Show troubleshooting feedback
document.getElementById("troubleshootingFeedback")
    .hidden = false;

stepYes.hidden = false;
stepNo.hidden = false;

displayTroubleshootingStep();


    troubleshootingPanel.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}


// Display current solution

function displayTroubleshootingStep() {

    document.getElementById("diagnosisTitle")
        .textContent = currentDiagnosis.title;

    document.getElementById("stepCounter")
        .textContent =
        `Step ${currentStep + 1} of ${currentDiagnosis.steps.length}`;

    document.getElementById("troubleshootingStep")
        .textContent =
        currentDiagnosis.steps[currentStep];
}


// Save troubleshooting history

function recordStep(outcome) {

    state.stepsTried.push({

        device: currentProblem,

        diagnosis: currentDiagnosis.title,

        step: currentDiagnosis.steps[currentStep],

        outcome: outcome,

        timestamp: new Date().toISOString()

    });
}



// User reports that the solution worked

stepYes.addEventListener("click", () => {

    if (!currentDiagnosis) return;

    recordStep("User reports resolved");

    document.getElementById("diagnosisTitle")
        .textContent = "Solution completed";

    document.getElementById("stepCounter")
        .textContent = "Verification required";

    document.getElementById("troubleshootingStep")
        .textContent =
        "Please test your device again to confirm the problem is fixed.";

    stepYes.hidden = true;
    stepNo.hidden = true;

    // Hide troubleshooting feedback
    document.getElementById("troubleshootingFeedback")
        .hidden = true;

    currentDiagnosis = null;
});


// User reports that the solution failed

stepNo.addEventListener("click", () => {

    if (!currentDiagnosis) return;

    recordStep("Not resolved");

    currentStep++;

    if (currentStep < currentDiagnosis.steps.length) {

        displayTroubleshootingStep();

    } else {

        document.getElementById("diagnosisTitle")
            .textContent = "Further support required";

        document.getElementById("stepCounter")
            .textContent = "All steps attempted";

        document.getElementById("troubleshootingStep")
            .textContent =
            "Please share your diagnostic report with the support team.";

        stepYes.hidden = true;
        stepNo.hidden = true;

        // Hide troubleshooting feedback
        document.getElementById("troubleshootingFeedback")
            .hidden = true;

        currentDiagnosis = null;
    }
});


// Connect Find a Solution button

document.getElementById("startTroubleshooting")
    .addEventListener("click", () => {

        const problem =
            document.getElementById("problemSelect").value;

        startTroubleshooting(problem);
    });


// ==============================
// Diagnostic Report Controller
// ==============================

let latestReport = "";

const reportElement =
    document.getElementById("diagnosticReport");

const generateReportButton =
    document.getElementById("generateReport");

const copyReportButton =
    document.getElementById("copyReport");

copyReportButton.disabled = true;


// Generate diagnostic report

generateReportButton.addEventListener("click", async () => {

    generateReportButton.disabled = true;

    try {

        await displayPermissions();

        await refreshDevices();

        latestReport = generateDiagnosticReport(state);

        reportElement.textContent = latestReport;

        copyReportButton.disabled = false;

        document.getElementById("notification")
            .textContent =
            "Diagnostic report generated successfully.";

    } catch (error) {

        latestReport = "";

        copyReportButton.disabled = true;

        reportElement.textContent =
            "Unable to generate diagnostic report.";

        console.error("Diagnostic report error:", error);

    } finally {

        generateReportButton.disabled = false;
    }
});


// Copy diagnostic report

copyReportButton.addEventListener("click", async () => {

    if (!latestReport) return;

    try {

        await navigator.clipboard.writeText(latestReport);

        document.getElementById("notification")
            .textContent =
            "Diagnostic report copied to clipboard.";

        copyReportButton.textContent = "Copied!";

        setTimeout(() => {

            copyReportButton.textContent = "Copy Report";

        }, 2000);

    } catch (error) {

        document.getElementById("notification")
            .textContent =
            "Unable to copy automatically. Please select and copy the report manually.";

        console.error("Clipboard error:", error);
    }
});

// ==============================
// Reset Device Check
// ==============================

async function resetDeviceCheck() {

    // Prevent reset during active tests
    if (
        fullCheckRunning ||
        cameraChecking ||
        microphoneChecking ||
        speakerChecking
    ) {
        document.getElementById("notification")
            .textContent =
            "Please wait for the current test to finish.";

        return;
    }

    // 1. Release hardware resources

    await stopCamera();
    await stopMicrophone();
    await stopSpeaker();


    // 2. Clear camera preview

    const video =
        document.getElementById("cameraPreview");

    video.pause();
    video.srcObject = null;


    // 3. Reset application state

    state.results.camera = "pending";
    state.results.microphone = "pending";
    state.results.speaker = "pending";

    state.errors = {};

    state.stepsTried = [];


    // 4. Reset status badges

    const statusIds = [
        "cameraStatus",
        "micStatus",
        "speakerStatus",
        "overallStatus"
    ];

    statusIds.forEach(id => {

        const element =
            document.getElementById(id);

        element.textContent = "Not checked";
        element.className = "status";

    });


    // 5. Reset microphone meter

    document.getElementById("micLevel")
        .style.width = "0%";

    document.getElementById("micMeter")
        .setAttribute("aria-valuenow", "0");

    document.getElementById("micLevelText")
        .textContent = "No audio detected";


    // 6. Reset confirmation buttons

    const confirmationButtons = [
        "cameraYes",
        "cameraNo",
        "speakerYes",
        "speakerNo"
    ];

    confirmationButtons.forEach(id => {

        document.getElementById(id)
            .disabled = true;

    });


    // 7. Reset device selection

    document.getElementById("cameraSelect")
        .value = "";

    document.getElementById("micSelect")
        .value = "";


    // 8. Reset troubleshooting

    currentDiagnosis = null;
    currentProblem = null;
    currentStep = 0;

    document.getElementById("problemSelect")
        .value = "";

    document.getElementById("troubleshootingPanel")
        .hidden = true;

    document.getElementById("diagnosisTitle")
        .textContent = "";

    document.getElementById("stepCounter")
        .textContent = "";

    document.getElementById("troubleshootingStep")
        .textContent = "";


    // 9. Reset diagnostic report

    latestReport = "";

    document.getElementById("diagnosticReport")
        .textContent = "No report generated yet.";

    document.getElementById("copyReport")
        .disabled = true;

    document.getElementById("copyReport")
        .textContent = "Copy Report";


    // 10. Reset main button

    document.getElementById("startCheck")
        .textContent = "Start Device Check";

    document.getElementById("startCheck")
        .disabled = false;


    // 11. Refresh actual browser permissions

    await displayPermissions();

    await refreshDevices();


    // 12. Display success message

    document.getElementById("notification")
        .textContent =
        "Device check reset successfully.";

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}


// Connect Reset button

document.getElementById("resetCheck")
    .addEventListener("click", async () => {

        try {

            await resetDeviceCheck();

        } catch (error) {

            console.error("Reset error:", error);

            document.getElementById("notification")
                .textContent =
                "Unable to reset completely. Please retry.";

        }

    });
