import { loadTickets, saveTickets, loadTheme, saveTheme } from "./storage.js";
import { renderTickets, getFormData, showErrors, clearErrors, fillForm, setFormMode, confirmDelete, getFilters, renderCounter, applyTheme } from "./ui.js";
import { addTicket, updatedTicket, deleteTicket, filterTickets, sortTickets} from "./tickets.js";
import { validateTicket } from "./validation.js";

const listContainer = document.getElementById("ticket-list");
const form = document.getElementById("ticket-form");
const confirmDialog = document.getElementById("confirm-dialog");
const filtersContainer = document.getElementById("filters");
const counter = document.getElementById("ticket-counter");
const themeToggle = document.getElementById("theme-toggle");

let tickets = loadTickets();
let editingId = null;
let theme = loadTheme() || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
applyTheme(theme, themeToggle);

themeToggle.addEventListener("click", () => {
    theme = theme === "dark" ? "light" : "dark";
    applyTheme(theme, themeToggle);
    saveTheme(theme);
});

function refresh(){
    const filters = getFilters(filtersContainer);
    const visible = sortTickets(filterTickets(tickets, filters), filters.sort);

    renderTickets(visible, listContainer);
    renderCounter(counter, visible.length, tickets.length);
}

//renderTickets(tickets, listContainer);
refresh();

function exitEditMode(){
    editingId = null;
    form.reset();
    clearErrors(form);
    setFormMode(form, "create");
}

form.addEventListener("submit", (event) => {
    event.preventDefault();

    const data = getFormData(form);
    const errors = validateTicket(data);

    if(Object.keys(errors).length > 0){
        showErrors(form, errors);
        return;
    }

    tickets = editingId ? updatedTicket(tickets, editingId, data) : addTicket(tickets, data);

    saveTickets(tickets);
    //renderTickets(tickets, listContainer);
    refresh();
    exitEditMode();
});

document.getElementById("cancel-btn").addEventListener("click", exitEditMode);

filtersContainer.addEventListener("input", refresh);

listContainer.addEventListener("click", async (event) => {
    const button = event.target.closest("[data-action]");
    const card = event.target.closest("[data-id]");
    if(!button || !card){
        return;
    }

    const ticket = tickets.find((t) => t.id === card.dataset.id);
    if(!ticket){
        return;
    }

    if(button.dataset.action === "edit"){
        editingId = ticket.id;
        clearErrors(form);
        fillForm(form, ticket);
        setFormMode(form, "edit");
        form.elements.title.focus();
    }

    if(button.dataset.action === "delete"){
        const confirmed = await confirmDelete(confirmDialog, ticket.title);
        if(!confirmed){
            return;
        }

        tickets = deleteTicket(tickets, ticket.id);
        saveTickets(tickets);
        //renderTickets(tickets, listContainer);
        refresh();
        if(editingId === ticket.id){
            exitEditMode();
        }
    }
});

document.addEventListener("keydown", (event) => {
    if(event.key.toLowerCase() !== "n"){
        return;
    }

    if(event.ctrlKey || event.metaKey || event.altKey){
        return;
    }

    const target = event.target;
    const isTyping = target.tagName === "INPUT" ||
                    target.tagName === "TEXTAREA" || 
                    target.tagName === "SELECT" || 
                    target.isContentEditable;
    if(isTyping || confirmDialog.open){
        return;
    }

    event.preventDefault();
    form.elements.title.focus();
});