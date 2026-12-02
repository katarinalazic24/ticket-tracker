import { loadTickets, saveTickets, loadTheme, saveTheme } from "./storage.js";
import { renderTickets, getFormData, showErrors, clearErrors, fillForm, setFormMode, confirmDelete, getFilters, renderCounter, applyTheme, downloadJSON, showMessage, renderComments, getCommentData } from "./ui.js";
import { addTicket, updatedTicket, deleteTicket, filterTickets, sortTickets, importTickets, addComment} from "./tickets.js";
import { validateTicket, validateComment } from "./validation.js";

const listContainer = document.getElementById("ticket-list");
const form = document.getElementById("ticket-form");
const confirmDialog = document.getElementById("confirm-dialog");
const filtersContainer = document.getElementById("filters");
const counter = document.getElementById("ticket-counter");
const themeToggle = document.getElementById("theme-toggle");
const exportBtn = document.getElementById("export-btn");
const importBtn = document.getElementById("import-btn");
const importInput = document.getElementById("import-input");
const ioMessage = document.getElementById("io-message");
const commentsDialog = document.getElementById("comments-dialog");
const commentForm = document.getElementById("comment-form");

let tickets = loadTickets();
let editingId = null;
let theme = loadTheme() || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
applyTheme(theme, themeToggle);
let commentingId = null;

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

    if(button.dataset.action === "comments"){
        commentingId = ticket.id;
        commentForm.reset();
        clearErrors(commentForm);
        renderComments(commentsDialog, ticket);
        commentsDialog.showModal();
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
    if(isTyping || confirmDialog.open || commentsDialog.open){
        return;
    }

    event.preventDefault();
    form.elements.title.focus();
});

exportBtn.addEventListener("click", () => {
    const date = new Date().toISOString().slice(0, 10);
    downloadJSON(`tickets-${date}.json`, tickets);
    showMessage(ioMessage, `Exported ${tickets.length} tickets.`);
});

importBtn.addEventListener("click", () => {
    importInput.click();
});

importInput.addEventListener("change", async () => {
    const file = importInput.files[0];
    if(!file){
        return;
    }
    try{
        const text = await file.text();
        const result = importTickets(tickets, text);

        if(result.error){
            showMessage(ioMessage, result.error);
        }else{
            tickets = result.tickets;
            saveTickets(tickets);
            refresh();
            showMessage(ioMessage, `Imported ${result.added} tickets, skipped ${result.skipped}.`);
        }
    }catch{
        showMessage(ioMessage, "The file could not be read.");
    }
    importInput.value = "";
});

commentForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = getCommentData(commentForm);
    const errors = validateComment(data);

    if(Object.keys(errors).length > 0){
        showErrors(commentForm, errors);
        return;
    }

    tickets = addComment(tickets, commentingId, data);
    saveTickets(tickets);
    refresh();
    renderComments(commentsDialog, tickets.find((t) => t.id === commentingId));

    commentForm.reset();
    clearErrors(commentForm);
    commentForm.elements.text.focus();
});

document.getElementById("comments-close").addEventListener("click", () => {
    commentsDialog.close();
});
