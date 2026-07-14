export const getApiError = (error, fallback = 'Something went wrong. Please try again.') => {
  if (!error) return fallback;

  const data = error.response?.data;

  if (typeof data === 'string' && data.trim()) return data;
  if (data?.message) return data.message;

  if (data && typeof data === 'object') {
    const validationMessages = Object.entries(data)
      .filter(([, value]) => typeof value === 'string')
      .map(([field, message]) => ({ field, message }));

    if (validationMessages.length > 0) {
      return validationMessages[0].message;
    }
  }

  if (error.message === 'Network Error') {
    return 'Cannot reach the backend. Make sure Spring Boot is running on port 8181.';
  }

  return error.message || fallback;
};

export const getValidationErrors = (error) => {
  const data = error?.response?.data;
  if (!data || typeof data !== 'object' || Array.isArray(data) || data.message) return {};

  return Object.fromEntries(
    Object.entries(data).filter(([, value]) => typeof value === 'string'),
  );
};
