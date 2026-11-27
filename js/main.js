import { loadTickets, saveTickets } from "./storage.js";
import { renderTickets, getFormData, showErrors, clearErrors } from "./ui.js";
import { addTicket } from "./tickets.js";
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