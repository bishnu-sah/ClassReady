
/**
 * Check permission for camera or microphone.
 */
export async function checkPermission(device) {
    if (!navigator.permissions?.query) {
        return "unknown";
    }

    try {
        const permission =
            await navigator.permissions.query({
                name: device
            });

        return permission.state;

    } catch (error) {
        console.warn(
            `Unable to check ${device} permission:`,
            error.message
        );

        return "unknown";
    }
}

/**
 * Get both camera and microphone permissions.
 */
export async function getPermissions() {
    const [camera, microphone] = await Promise.all([
        checkPermission("camera"),
        checkPermission("microphone")
    ]);

    return {
        camera,
        microphone
    };
}

/**
 * Convert browser permission states
 * into user-friendly text.
 */
export function formatPermission(state) {
    const labels = {
        granted: "Allowed",
        denied: "Blocked",
        prompt: "Not asked yet",
        unknown: "Unable to detect"
    };

    return labels[state] || "Unknown";
}

/**
 * Listen for permission changes.
 */
export async function watchPermission(device, callback) {
    try {
        const permission =
            await navigator.permissions.query({
                name: device
            });

        permission.addEventListener("change", () => {
            callback(permission.state);
        });

    } catch (error) {
        console.warn(
            `Permission monitoring unavailable for ${device}`
        );
    }
}

/**
 * Request access only when the user
 * explicitly clicks a test button.
 */
export async function requestPermission(
    device,
    deviceId = ""
) {
    if (!window.isSecureContext) {
        throw new DOMException(
            "Please use HTTPS or localhost.",
            "SecurityError"
        );
    }

    if (!navigator.mediaDevices?.getUserMedia) {
        throw new DOMException(
            "Media access is unavailable.",
            "NotSupportedError"
        );
    }

    if (!["camera", "microphone"].includes(device)) {
        throw new TypeError("Invalid device type");
    }

    const constraints = deviceId
        ? { deviceId: { exact: deviceId } }
        : true;

    return navigator.mediaDevices.getUserMedia({
        video: device === "camera" ? constraints : false,
        audio: device === "microphone" ? constraints : false
    });
}
