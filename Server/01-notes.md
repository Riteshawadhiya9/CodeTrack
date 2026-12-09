## Basics
# how to start a server
    - 1. npm init  -y
    - 2. npm i express
    - create a file called index.js
          - const express = require('express'); // creating Server

            const app = express(); // initializing/ creating the server

            app.get('/', (req, res) => { // 
                res.send('Hello World!');
            });

            app.get('/about', (req,res) =>{
                res.send("This is the about page");
            })

            app.get('/about/:name' , (req,res)=>{  // dynamic route(":")  
                res.send(`Hello ${req.params.name}`);
            })
            app.listen(3000, () =>{ // starting the server
                console.log("Server is running on port 3000");
            })

            // req or res kya hota hai?
            // req -> jo bhi data frontend se aata hai usko handle/access karne ke lie use hota hai [frontend se backend]
            // res -> jo bhi data backend se frontend ko bhejna hota hai usko handle karta hai [backend se frontend]

# HTTP Methods
    - GET -> to get data from the server
    - POST -> to send or create new data to the server
    - PUT -> to update/replace existing data on the server
    - DELETE -> to delete data from the server
    - PATCH -> to update a part of the data on the server            

# Folder Structure
1. npm init -y
2. npm i express
    - create src folder 
        - create app.js -> create the server
            const express = require('express');
            const app = express();
            module.exports = app;

3. Root folder -> create server.js -> to start the server
    - const app = require('./src/app');
    - app.listen(3000, () => {
        console.log("Server is running on port 3000");
      });            

4. make routes inside app.js file
    - app.get('/', (req, res) => {
        res.send('Hello World!');
      });      

---------------------------------------------------------------------------------------------------------------               

## Middleware
- Middleware is a function that runs between the client's request and the server's response. It can check,      modify, or process the request before passing it to the next function.
  E.g : app.use(express.json())	     ->  JSON data ko read karne ke liye
        express.urlencoded() ->  Form data ko read karne ke liye
        express.static()     ->  Images, CSS, JS files serve karne ke liye

---------------------------------------------------------------------------------------------------------------               

## Status Codes
- HTTP Status Codes are 3-digit numbers sent by the server to tell the client whether the request was successful, failed, or needs further action.

# HTTP Status Codes

## 1xx – Informational

**Meaning:** Information

Server keh raha hai: "Tumhari request receive ho gayi hai, aur processing chal rahi hai."

**Example:**
- `100 Continue` – Request receive ho gayi, client aage continue kar sakta hai.

---

## 2xx – Success

**Meaning:** Success

Server keh raha hai: "Tumhara kaam successfully ho gaya."

- `200 OK` – Request successful.
- `201 Created` – Naya resource create ho gaya.
- `204 No Content` – Request successful, lekin response body nahi hai.

---

## 3xx – Redirection

**Meaning:** Redirect

Server keh raha hai: "Jo resource tum dhoondh rahe ho, uske liye doosre URL par jao."

- `301 Moved Permanently` – Resource permanently doosre URL par shift ho gaya.
- `302 Found` – Temporarily doosre URL par redirect karo.

---

## 4xx – Client Error

**Meaning:** Your Request Issue

Tumhari request mein kuch problem hai.

- `400 Bad Request` – Request galat hai.
- `401 Unauthorized` – Authentication required hai.
- `403 Forbidden` – Permission nahi hai.
- `404 Not Found` – Resource nahi mila.
- `429 Too Many Requests` – Bahut saari requests bhej di.

---

## 5xx – Server Error

**Meaning:** Server Issue

Server ke side se problem aa gayi.

- `500 Internal Server Error` – Server mein unexpected error.
- `502 Bad Gateway` – Gateway ko invalid response mila.
- `503 Service Unavailable` – Server temporarily available nahi hai.
- `504 Gateway Timeout` – Server se time par response nahi aaya.

---

## Easy Trick to Remember

| Code | Meaning | Yaad rakhne ka tarika |
|---|---|---|
| 1xx | Information | Processing |
| 2xx | Success | Kaam ho gaya |
| 3xx | Redirection | Doosri jagah jao |
| 4xx | Client Error | Request mein problem |
| 5xx | Server Error | Server mein problem |

---------------------------------------------------------------------------------------------------------------               
# When Should You Use Which HTTP Status Code?

Imagine you're building a **User Registration and Login API**.

| Situation | Status Code | Why? |
|---|---|---|
| Successfully fetched users | `200` | Request successful |
| Successfully created a new user | `201` | New resource created |
| Successfully deleted a user, no response body | `204` | Successful, no content |
| User sends invalid data | `400` | Bad request |
| User is not logged in | `401` | Authentication required |
| User doesn't have permission | `403` | Access forbidden |
| User doesn't exist | `404` | Resource not found |
| Unexpected server error | `500` | Server-side problem |


---------------------------------------------------------------------------------------------------------------               
# Mongo DB Setup

