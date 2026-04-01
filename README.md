🧥 Urban Threads

Urban Threads is a modern, web-based e-commerce application for trendy streetwear.
It allows users to browse products, create accounts, and manage a shopping cart using Firebase services.

🚀 Live Demo

👉 https://jayubstore.netlify.app/

📌 Features
🛍️ Browse products dynamically from Firebase Firestore
🔐 User authentication (Sign up, Login, Logout)
🛒 Add and remove items from cart
📦 Cart summary with total price
🖼️ Product images and descriptions
📱 Responsive design for mobile and desktop


🛠️ Built With
HTML5
CSS3 (Flexbox & Grid)
JavaScript (ES Modules)
Firebase
Firestore Database
Firebase Authentication

To run this project locally:

Create a Firebase project
Enable:
Firestore Database
Authentication (Email/Password)
Replace the config in:
js/firebase.js

with your own Firebase config.

▶️ How to Run Locally
Clone the repository:
git clone https://github.com/your-username/urban-threads.git
Open the project folder
Run with Live Server (VS Code extension)


📖 How It Works
Products are stored in Firestore
Users authenticate via Firebase Authentication
Product data is fetched dynamically using JavaScript
Cart data is stored per user or in localStorage
