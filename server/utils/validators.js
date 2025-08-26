// server/utils/validators.js
export const validatePositiveNumber = (value, fieldName = 'Value') => {
    if (typeof value !== 'number' || value <= 0) {
        throw new Error(`${fieldName} must be a positive number.`);
    }
};
