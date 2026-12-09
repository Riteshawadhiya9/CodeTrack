# 🚀 Backend Development Notes: Node.js, Express.js & MongoDB

> Beginner-friendly notes covering Express server setup, HTTP methods, folder structure, middleware, status codes, MongoDB, CRUD APIs, validation, verification, authentication, and authorization.

---

# 1. 🌐 Express.js Basics

## How to Start an Express Server

### Step 1: Initialize the project

```bash
npm init -y
```

This creates a `package.json` file to manage project details and dependencies.

### Step 2: Install Express

```bash
npm install express
```

### Step 3: Create `index.js`

```javascript
const express = require('express'); // Import Express

const app = express(); // Create an Express application

app.get('/', (req, res) => {
    res.send('Hello World!');
});

app.get('/about', (req, res) => {
    res.send('This is the about page');
});

app.get('/about/:name', (req, res) => {
    // Dynamic route: :name is a route parameter
    res.send(`Hello ${req.params.name}`);
});

app.listen(3000, () => {
    console.log('Server is running on port 3000');
});
```

### Step 4: Start the server

```bash
node index.js
```

Open `http://localhost:3000` in your browser.

## 🤔 What are `req` and `res`?

- **`req` (Request):** Contains information about the incoming HTTP request from the client to the server. For example, request parameters, query strings, headers, and body data.
- **`res` (Response):** Provides methods to send an HTTP response from the server to the client. For example, `res.send()`, `res.json()`, and `res.status()`.

**Easy way to remember:**

- `req` → Frontend/client to backend/server.
- `res` → Backend/server to frontend/client.

## 🔗 Dynamic Routes

A dynamic route uses a parameter such as `:name` in the URL.

Example:

```javascript
app.get('/about/:name', (req, res) => {
    res.send(`Hello ${req.params.name}`);
});
```

If the client visits `/about/Ritesh`, then:

```javascript
req.params.name // "Ritesh"
```

---

# 2. 📡 HTTP Methods

HTTP methods describe the action a client wants the server to perform.

| Method | Purpose | Explanation |
|---|---|---|
| `GET` | Read data | Retrieve data from the server. |
| `POST` | Create data | Send data to the server, commonly to create a resource. |
| `PUT` | Replace data | Replace an existing resource, generally by sending its complete representation. |
| `PATCH` | Partially update data | Update only selected fields of an existing resource. |
| `DELETE` | Delete data | Remove a resource from the server. |

---

# 3. 📁 Basic Express Folder Structure

A simple project can be organized into separate files.

### Step 1: Initialize the project and install Express

```bash
npm init -y
npm install express
```

### Step 2: Create the project structure

```text
project/
│
├── src/
│   └── app.js
│
├── server.js
└── package.json
```

### Step 3: Create `src/app.js`

```javascript
const express = require('express');

const app = express();

// Define routes
app.get('/', (req, res) => {
    res.send('Hello World!');
});

module.exports = app;
```

### Step 4: Create `server.js` in the root folder

```javascript
const app = require('./src/app');

app.listen(3000, () => {
    console.log('Server is running on port 3000');
});
```

**Why use two files?**

- `app.js` → Configures the Express application, middleware, and routes.
- `server.js` → Starts the HTTP server and listens on a port.

This separation makes the application easier to organize, test, and maintain.

---

# 4. ⚙️ Middleware

## What is Middleware?

Middleware is a function that runs during the request-response cycle. It can access and modify the request and response objects, perform operations, and either pass control to the next middleware using `next()` or end the response.

**Easy explanation:** Middleware works like a checkpoint between the client's request and the server's final response.

## Common Express Middleware

| Middleware | Purpose |
|---|---|
| `express.json()` | Parses incoming JSON request bodies and makes the data available through `req.body`. |
| `express.urlencoded()` | Parses incoming URL-encoded form data and makes it available through `req.body`. |
| `express.static()` | Serves static files such as images, CSS, and JavaScript files. |

### Examples

```javascript
const express = require('express');
const app = express();

// Read JSON data
app.use(express.json());

// Read URL-encoded form data
app.use(express.urlencoded({ extended: true }));

// Serve static files from the public folder
app.use(express.static('public'));
```

**Note:** `express.json()`, `express.urlencoded()`, and `express.static()` are built-in Express middleware functions.

---

# 5. 🚦 HTTP Status Codes

## What are HTTP Status Codes?

HTTP status codes are three-digit numbers sent by the server to tell the client whether a request was successful, failed, or requires further action.

## 1xx – Informational

**Meaning:** The request has been received and processing is continuing.

| Status Code | Meaning |
|---|---|
| `100 Continue` | The client can continue sending the request. |

