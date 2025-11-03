# Quiniela Argentina Terminal

This is a web application that simulates a betting terminal for the Argentinian Quiniela lottery. It allows users to place bets, generate and print tickets, and view sales and winnings reports.

## How to View This Project on the Web (Deployment)

This project is built as a modern, static web application and is ready to be deployed on any static hosting platform. No complex build step is required because it uses ES modules and an `importmap` to load dependencies like React directly in the browser.

To make this application viewable on the web, you need to host its files on a web server. Here are the general steps:

### 1. Gather Project Files
Ensure all the project files (`index.html`, `index.tsx`, `App.tsx`, etc.) are in a single folder.

### 2. Choose a Hosting Provider
There are many excellent, free-to-start hosting services for static websites. Some popular choices are:
- [Netlify](https://www.netlify.com/)
- [Vercel](https://vercel.com/)
- [Firebase Hosting](https://firebase.google.com/docs/hosting)
- [GitHub Pages](https://pages.github.com/)

### 3. Deploy the Application
The easiest method is often "drag-and-drop":

1.  **Create an account** with a provider like Netlify.
2.  Go to your dashboard and find the option to deploy a new site.
3.  **Drag the folder** containing all your project files and drop it into the browser window on the provider's website.
4.  The service will automatically upload and deploy your site, providing you with a public URL (e.g., `your-project-name.netlify.app`) once it's done.

### Important Note on API Keys
This application uses the Gemini API, which requires an API key. This key is accessed via `process.env.API_KEY`. When you deploy your application, you will need to configure this **environment variable** in your hosting provider's settings. Look for a section like "Environment Variables" or "Build & Deploy settings" in your project dashboard on Netlify, Vercel, etc., and add `API_KEY` with your actual key as the value.

That's it! Your application will then be live on the web for anyone to see.