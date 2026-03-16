const parseCookies = (cookieHeader = '') => {
    return cookieHeader
        .split(';')
        .map(chunk => chunk.trim())
        .filter(Boolean)
        .reduce((acc, cookie) => {
            const separatorIndex = cookie.indexOf('=');
            if (separatorIndex === -1) {
                return acc;
            }

            const key = cookie.substring(0, separatorIndex);
            const value = decodeURIComponent(cookie.substring(separatorIndex + 1));
            acc[key] = value;
            return acc;
        }, {});
};

module.exports = { parseCookies };
