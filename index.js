
import 'dotenv/config';

import express from 'express';
import cors from 'cors';
import userRouter from './routes/user.routes.js';
import  urlRouter  from './routes/url.routes.js';

const app = express();
const PORT = process.env.PORT ?? 8000;

app.use(cors({
    origin: ['http://127.0.0.1:5173', 'http://localhost:5173'],
    methods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json());

app.get('/', (req, res) => {
    return res.json({status: `server is up and running....`});
});

app.use('/user', userRouter);
app.use(urlRouter);


app.listen(PORT, () => { 
     console.log(`server is running on PORT ${PORT}`);

});
