import 'dotenv/config';
import jwt from 'jsonwebtoken';
import { userTokenSchema } from '../validation/token.validation.js';
 
const JWT_SECRET = process.env.JWT_SECRET ?? process.env.jwt_secret;


export async function createUserToken(payload) {
    const validationResult = await userTokenSchema.safeParseAsync(payload);

    if (validationResult.error) throw new Error(validationResult.error.message);
    if (!JWT_SECRET) throw new Error('JWT secret is not configured');

    const payloadValidatedData = validationResult.data;
        
    const token = jwt.sign(payloadValidatedData, JWT_SECRET);
    return token;
}

export function validateUserToken(token){
    try{
        const payload = jwt.verify(token, JWT_SECRET);
        return payload;
    } catch (error) {
        return null;
    }
}
