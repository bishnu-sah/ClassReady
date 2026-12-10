
/**
 * Detect the user's browser.
 */
export function detectBrowser() {
    const ua = navigator.userAgent;

    if (/Edg\//.test(ua)) {
        return "Microsoft Edge";
    }

    if (/OPR\//.test(ua)) {
        return "Opera";
    }

    if (/Firefox|FxiOS/.test(ua)) {
        return "Mozilla Firefox";
    }

    if (/Chrome|CriOS/.test(ua)) {
        return "Google Chrome";
    }

    if (/Safari/.test(ua)) {
        return "Safari";
    }

    return "Unknown Browser";
}

/**
 * Detect the user's operating system.
 */
export function detectOS() {
    const ua = navigator.userAgent;

    if (/Windows/.test(ua)) {
        return "Windows";
    }

    if (/Android/.test(ua)) {
        return "Android";
    }

    if (
        /iPhone|iPad|iPod/.test(ua) ||
        (navigator.platform === "MacIntel" &&
         navigator.maxTouchPoints > 1)
    ) {
        return "iOS / iPadOS";
    }

    if (/Macintosh|Mac OS X/.test(ua)) {
        return "macOS";
    }

    if (/Linux/.test(ua)) {
        return "Linux";
    }

    return "Unknown OS";
}

/**
 * Collect environment information.
 */
export function getEnvironment() {
    return {
        browser: detectBrowser(),
        os: detectOS(),

        secureContext: window.isSecureContext,

        mediaSupported:
            typeof navigator.mediaDevices?.getUserMedia
            === "function",

        permissionsSupported:
            typeof navigator.permissions?.query
            === "function",

        protocol: window.location.protocol
    };
}
