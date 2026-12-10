
// ==============================
// Diagnostic Report Generator
// ==============================

export function generateDiagnosticReport(state) {

    const environment = state.environment;

    const results = state.results;

    const permissions = state.permissions;

    const devices = state.devices;

    const errors = state.errors;

    const history = state.stepsTried;

    let overallStatus = "Check incomplete";

    if (
        !environment.secureContext ||
        Object.values(results).includes("failed")
    ) {
        overallStatus = "Issues found";
    } else if (
        Object.values(results).every(
            result => result === "passed"
        )
    ) {
        overallStatus = "Ready for class";
    }

    const lines = [

        "================================",
        "CLASSREADY - DIAGNOSTIC REPORT",
        "================================",

        `Generated: ${new Date().toLocaleString()}`,

        "",
        "SYSTEM INFORMATION",
        "------------------------------",

        `Browser: ${environment.browser}`,
        `Operating System: ${environment.os}`,
        `Secure Context: ${environment.secureContext ? "Yes" : "No"}`,
        `Media API Supported: ${environment.mediaSupported ? "Yes" : "No"}`,
        `Permissions API Supported: ${environment.permissionsSupported ? "Yes" : "No"}`,

        "",
        "DEVICE PERMISSIONS",
        "------------------------------",

        `Camera: ${permissions.camera}`,
        `Microphone: ${permissions.microphone}`,

        "",
        "DEVICE TEST RESULTS",
        "------------------------------",

        `Camera: ${results.camera}`,
        `Microphone: ${results.microphone}`,
        `Speaker: ${results.speaker}`,

        "",
        "AVAILABLE DEVICES",
        "------------------------------",

        `Cameras: ${devices.cameras.length}`,
        `Microphones: ${devices.microphones.length}`,
        `Audio Outputs: ${devices.speakers.length}`,

        "",
        "ERROR DETAILS",
        "------------------------------"

    ];

    let hasErrors = false;

    Object.entries(errors).forEach(([device, error]) => {

        if (error) {

            hasErrors = true;

            lines.push(
                `${device}: ${error.name}`
            );
        }
    });

    if (!hasErrors) {
        lines.push("No errors currently recorded.");
    }

    lines.push(
        "",
        "TROUBLESHOOTING HISTORY",
        "------------------------------"
    );

    if (history.length === 0) {

        lines.push(
            "No troubleshooting steps attempted."
        );

    } else {

        history.forEach((item, index) => {

            lines.push(
                `${index + 1}. Device: ${item.device}`,
                `Diagnosis: ${item.diagnosis}`,
                `Step: ${item.step}`,
                `Outcome: ${item.outcome}`,
                `Time: ${item.timestamp}`,
                ""
            );
        });
    }

    lines.push(
        "",
        "OVERALL STATUS",
        "------------------------------",
        overallStatus,
        "",
        "END OF REPORT"
    );

    return lines.join("\n");
}
