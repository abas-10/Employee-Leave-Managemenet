const decodeBase64Url = (value) => {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=');
  return decodeURIComponent(
    window
      .atob(padded)
      .split('')
      .map((character) => `%${character.charCodeAt(0).toString(16).padStart(2, '0')}`)
      .join(''),
  );
};

export const isTokenExpired = (token) => {
  if (!token) return true;

  try {
    const [, payload] = token.split('.');
    if (!payload) return true;

    const parsed = JSON.parse(decodeBase64Url(payload));
    if (!parsed.exp) return false;

    return parsed.exp * 1000 <= Date.now();
  } catch {
    return true;
  }
};
