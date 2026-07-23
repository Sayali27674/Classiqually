// Authentication Middleware
const requireLogin = (req, res, next) => {
    try {
        const userId = req.session?.user?.id || req.user?.id;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Please login first"
            });
        }

        req.userId = userId;
        req.user = req.session?.user || req.user || null;

        next();
    } catch (error) {
        console.error('Authentication error:', error);
        return res.status(401).json({
            success: false,
            message: "Authentication failed"
        });
    }
};

module.exports = { requireLogin };
