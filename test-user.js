import bcrypt from 'bcrypt';
import {createUser} from './src/models/userModel.js'

const passwordHash = await bcrypt.hash('TestPassword123!', 12);

const user = await createUser('Test User', 'Test@example.com', passwordHash);

console.log(user);