# frontend/vite.config.js
### What is Vite?
Vite is a tool that prepares our React code for deployment.

Think of it this way:
  - React helps us create the website.
  - Vite converts our React project into production-ready website files.
  - GitHub Actions runs Vite during deployment.
  - The generated website files will go into S3 Bucket 1.
## main.jsx
This file is the starting switch for our React application.

It connects three things:
  - App.jsx – our actual website.
  - App.css – the website design.
  - React – displays the application in the browser.
