# Gusto

## Development

Before you begin, create a new folder to hold your project.

### Dependencies
<table>
    <tr>
        <td>Dependency</td>
        <td>Link</td>
    </tr>
    <tr>
        <td>Git</td>
        <td><a href="https://github.com/git-for-windows/git/releases/tag/v2.53.0.windows.2" target="_blank">v2.53.0.windows.2</a></td>
    </tr>
    <tr>
        <td>Node.js</td>
        <td><a href="https://nodejs.org/en/download" target="_blank">v24.14.0 (LTS)</a></td>
    </tr>
</table>

### Ensure Git & Node.js is installed using this command:
```sh
git --version
# git version 2.53.0.windows.2

node --version
# v24.14.0
```

### Commands to set up connection between Local and Remote Git Repository:
```sh
cd insert/your/path/to/the/folder/here
git init
git remote add origin https://github.com/BT3103AppDev1/final-project-group_20.git
git pull origin main
```

### Register Github account
```sh
git config --global user.email "you@example.com"
git config --global user.name "github username"
```

## Project Setup
```sh
npm install         # Install dependencies
npm run dev         # Start development server
npm run build       # Build for production
```

## Before pushing commits
### Ensure Local Git Repository is in sync with Remote Git Repository
```sh
git branch -M main          # To ensure you're in main branch
git pull origin main        # Pull any recent commits from other developers
```

### Pushing commits
```sh
git add .                                              # To stage recent edits
git commit -m "brief description of commit"            # To commit edits with description
git push origin main                                   # Push to remote git repo
```