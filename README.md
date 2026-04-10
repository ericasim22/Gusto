# 🍳 Gusto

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
        <td><a href="https://github.com/git-for-windows/git/releases/tag/v2.53.0.windows.2">v2.53.0.windows.2</a></td>
    </tr>
    <tr>
        <td>Node.js</td>
        <td><a href="https://nodejs.org/en/download">v24.14.0 (LTS)</a></td>
    </tr>
    <tr>
        <td>Vue.js 3</td>
        <td><a href="https://vuejs.org/">v3.x</a></td>
    </tr>
    <tr>
        <td>Vite</td>
        <td><a href="https://vitejs.dev/">v5.x</a></td>
    </tr>
    <tr>
        <td>Vue Router</td>
        <td><a href="https://router.vuejs.org/">v4.x</a></td>
    </tr>
    <tr>
        <td>Bootstrap</td>
        <td><a href="https://getbootstrap.com/">v5.3+</a></td>
    </tr>
    <tr>
        <td>Sass (Dart Sass)</td>
        <td><a href="https://sass-lang.com/">v1.x</a></td>
    </tr>
</table>

### Ensure Git & Node.js is installed using this command
```sh
git --version
# git version 2.53.0.windows.2

node --version
# v24.14.0
```

### Commands to set up connection between Local and Remote Git Repository
```sh
cd insert/your/path/to/the/folder/here
git init
git remote add origin https://github.com/BT3103AppDev1/L1_Group_20.git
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

## Before pushing commits (IMPORTANT!)
### Ensure Local Git Repository is in sync with Remote Git Repository
```sh
git branch -m main          # To ensure you're in main branch
git pull origin main        # Pull any recent commits from other developers
```

### Pushing commits
```sh
git add .                                              # To stage recent edits
git commit -m "brief description of commit"            # To commit edits with description
git push origin main                                   # Push to remote git repo
```

## FrontEnd Development

### 🎨 Global Styles & Colors
This project uses Sass (SCSS) with a modular variable system. Branding colors are centralized to ensure consistency across the pantry interface.

1. All brand colours are defined in `src/assets/variables.scss`. \n The primary colour palette consists of `$tan`, `$light-green`, `$green`, `$terracotta`, and `$clay`.

2. Variables have been imported into every component via `vite.config.js`:
```js
scss: {
  additionalData: \`@use "@/assets/variables.scss" as \*;\`
}
```
To use a variable in a component, specify SCSS in the style tag:
```vue
<style lang="scss" scoped>
@use "sass:color";

.my-component {
  background-color: $gusto-brown;
}
</style>
```