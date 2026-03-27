import {createClient} from "redis";
import { REDIS_URI } from "../../config/config.service.js";

export const redisClient = createClient({ 
    url: REDIS_URI, //redis connection
});

export const checkConnection = async()=>{
    try {
        await redisClient.connect();
        console.log(`Redis DB Connected ✅`);
        
    } catch (error) {
        console.log(`Fail to Connect on Redis DB ❌`);
    }
}