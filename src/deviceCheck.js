
import { requestPermission } from "./permissions.js";

// Store the active camera stream
let cameraStream = null;

/**
 * Stop the current camera stream.
 */
export function stopCamera() {
    if (cameraStream) {
        cameraStream.getTracks().forEach(track => {
            track.stop();
        });

        cameraStream = null;
    }

    document.getElementById("cameraPreview")
        .srcObject = null;
}

/**
 * Start the selected camera.
 */
export async function startCamera(deviceId = "") {

    // Release the previous camera
    stopCamera();

    cameraStream = await requestPermission(
        "camera",
        deviceId
    );

    const video =
        document.getElementById("cameraPreview");

    video.srcObject = cameraStream;

    try {
        await video.play();
    } catch (error) {
        stopCamera();
        throw error;
    }

    return cameraStream;
}

/**
 * Get available input and output devices.
 */
export async function getDevices() {
    if (!navigator.mediaDevices?.enumerateDevices) {
        return {
            cameras: [],
            microphones: [],
            speakers: []
        };
    }

    const devices =
        await navigator.mediaDevices.enumerateDevices();

    return {
        cameras: devices.filter(
            device => device.kind === "videoinput"
        ),

        microphones: devices.filter(
            device => device.kind === "audioinput"
        ),

        speakers: devices.filter(
            device => device.kind === "audiooutput"
        )
    };
}

/**
 * Populate the camera dropdown.
 */
export async function populateCameras() {
    const { cameras } = await getDevices();

    const select =
        document.getElementById("cameraSelect");

    const previousValue = select.value;

    select.replaceChildren();

    select.add(new Option("Default camera", ""));

    cameras.forEach((camera, index) => {
        select.add(new Option(
            camera.label || `Camera ${index + 1}`,
            camera.deviceId
        ));
    });

    if (cameras.some(
        camera => camera.deviceId === previousValue
    )) {
        select.value = previousValue;
    }

    return cameras;
}

// ==============================
// Microphone Testing
// ==============================

let microphoneStream = null;
let audioContext = null;
let analyser = null;
let animationId = null;

/**
 * Stop microphone and release resources.
 */
export function stopMicrophone() {

    if (animationId !== null) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }

    if (microphoneStream) {
        microphoneStream.getTracks().forEach(track => {
            track.stop();
        });

        microphoneStream = null;
    }

    if (audioContext) {
        audioContext.close().catch(console.warn);
        audioContext = null;
    }

    analyser = null;

    document.getElementById("micLevel")
        .style.width = "0%";

    document.getElementById("micMeter")
        .setAttribute("aria-valuenow", "0");

    document.getElementById("micLevelText")
        .textContent = "No audio detected";
}

/**
 * Start microphone and measure audio levels.
 */
export async function startMicrophone(
    deviceId = "",
    onLevel = () => {}
) {
    stopMicrophone();

    try {
        microphoneStream = await requestPermission(
            "microphone",
            deviceId
        );

        const AudioContextClass =
            window.AudioContext ||
            window.webkitAudioContext;

        audioContext = new AudioContextClass();

        await audioContext.resume();

        analyser = audioContext.createAnalyser();

        analyser.fftSize = 1024;

        const source =
            audioContext.createMediaStreamSource(
                microphoneStream
            );

        source.connect(analyser);

        const data = new Float32Array(
            analyser.fftSize
        );

        function updateLevel() {

            if (!analyser) return;

            analyser.getFloatTimeDomainData(data);

            let sum = 0;

            for (let i = 0; i < data.length; i++) {
                sum += data[i] * data[i];
            }

            const rms = Math.sqrt(
                sum / data.length
            );

            const level = Math.min(
                100,
                Math.round(rms * 500)
            );

            document.getElementById("micLevel")
                .style.width = `${level}%`;

            document.getElementById("micMeter")
                .setAttribute("aria-valuenow", level);

            document.getElementById("micLevelText")
                .textContent = level >= 5
                    ? `Audio detected — ${level}%`
                    : "Speak into your microphone";

            onLevel(level);

            animationId =
                requestAnimationFrame(updateLevel);
        }

        updateLevel();

        return microphoneStream;

    } catch (error) {
        stopMicrophone();
        throw error;
    }
}

/**
 * Populate available microphones.
 */
export async function populateMicrophones() {

    const { microphones } = await getDevices();

    const select =
        document.getElementById("micSelect");

    const previousValue = select.value;

    select.replaceChildren();

    select.add(
        new Option("Default microphone", "")
    );

    microphones.forEach((microphone, index) => {

        select.add(new Option(
            microphone.label ||
                `Microphone ${index + 1}`,
            microphone.deviceId
        ));
    });

    if (microphones.some(
        mic => mic.deviceId === previousValue
    )) {
        select.value = previousValue;
    }

    return microphones;
}


// ==============================
// Speaker Testing
// ==============================

let speakerContext = null;

/**
 * Stop speaker test and release resources.
 */
export async function stopSpeaker() {
    if (speakerContext) {
        const context = speakerContext;
        speakerContext = null;

        if (context.state !== "closed") {
            await context.close();
        }
    }
}

/**
 * Generate and play a test sound.
 */
export async function playTestSound() {

    await stopSpeaker();

    const AudioContextClass =
        window.AudioContext ||
        window.webkitAudioContext;

    if (!AudioContextClass) {
        throw new Error(
            "Audio playback is not supported."
        );
    }

    speakerContext = new AudioContextClass();

    const context = speakerContext;

    try {
        await context.resume();

        const oscillator =
            context.createOscillator();

        const gain =
            context.createGain();

        oscillator.type = "sine";

        oscillator.frequency.value = 440;

        oscillator.connect(gain);

        gain.connect(context.destination);

        const now = context.currentTime;

        // Keep the sound at a moderate volume
        gain.gain.setValueAtTime(0, now);

        gain.gain.linearRampToValueAtTime(
            0.15,
            now + 0.1
        );

        gain.gain.setValueAtTime(
            0.15,
            now + 1.3
        );

        gain.gain.linearRampToValueAtTime(
            0,
            now + 1.5
        );

        oscillator.start(now);

        oscillator.stop(now + 1.5);

        await new Promise(resolve => {
            oscillator.onended = resolve;
        });

    } finally {
        await stopSpeaker();
    }
}
