# Gusto

## For Developers

Before you begin, create a new folder to hold your project.

### Ensure Git is installed using this command:
```
git --version
```

### Commands to begin:
```
cd into your new folder
git init
git remote add origin https://github.com/BT3103AppDev1/final-project-group_20.git
git pull origin main
```

### Register Github account
```
git config --global user.email "you@example.com"
git config --global user.name "github username"
```

## Project Setup

```sh
npm install
```

### Compile and Hot-Reload for Development

```sh
npm run dev
```

### Compile and Minify for Production

```sh
npm run build
```

## Before pushing commits
```
git branch -M main      // To ensure you're in main branch
git pull origin main    // Pull any recent commits from other developers
```

### To push commits
```
git add .                                              // To stage recent edits
git commit -m "brief description of commit"      // To commit edits with description
git push origin main                                   // Push to remote git repo
```