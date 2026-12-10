
// Browser-specific permission solutions

function browserSteps(browser, device) {

    switch (browser) {

        case "Google Chrome":
        case "Microsoft Edge":
            return [
                "Click the site settings icon beside the address bar.",
                `Change ${device} permission to Allow.`,
                "Retry the device test."
            ];

        case "Mozilla Firefox":
            return [
                "Click the permissions icon beside the address bar.",
                `Remove the blocked ${device} permission.`,
                "Retry the test and choose Allow."
            ];

        case "Safari":
            return [
                "Check Safari website permission settings.",
                `Allow access to your ${device}.`,
                "Retry the device test."
            ];

        default:
            return [
                "Open browser permission settings.",
                `Allow access to your ${device}.`,
                "Retry the device test."
            ];
    }
}


// Operating system-specific solutions

function osSteps(os, device) {

    switch (os) {

        case "Windows":
            return [
                "Open Windows Settings.",
                `Go to Privacy & security → ${device}.`,
                `Enable ${device} access.`,
                "Allow desktop applications to access the device."
            ];

        case "macOS":
            return [
                "Open System Settings.",
                `Go to Privacy & Security → ${device}.`,
                "Enable access for your browser.",
                "Restart the browser."
            ];

        default:
            return [
                `Check your system's ${device} permissions.`,
                "Make sure your browser has device access."
            ];
    }
}


// Main troubleshooting engine

export function diagnoseProblem(problem, state) {

    const { browser, os, secureContext } =
        state.environment;

    const error = state.errors[problem]?.name;

    const permission = state.permissions[problem];

    const device = problem === "microphone"
        ? "Microphone"
        : "Camera";


    // Insecure connection

    if (!secureContext) {

        return {
            title: "Secure connection required",

            steps: [
                "Open the HTTPS version of the website.",
                "Use localhost for local development.",
                "Retry the device check."
            ]
        };
    }


    // Speaker problems

    if (problem === "speaker") {

        return {
            title: "Possible audio output issue",

            steps: [
                "Increase your device volume.",
                "Check whether the browser tab is muted.",

                os === "Windows"
                    ? "Open Settings → System → Sound → Output and select the correct speaker."
                    : "Check your system audio output settings.",

                "Reconnect your headphones or speakers.",
                "Play the test sound again."
            ]
        };
    }


    // Permission blocked

    if (permission === "denied") {

        return {
            title: `${device} permission blocked`,

            steps: [
                ...browserSteps(browser, device),
                ...osSteps(os, device)
            ]
        };
    }


    // Possible OS-level permission restriction

    if (
        error === "NotAllowedError" &&
        permission === "granted"
    ) {

        return {
            title: "Possible system permission restriction",

            steps: osSteps(os, device)
        };
    }


    // Access denied or permission dismissed

    if (error === "NotAllowedError") {

        return {
            title: `${device} access not granted`,

            steps: [
                "Retry the device test and choose Allow.",
                ...browserSteps(browser, device),
                ...osSteps(os, device)
            ]
        };
    }


    // Device not found

    if (error === "NotFoundError") {

        return {
            title: `${device} not found`,

            steps: [
                `Make sure your ${device} is connected.`,
                "Reconnect the external device.",
                "Check your system device settings.",
                "Select an available device and retry."
            ]
        };
    }


    // Device busy

    if (
        error === "NotReadableError" ||
        error === "AbortError"
    ) {

        return {
            title: `${device} may be busy or unavailable`,

            steps: [
                "Close Zoom, Teams and other calling applications.",
                "Close other tabs using the device.",
                "Reconnect the device if possible.",
                "Restart your browser and retry."
            ]
        };
    }


    // Device disconnected

    if (
        error === "DeviceDisconnected" ||
        error === "OverconstrainedError"
    ) {

        return {
            title: "Selected device unavailable",

            steps: [
                "Check whether your device is connected.",
                "Select the default device from the dropdown.",
                "Reconnect your external device.",
                "Retry the device test."
            ]
        };
    }


    // Camera preview not visible

    if (error === "VideoNotVisible") {

        return {
            title: "Camera preview is not visible",

            steps: [
                "Check whether the camera lens is covered.",
                "Make sure there is enough light.",
                "Select a different camera.",
                "Retry the camera test."
            ]
        };
    }


    // Microphone not detecting sound

    if (error === "NoAudioDetected") {

        return {
            title: "Microphone is not detecting sound",

            steps: [
                "Check whether your microphone is muted.",
                "Speak closer to your microphone.",
                "Select another microphone.",

                os === "Windows"
                    ? "Open Settings → System → Sound → Input and check the microphone."
                    : "Check your system microphone input settings.",

                "Retry the microphone test."
            ]
        };
    }


    // Browser API unavailable

    if (
        !state.environment.mediaSupported ||
        error === "NotSupportedError"
    ) {

        return {
            title: "Browser does not support device access",

            steps: [
                "Use an updated browser such as Chrome or Edge.",
                "Make sure the website uses a secure connection.",
                "Retry the device test."
            ]
        };
    }


    // Default troubleshooting

    return {
        title: `${device} troubleshooting`,

        steps: [
            ...browserSteps(browser, device),
            ...osSteps(os, device),
            "Select the correct device and retry."
        ]
    };
}
