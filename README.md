# Ticket Tracker

Ticket management web app built with plain HTML, CSS and JavaScript (no framework or libraries). Tickets can be created, viewed, edited, deleted, filtered and searched. Data is stored in localStorage, so it persists after a page refresh.

## Tech stack

- HTML
- CSS
- JavaScript (ES modules)
- localStorage

## How to run

ES modules do not work when a file is opened directly via 'file://', so a local server is needed:

1. In VS Code install the **Live Server** extension and click "Go Live", or
2. Run `npx serve` in the project folder

Then open the address shown in the terminal in your browser.

## Project structure

```
ticket-tracker/
├── index.html
├── css/
|   └── styles.css
├── js/
|   ├── main.js         // entry point: wires everything together on load
|   ├── storage.js      // only reading/saving to localStorage
|   ├── tickets.js      // pure functions: create, update, delete, filter, sort
sort
|   ├── ui.js           // rendering the list, form handling, DOM updates
|   └── validation.js   // form validation rules
├── README.md
└── .gitignore
```