1. Create new Project
2. Create new Cluster
3. Create Deployment
4. Goto Security -> Network Access -> Delete default IP -> Add IP Address -> 0.0.0.0/0 -> Confirm
5. Goto Security -> Database Access -> Create New User -> Set Username and Password -> Role -> Atlas Admin -> Add User
6. Open Compass -> Click (+) -> Open Atlas -> Connect -> Compass Installed -> copy URI -> Paste in Compass -> Save & Connect

How to connect DB to Server -> npm i mongoose

---------------------------------------------------------------------------------------------------------------               
# Make CRUD API using Express and MongoDB

1. npm init -y
2. npm i express mongoose
3. Create src folder -> create app.js -> create the server
    - const express = require('express');
    - const mongoose = require('mongoose');
    - const app = express(); // create server's instance
    - app.use(express.json());
    - module.exports = app;
4. Start the server -> create server.js
    - const app = require('./src/app');
    - app.listen(3000, () => {
        console.log("Server is running on port 3000");
      });    

5. Connect Server to DB ->  Inside SRC make DB folder then  db.js file
    - const mongoose = require('mongoose');
    - async function connectDB() {
        await mongoose.connect('Paste URI/DB Name')
        console.log("DB Connected Successfully");
    }
      module.exports = connectDB;
      
6. Import DB in server.js
    - const connectDB = require('./src/DB/db');
    - connectDB();      

7. Now Create Schema -> Inside SRC make Models folder then create user.js file
    - const mongoose = require('mongoose');
    - const userSchema = new mongoose.Schema({
        name: {
            type: String,
            required: true
        },
        email: {
            type: String,
            required: true,
            unique: true
        },
        password: {
            type: String,
            required: true
        },
        date: {
            type: Date,
            default: Date.now
        }
      });
      const User = mongoose.model('User', userSchema);
      module.exports = User;    

8. Inside app.js -> require the user model and create CRUD routes
    - const User = require('./Models/user');

    - app.post('/users', async (req, res) => {
        try {
            const data = req.body;
            const user = await User.create(data);
            res.status(201).json({ message: 'User created successfully', user });
        } catch (error) {
            res.status(400).json(error);
        }
      });

    - app.get('/users', async (req, res) => {
        try {
            const users = await User.find();
            res.status(200).json({ message: 'Users fetched successfully', users });
        } catch (error) {
            res.status(500).json(error);
        }
      });

    - app.get('/users/:id', async (req, res) => {
        try {
            const user = await User.findById(req.params.id);
            if (!user) {
                return res.status(404).json({ message: 'User not found' });
            }
            res.status(200).json(user);
        } catch (error) {
            res.status(500).json(error);
        }
      });

    - app.put('/users/:id', async (req, res) => {
        try {
            const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
            if (!user) {
                return res.status(404).json({ message: 'User not found' });
            }
            res.status(200).json(user);
        } catch (error) {
            res.status(400).json(error);
        }
      });

    - app.delete('/users/:id', async (req, res) => {
        try {
            const user = await User.findByIdAndDelete(req.params.id);
            if (!user) {
                return res.status(404).json({ message: 'User Deleted Successfully' });
            }
            res.status(200).json(user);
        } catch (error) {
            res.status(500).json(error);
        }
      });

--------------------------------------------------------------------------------------------------------

# Validation
 => Validation ka mtlb hota hai ki jo data hamare pass aa raha hai wo shi format me hai ya nahi. 
      E.g. : email: 123456778❌ , email:test@gaim.com✅


# Varification
 => Verification ka mtlb hota hai ki jo data hamare pass aa raha hai wo hamare database me exist karta hai ya nahi. Isko check krne ke liye hum OTP ka use karte hai.

# Authentication
 => Authentication ka mtlb hota hai ki jo user hamare pass aa raha hai wo hamare system me exist karta hai ya nahi. Isko check krne ke liye hum login ka use karte hai.(Hamare DB me konsa user request bhej raha hai usko pta krne ke liye use hota hai)


 # Authorization
 => Authorization ka mtlb hota hai like jo user hamare pass hai uske pass kis-kis cheej ki permission hai. like user ke km access hoga or admin ke pass jayda access hoga. 


 ------------------------------------------------------------------------------------------------------------

# Session-Based vs Token-Based Authentication

### 1. Session-Based Authentication

Isme user login karta hai, toh server ek **Session ID** generate karta hai aur apne database/memory mein store karta hai.

- Server session ko manage karta hai.
- Session ID browser mein cookie ke through store hoti hai.
- Har request ke saath cookie server ko bheji jaati hai.
- Logout karne par session destroy ho jaata hai.

**Example:** Traditional websites.

### 2. Token-Based Authentication

Isme user login karta hai, toh server ek **Token (e.g., JWT)** generate karta hai aur client ko send karta hai.

- Client token ko store karta hai.
- Har request ke saath token bhejta hai (usually Authorization header mein).
- Server token verify karta hai.
- JWT-based authentication generally stateless hoti hai.

**Example:** REST APIs, React + Node.js applications.


-------------------------------------------------------------------------------------------------------------


