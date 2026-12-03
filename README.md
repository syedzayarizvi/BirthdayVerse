# 🎂 BirthdayVerse

**A Personalized Birthday Surprise Platform**

BirthdayVerse is an interactive birthday surprise web application where friends can log in using their unique credentials, complete a fun birthday quiz, and unlock a personalized birthday surprise.

The platform includes an admin dashboard to manage friends, birthday details, passwords, and personalized messages.

## ✨ Features

### 👤 Friend Experience
- Friend login with name and password
- Unique birthday link for every friend
- Fun interactive birthday quiz
- Quiz timer and progress tracking
- Personalized birthday messages
- Animated birthday surprise with confetti
- Friend logout functionality

### 🔐 Admin Dashboard
- Secure admin authentication
- Add, edit, and delete friends
- Manage birthdays and personal messages
- Generate and copy unique birthday links
- Reset friend passwords
- Change admin password
- Show/hide password controls
- Navigation between Admin and Friend login pages

### 🛡️ Backend & Security
- Node.js and Express.js backend
- MongoDB Atlas database integration
- Password hashing using bcrypt
- JWT-based authentication
- Protected admin and friend routes
- Helmet security middleware
- Login rate limiting
- Environment variables for sensitive configuration

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Website structure |
| CSS3 | Styling and animations |
| JavaScript | Frontend functionality |
| Node.js | Backend runtime |
| Express.js | REST API |
| MongoDB Atlas | Database |
| Mongoose | Database modeling |
| JWT | Authentication |
| bcrypt | Password hashing |
| Git & GitHub | Version control |
| Render | Deployment |

## 📁 Project Structure

```text
BirthdayVerse/
│
├── index.html
├── style.css
├── script.js
│
├── admin.html
├── admin.js
│
├── dashboard.html
├── dashboard.css
├── dashboard.js
│
├── quiz.html
├── quiz.css
├── quiz.js
│
├── birthday.html
├── README.md
│
├── assets/
│
└── backend/
    ├── server.js
    ├── package.json
    ├── package-lock.json
    │
    ├── middleware/
    │   ├── authMiddleware.js
    │   └── friendAuthMiddleware.js
    │
    ├── models/
    │   ├── Admin.js
    │   └── Friend.js
    │
    └── routes/
        ├── adminRoutes.js
        └── friendRoutes.js
```

## 🌐 Live Demo

**Website:**  
https://birthdayverse-1.onrender.com

**Admin Login:**  
https://birthdayverse-1.onrender.com/admin.html

## 📌 Project Status

**Full-stack development completed with live deployment.**

The project includes frontend functionality, backend APIs, MongoDB integration, authentication, and an admin dashboard.

Further improvements, including mobile responsive design enhancements, are ongoing.

## 👨‍💻 Author

**Syed Shuja Abbas**

B.Tech Computer Science & Engineering

- GitHub: https://github.com/syedzayarizvi
- LinkedIn: https://www.linkedin.com/in/syed-shuja-abbas

---

⭐ If you like this project, consider giving it a star on GitHub!

**Made with ❤️ for making birthdays more special.**