## 2xx – Success

**Meaning:** The request was successfully received, understood, and processed.

| Status Code | Meaning |
|---|---|
| `200 OK` | Request completed successfully. |
| `201 Created` | A new resource was successfully created. |
| `204 No Content` | Request succeeded, but there is no response body. |

## 3xx – Redirection

**Meaning:** Further action is needed, usually to access a different URL.

| Status Code | Meaning |
|---|---|
| `301 Moved Permanently` | The resource has permanently moved to another URL. |
| `302 Found` | The resource is temporarily available at another URL. |

## 4xx – Client Error

**Meaning:** There is a problem with the request or the client's permissions.

| Status Code | Meaning |
|---|---|
| `400 Bad Request` | The request contains invalid data or cannot be processed. |
| `401 Unauthorized` | Valid authentication credentials are missing or invalid. |
| `403 Forbidden` | The client is authenticated or identified, but does not have permission to access the resource. |
| `404 Not Found` | The requested resource does not exist. |
| `429 Too Many Requests` | The client has sent too many requests in a given period. |

## 5xx – Server Error

**Meaning:** The server or an upstream service failed to complete a valid request.

| Status Code | Meaning |
|---|---|
| `500 Internal Server Error` | An unexpected server-side error occurred. |
| `502 Bad Gateway` | A gateway or proxy received an invalid response from an upstream server. |
| `503 Service Unavailable` | The server is temporarily unable to handle the request. |
| `504 Gateway Timeout` | A gateway or proxy did not receive a timely response from an upstream server. |

## 🧠 Easy Trick to Remember

| Code Range | Meaning | Easy way to remember |
|---|---|---|
| `1xx` | Informational | Processing |
| `2xx` | Success | Kaam ho gaya |
| `3xx` | Redirection | Doosri jagah jao |
| `4xx` | Client Error | Request mein problem |
| `5xx` | Server Error | Server mein problem |

## When Should You Use Which HTTP Status Code?

Imagine you are building a **User Registration and Login API**.

| Situation | Status Code | Why? |
|---|---|---|
| Successfully fetched users | `200` | Request was successful. |
| Successfully created a new user | `201` | A new resource was created. |
| Successfully deleted a user without returning a response body | `204` | Request succeeded with no content. |
| User sends invalid data | `400` | The request is invalid. |
| User is not logged in or has not provided valid credentials | `401` | Authentication is required or invalid. |
| User does not have permission | `403` | Access is forbidden. |
| Requested user does not exist | `404` | Resource was not found. |
| Unexpected server error | `500` | A server-side problem occurred. |

---

# 6. 🍃 MongoDB Atlas Setup

MongoDB Atlas is a cloud database service that lets you host and manage MongoDB databases.

## Setup Steps

1. Create a new project in MongoDB Atlas.
2. Create a cluster/deployment.
3. Go to **Security → Network Access**.
4. Add your current IP address to the IP access list.
   - `0.0.0.0/0` allows connections from any IP address. Avoid using it in production because it exposes database access more broadly.
5. Go to **Security → Database Access**.
6. Create a new database user.
7. Set a username and a strong password.
8. Assign only the database permissions the application needs. Avoid using the Atlas Admin role for an ordinary application connection.
9. Open MongoDB Compass.
10. Select **Add New Connection** or the option to connect to an Atlas deployment.
11. Copy the MongoDB connection string (URI) from Atlas.
12. Paste the URI into Compass, replace the placeholders with your credentials, and connect.

## 🔌 Connect MongoDB to an Express Server

Install Mongoose:

```bash
npm install mongoose
```

**Mongoose** is an Object Data Modeling (ODM) library that helps Node.js applications interact with MongoDB using schemas and models.

---

# 7. 🛠️ Build a CRUD API Using Express and MongoDB

CRUD stands for:

- **C – Create:** Add new data.
- **R – Read:** Retrieve existing data.
- **U – Update:** Modify existing data.
- **D – Delete:** Remove data.

## Step 1: Initialize the project and install dependencies

```bash
npm init -y
npm install express mongoose dotenv
```

## Step 2: Create the folder structure

```text
project/
│
├── src/
│   ├── DB/
│   │   └── db.js
│   │
│   ├── Models/
│   │   └── user.js
│   │
│   └── app.js
│
├── .env
├── .gitignore
├── server.js
└── package.json
```

## Step 3: Create the Express application – `src/app.js`

```javascript
const express = require('express');

const app = express();

// Middleware to read JSON request bodies
app.use(express.json());

module.exports = app;
```

## Step 4: Create the server – `server.js`

