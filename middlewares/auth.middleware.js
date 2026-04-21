import {validateUserToken} from '../utils/token.js';


/**
 * 
 * @param {import('express').Request} req 
 * @param {import('express').Response} res 
 * @param {import('express').next} next 
 */

import { startsWith } from 'zod';

export function authenticationMiddleware(req, res, next){
    const authHeader = req.headers['authorization'];

    if (!authHeader) return next();

        if (!authHeader.startsWith('Bearer')){ 
        return res
            .status(400)
            .json({error: `authorization header must start with Bearer`});
        }

        const token = authHeader.split(' ')[1];

        const payload = validateUserToken(token);

        req.user = payload;
        next();
}

/**
 * 
 * @param {import('express').Request} req 
 * @param {import('express').Response} res 
 * @param {import('express').next} next 
 */

export function ensureAuthenticated(req, res, next){
    if (! req.user || ! req.user.id){
        if (!userId) 
        return res
            .status(401)
            .json({error: `you must be logged in to use this feature`});
    }
next();
}