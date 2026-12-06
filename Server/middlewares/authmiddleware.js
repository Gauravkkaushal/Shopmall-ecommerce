const jwt = require('jsonwebtoken');
const { isObjectIdOrHexString } = require('mongoose');

const protect = (req, res, next) => {
    const token = req.get('authorization')?.match(/^Bearer (\S+)$/i)?.[1];
    if (!token) return res.status(401).json({ message: 'Sign in required' });

    let payload;
    try {
        payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    } catch {
        return res.status(401).json({ message: 'Invalid or expired token' });
    }
    if (!isObjectIdOrHexString(payload?.id) || !['USER', 'ADMIN'].includes(payload.role)) {
        return res.status(401).json({ message: 'Invalid token' });
    }

    req.user = payload;
    next();
};

const adminOnly = (req, res, next) => {
    if (req.user?.role !== 'ADMIN') {
        return res.status(403).json({ message: 'Admin access required' });
    }
    next();
};

module.exports = { protect, adminOnly };
