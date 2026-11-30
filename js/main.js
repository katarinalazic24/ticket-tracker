import { loadTickets, saveTickets } from "./storage.js";
import { renderTickets, getFormData, showErrors, clearErrors, fillForm, setFormMode, confirmDelete } from "./ui.js";
import { addTicket, updatedTicket, deleteTicket} from "./tickets.js";
import { validateTicket } from "./validation.js";

const listContainer = document.getElementById("ticket-list");
const form = document.getElementById("ticket-form");
const confirmDialog = document.getElementById("confirm-dialog");

let tickets = loadTickets();
let editingId = null;

renderTickets(tickets, listContainer);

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
    renderTickets(tickets, listContainer);
    exitEditMode();
});

document.getElementById("cancel-btn").addEventListener("click", exitEditMode);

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
        renderTickets(tickets, listContainer);
        if(editingId === ticket.id){
            exitEditMode();
        }
    }
});