```javascript
require('dotenv').config();

const app = require('./src/app');
const connectDB = require('./src/DB/db');

const PORT = process.env.PORT || 3000;

async function startServer() {
    try {
        // Connect to MongoDB before accepting requests
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    } catch (error) {
        console.error('Unable to start server:', error);
        process.exit(1);
    }
}

startServer();
```

## Step 5: Connect the server to MongoDB – `src/DB/db.js`

```javascript
const mongoose = require('mongoose');

async function connectDB() {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('DB Connected Successfully');
}

module.exports = connectDB;
```

### Create the `.env` file

```env
PORT=3000
MONGO_URI=your_mongodb_connection_string
```

Replace the placeholder with your actual MongoDB connection string.

### Create the `.gitignore` file

```text
node_modules/
.env
```

**Important:** Never commit your database URI, username, or password to GitHub. Keep secrets in environment variables.

## Step 6: Create a Schema and Model – `src/Models/user.js`

```javascript
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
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
```

### 🤔 What is a Schema?

A schema defines the structure of documents in a MongoDB collection. It specifies fields, their data types, and rules such as `required` and `default`.

### 🤔 What is a Model?

A model is created from a Mongoose schema. It provides methods to perform database operations such as creating, finding, updating, and deleting documents.

**Note:** `unique: true` creates a unique index; it is not a normal Mongoose validator. Handle duplicate-key errors separately. Also, the password field must contain a securely hashed password, not the original plain-text password.

## Step 7: Create CRUD Routes in `src/app.js`

```javascript
const express = require('express');
const User = require('./Models/user');

const app = express();

app.use(express.json());

// CREATE USER
app.post('/users', async (req, res) => {
    try {
        const data = req.body;

        const user = await User.create(data);

        res.status(201).json({
            message: 'User created successfully',
            user
        });
    } catch (error) {
        res.status(400).json({
            message: 'Unable to create user',
            error: error.message
        });
    }
});

// GET ALL USERS
app.get('/users', async (req, res) => {
    try {
        const users = await User.find();

        res.status(200).json({
            message: 'Users fetched successfully',
            users
        });
    } catch (error) {
        res.status(500).json({
            message: 'Unable to fetch users',
            error: error.message
        });
    }
});

// GET A SINGLE USER BY ID
app.get('/users/:id', async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        res.status(200).json(user);
    } catch (error) {
        res.status(400).json({
            message: 'Invalid user ID or request',
            error: error.message
        });
    }
});

// UPDATE USER
app.put('/users/:id', async (req, res) => {
    try {
        const user = await User.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        res.status(200).json(user);
    } catch (error) {
        res.status(400).json({
            message: 'Unable to update user',
            error: error.message
        });
    }
});

// DELETE USER
app.delete('/users/:id', async (req, res) => {
    try {
        const user = await User.findByIdAndDelete(req.params.id);

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        res.status(200).json({
            message: 'User deleted successfully',
            user
        });

        // Alternatively, return status 204 with no response body:
        // return res.status(204).send();
    } catch (error) {
        res.status(400).json({
            message: 'Unable to delete user',
            error: error.message
        });
    }
});

module.exports = app;
```

## 📌 CRUD API Summary

| Operation | HTTP Method | Route | Mongoose Method |
|---|---|---|---|
| Create user | `POST` | `/users` | `User.create()` |
| Get all users | `GET` | `/users` | `User.find()` |
| Get one user | `GET` | `/users/:id` | `User.findById()` |
| Update user | `PUT` | `/users/:id` | `User.findByIdAndUpdate()` |
| Delete user | `DELETE` | `/users/:id` | `User.findByIdAndDelete()` |

### Understanding Update Options

```javascript
{
    new: true,
    runValidators: true
}
```

- `new: true` → Returns the updated document instead of the original document.
- `runValidators: true` → Runs schema validators on the update.

**Important:** `findByIdAndUpdate()` updates the specified fields; it does not necessarily replace the whole document. For a partial update, use `PATCH` as the HTTP method. If you need true replacement semantics, use an appropriate replacement operation.

**Security note for this learning example:** Do not accept arbitrary user fields or return password hashes in API responses. In a real application, validate and allowlist fields, hash passwords before saving, and remove sensitive fields from responses.

---

# 8. ✅ Validation

## What is Validation?

Validation means checking whether incoming data follows the required rules and format before accepting or processing it.

**Example:**

- `123456778` as an email address → ❌ Invalid format.
- `test@gmail.com` → ✅ Valid email format.

Validation can include:

- Required fields
- Correct data types
- Email format
- Password length and strength
- Allowed values
- String length or numeric limits

**Easy explanation:** Validation checks whether the data is in the correct format and follows the required rules.

---

# 9. 🔍 Verification

