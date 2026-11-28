const verifyTurnstile = async (req, res, next) => {
    const secretKey = process.env.TURNSTILE_SECRET_KEY;
    if (!secretKey) {
        console.error("❌ TURNSTILE_SECRET_KEY is not configured");
        return res.status(500).json({
            success: false,
            message: "Server verification is not configured.",
        });
    }

    const token = req.body?.turnstileToken;
    if (!token) {
        return res.status(400).json({
            success: false,
            message: "Please complete the human verification.",
        });
    }

    try {
        const body = new URLSearchParams({
            secret: secretKey,
            response: token,
        });

        const clientIp = req.headers["cf-connecting-ip"] || req.ip;
        if (clientIp) {
            body.append("remoteip", clientIp);
        }

        const verifyRes = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body,
        });

        const data = await verifyRes.json();
        if (!data.success) {
            console.warn("⚠️ Turnstile verification failed:", data["error-codes"]);
            return res.status(403).json({
                success: false,
                message: "Human verification failed. Please try again.",
            });
        }

        next();
    } catch (err) {
        console.error("❌ Turnstile verification error:", err.message);
        return res.status(500).json({
            success: false,
            message: "Human verification error. Please try again.",
        });
    }
};

module.exports = verifyTurnstile;

