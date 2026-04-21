import { randomBytes } from 'crypto';

export const generateShortCode = () => {
    return randomBytes(4).toString('hex'); // gives 8 char code e.g. "a3f2bc91"
};