## What is Verification?

Verification means confirming that a user owns or controls a particular identity or contact method, or that a claim is genuine.

**Example:**

- A user enters an email address.
- The system sends an OTP or verification link.
- The user enters the OTP or opens the link.
- The system confirms that the user can access that email address.

Verification can be used for:

- Email verification
- Mobile number verification
- OTP verification
- Identity verification

**Easy explanation:** Verification checks whether the user can prove that a particular email address, phone number, or identity belongs to them.

---

# 10. 🔐 Authentication

## What is Authentication?

Authentication is the process of verifying the identity of a user or client making a request.

**Example: Login**

1. The user enters an email and password.
2. The server finds the account.
3. The server compares the submitted password with the stored password hash.
4. If the credentials are valid, the server authenticates the user.
5. The server establishes a session or issues a token.

**Easy explanation:** Authentication answers the question: **"Who are you?"**

---

# 11. 🛡️ Authorization

## What is Authorization?

Authorization determines what an authenticated user is allowed to access or perform in an application.

**Example:**

- **User:** Can view and update their own profile.
- **Admin:** Can manage users and access administrative features.

**Easy explanation:** Authorization answers the question: **"What are you allowed to do?"**

---

# 12. 🔄 Session-Based vs Token-Based Authentication

## 1. Session-Based Authentication

In session-based authentication, when a user logs in, the server creates a session and assigns it a unique session ID.

- The server stores and manages session information, usually in memory or a session store.
- The session ID is commonly stored in the browser in a cookie.
- The browser sends the cookie with subsequent requests.
- The server uses the session ID to look up the session.
- During logout, the server can destroy or invalidate the session.

**Example:** Traditional server-rendered websites.

## 2. Token-Based Authentication

In token-based authentication, when a user logs in, the server issues a token (for example, a JWT) to the client.

- The client receives the token.
- The client sends the token with subsequent requests, commonly through the `Authorization` header.
- The server verifies the token before allowing access.
- A self-contained JWT can allow the server to verify claims without looking up a session on every request.
- Token-based authentication is not automatically stateless in every implementation; the application may still maintain revocation or session state.

**Example:** REST APIs and React + Node.js applications.

## 📊 Session-Based vs Token-Based Authentication

| Feature | Session-Based | Token-Based |
|---|---|---|
| Main storage | Session data is stored server-side | Token is held by the client |
| Identifier | Session ID | Token, such as JWT |
| Request | Browser sends session cookie | Client sends token, often in Authorization header |
| Server lookup | Usually looks up session data | Can verify a self-contained token |
| Logout | Server invalidates/destroys the session | Token may expire; immediate revocation needs an additional strategy |
| Common use | Traditional web applications | APIs and distributed applications |

**Security note:** Authentication credentials and tokens must be protected. Use HTTPS, secure cookie settings where applicable, appropriate token expiration, and safe storage practices. Avoid placing sensitive tokens in insecure browser storage.

---

# 🧠 Quick Revision

| Concept | Main purpose | Remember it as |
|---|---|---|
| Express.js | Build web servers and APIs | Backend framework |
| `req` | Access incoming request information | Client → Server |
| `res` | Send a response | Server → Client |
| HTTP Methods | Define request operations | GET, POST, PUT, PATCH, DELETE |
| Middleware | Process requests during the request-response cycle | Checkpoint |
| Status Codes | Communicate request outcomes | 2xx success, 4xx client error, 5xx server error |
| MongoDB | Store application data | NoSQL database |
| Mongoose | Work with MongoDB using schemas and models | ODM |
| Schema | Define document structure and rules | Structure |
| Model | Perform database operations | Database interface |
| CRUD | Create, Read, Update, Delete | Database operations |
| Validation | Check data rules and format | Is the data valid? |
| Verification | Confirm ownership or authenticity | Can you prove it? |
| Authentication | Verify identity | Who are you? |
| Authorization | Check permissions | What can you do? |
| Session | Maintain server-managed login state | Session ID |
| Token | Carry verifiable claims or credentials | JWT, etc. |

---

# 🎯 Recommended Practice

1. Build a basic Express server with multiple routes.
2. Practice route parameters using `req.params`.
3. Practice reading JSON data using `express.json()`.
4. Connect MongoDB Atlas with Mongoose.
5. Create a User schema and model.
6. Implement all CRUD operations.
7. Test your APIs using Postman or Thunder Client.
8. Add request validation and proper error handling.
9. Learn password hashing with bcrypt or Argon2.
10. Implement authentication and authorization.

> **Learning tip:** First understand the request-response cycle, then practice CRUD APIs, and finally add authentication and authorization. This sequence makes backend development easier to understand.
