function createElement(tag, className, text){
    const element = document.createElement(tag);
    if(className){
        element.className = className;
    }
    if(text !== undefined){
        element.textContent = text;
    }
    return element;
}

function createBadge(value) {
  return createElement("span", `badge badge--${value}`, value.replaceAll("_", " "));
}

function createActionButton(label, action, ticketTitle, extraClass) {
  const button = createElement("button", `btn ${extraClass}`.trim(), label);
  button.type = "button";
  button.dataset.action = action;
  button.setAttribute("aria-label", `${label} ticket: ${ticketTitle}`);
  return button;
}

function formatDate(isoString){
    const date = new Date(isoString);
    if(Number.isNaN(date.getTime())){
        return "Unknown date";
    }
    return date.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}

export function createTicketCard(ticket){
    const item = document.createElement("li");
    const article = createElement("article", "ticket");
    article.dataset.id = ticket.id;

    const header = createElement("div", "ticket__header");
    const title = createElement("h3", "ticket__title", ticket.title);
    
    const badges = createElement("div", "badges");
    badges.append(createBadge(ticket.status), createBadge(ticket.priority));
    header.append(title, badges);

    const description = createElement("p", "ticket__description", ticket.description);
    const meta = createElement("p", "ticket__meta");
    
    const time = document.createElement("time");
    time.dateTime = ticket.createdAt;
    time.textContent = formatDate(ticket.createdAt);
    meta.append(`Assignee: ${ticket.assignee || "Unassigned"}. Created: `, time);

    const actions = createElement("div", "ticket__actions");
    const commentCount = (ticket.comments || []).length;
    actions.append(createActionButton(`Comments (${commentCount})`, "comments", ticket.title, ""));
    actions.append(createActionButton("Edit", "edit", ticket.title, ""));
    actions.append(createActionButton("Delete", "delete", ticket.title, "btn--danger"));

    article.append(header, description, meta, actions);
    item.append(article);
    return item;
} 

export function renderTickets(tickets, container){
    container.replaceChildren(...tickets.map(createTicketCard));
}

export function getFormData(form){
    const data = new FormData(form);
    return{
        title: data.get("title"),
        description: data.get("description"),
        status: data.get("status"),
        priority: data.get("priority"),
        assignee: data.get("assignee")
    };
}

export function clearErrors(form){
    form.querySelectorAll(".field__error").forEach((element) => {
        element.textContent = "";
    });
    form.querySelectorAll("[aria-invalid]").forEach((element) => {
        element.removeAttribute("aria-invalid");
    });
}

export function showErrors(form, errors){
    clearErrors(form);
    let firstInvalid = null;

    for(const [name, message] of Object.entries(errors)){
        const input = form.elements[name];
        const error = form.querySelector(`#${name}-error`);

        if(error){
            error.textContent = message;
        }
        if(input){
            input.setAttribute("aria-invalid", "true");
            if(!firstInvalid){
                firstInvalid = input;
            }
        }
    }
    if(firstInvalid){
        firstInvalid.focus();
    }
}

export function fillForm(form, ticket){
    form.elements.title.value = ticket.title;
    form.elements.description.value = ticket.description;
    form.elements.status.value = ticket.status;
    form.elements.priority.value = ticket.priority;
    form.elements.assignee.value = ticket.assignee;
}

export function setFormMode(form, mode){
    const isEdit = mode === "edit";
    form.querySelector("#status-field").hidden = !isEdit;
    form.querySelector("#cancel-btn").hidden = !isEdit;
    form.querySelector("#submit-btn").textContent = isEdit ? 'Update ticket' : "Save ticket";
}

export function confirmDelete(dialog, ticketTitle){
    dialog.querySelector("#confirm-text").textContent = `"${ticketTitle}" will be permanently deleted`;
    dialog.returnValue = "cancel";

    return new Promise((resolve) => {
        dialog.addEventListener(
            "close",
            () => resolve(dialog.returnValue === "confirm"),
            {once: true}
        );
        dialog.showModal();
    });
}

export function getFilters(container){
    return {
        search: container.querySelector("#filter-search").value,
        status: container.querySelector("#filter-status").value,
        priority: container.querySelector("#filter-priority").value,
        sort: container.querySelector("#filter-sort").value
    };
}

export function renderCounter(element, shown, total){
    element.textContent = `Showing ${shown} of ${total} tickets.`; 
}

export function applyTheme(theme, button){
    document.documentElement.dataset.theme = theme;
    button.setAttribute("aria-pressed", String(theme === "dark"));
}

export function downloadJSON(filename, data){
    const blob = new Blob([JSON.stringify(data, null, 2)], {type: "application/json"});
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
}

export function showMessage(element, text){
    element.textContent = text;
}

function createCommentItem(comment){
    const item = createElement("li", "comment");
    const meta = createElement("p", "comment__meta");
    const time = document.createElement("time");
    time.dateTime = comment.date;
    time.textContent = formatDate(comment.date);
    meta.append(`${comment.author}, `, time);

    const text = createElement("p", "comment__text", comment.text);
    item.append(meta, text);

    return item;
}

export function renderComments(dialog, ticket){
    dialog.querySelector("#comments-title").textContent = `Comments: ${ticket.title}`;
    const list = dialog.querySelector("#comments-list");
    const comments = ticket.comments || [];

    if(comments.length === 0){
        list.replaceChildren(createElement("li", "comment", "No comments yet."));
        return;
    }
    list.replaceChildren(...comments.map(createCommentItem));
}

export function getCommentData(form){
    const data = new FormData(form);
    return{
        text: data.get("text"),
        author: data.get("author")
    };
}