import { loadTickets, saveTickets } from "./storage.js";
import { renderTickets, getFormData, showErrors, clearErrors, fillForm, setFormMode } from "./ui.js";
import { addTicket, updatedTicket, deleteTicket } from "./tickets.js";
import { validateTicket } from "./validation.js";

const listContainer = document.getElementById("ticket-list");

let tickets = loadTickets();

renderTickets(tickets, listContainer);

const form = document.getElementById("ticket-form");

form.addEventListener("submit", (event) => {
    event.preventDefault();

    const data = getFormData(form);
    const errors = validateTicket(data);

    if(Object.keys(errors).length > 0){
        showErrors(form, errors);
        return;
    }

    tickets = addTicket(tickets, data);
    saveTickets(tickets);
    renderTickets(tickets, listContainer);
    form.reset();
    clearErrors(form);
})

let editingId = null;

listContainer.addEventListener("click", (event) => {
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
});