export function getDaysToExpiry(expiryDate){
    const per_day = 1000 * 60 * 60 *24;
    const today = Date.now();
    const expiryDay = new Date(expiryDate);
    const diff = expiryDay - today;

    return Math.ceil(diff / per_day);
}

export function isExpired(expiryDate){
    return getDaysToExpiry(expiryDate) < 0;
}

export function isExpiringSoon(expiryDate, expireThreshold){
    const expiringDay = getDaysToExpiry(expiryDate);
    return expiringDay >= 0 && expiringDay <= expireThreshold;
}