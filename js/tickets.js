import { PRIORITIES, STATUSES } from "./validation.js";

function generateId(){
    return `t_${Date.now()}_${Math.random().toString(36).slice(2,6)}`;
}

export function addTicket(tickets, data){
    const ticket = {
        id: generateId(),
        title: data.title.trim(),
        description: (data.description || "").trim(),
        status: "open",
        priority: data.priority,
        assignee: (data.assignee || "").trim(),
        comments: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    return [ticket, ...tickets];
}

export function updatedTicket(tickets, id, changes){
    return tickets.map((ticket) => {
        if(ticket.id !== id){
            return ticket;
        }
        return {
            ...ticket,
            title: changes.title.trim(),
            description: (changes.description || "").trim(),
            status: changes.status,
            priority: changes.priority,
            assignee: (changes.assignee || "").trim(),
            updatedAt: new Date().toISOString()
        };
    });
}

export function deleteTicket(tickets, id){
    return tickets.filter((ticket) => ticket.id !== id);
}

export function filterTickets(tickets, {status, priority, search}){
    const query = (search || "").trim().toLowerCase();

    return tickets.filter((ticket) => {
        const matchesStatus = status === "all" || ticket.status === status;
        const matchesPriority = priority === "all" || ticket.priority === priority;
        const matchesSearch = query === "" || ticket.title.toLowerCase().includes(query) || ticket.description.toLowerCase().includes(query);

        return matchesStatus && matchesPriority && matchesSearch;
    });
}

const PRIORITY_ORDER = {critical: 0, high: 1, medium: 2, low: 3};

export function sortTickets(tickets, sortBy){
    const sorted = [...tickets];
    const byNewest = (a, b) => new Date(b.createdAt) - new Date(a.createdAt);

    if(sortBy === "oldest"){
        sorted.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
    }else if(sortBy === "priority"){
        sorted.sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority] || byNewest(a, b));
    }else{
        sorted.sort(byNewest);
    }
    return sorted;
}

function isValidDate(value){
    return typeof value === "string" && !Number.isNaN(new Date(value).getTime());
}

function normalizeComments(value){
    if(!Array.isArray(value)){
        return [];
    }
    return value.filter((c) => typeof c === "object" && c !== null && typeof c.text === "string" && c.text.trim() !== "").map((c) => ({
        text: c.text.trim().slice(0, 500),
        author: typeof c.author === "string" && c.author.trim() !== "" ? c.author.trim() : "Annonymous",
        date: isValidDate(c.date) ? c.date : new Date().toISOString()
    }));
}

function normalizeImportedTicket(item){
    if(typeof item !== "object" || item === null){
        return null;
    }

    const title = typeof item.title === "string" ? item.title.trim() : "";
    if(title.length < 3 || title.length > 100){
        return null;
    }
    if(!STATUSES.includes(item.status) || !PRIORITIES.includes(item.priority)){
        return null;
    }

    const now = new Date().toISOString();
    const createdAt = isValidDate(item.createdAt) ? item.createdAt : now;

    return {
        id: typeof item.id === "string" && item.id !== "" ? item.id : generateId(),
        title,
        description: typeof item.description === "string" ? item.description.trim().slice(0, 1000) : "",
        status: item.status,
        priority: item.priority,
        assignee: typeof item.assignee === "string" ? item.assignee.trim() : "",
        comments: normalizeComments(item.comments),
        createdAt,
        updatedAt: isValidDate(item.updatedAt) ? item.updatedAt : createdAt
    };
}

export function importTickets(existing, text){
    let parsed;
    try{
        parsed = JSON.parse(text);
    }catch{
        return { error: "The file is not valid JSON."};
    }

    if(!Array.isArray(parsed)){
        return { error: "The file must contain a list of tickets."};
    }
    const knownIds = new Set(existing.map((ticket) => ticket.id));
    const added = [];
    let skipped = 0;
    
    for(const item of parsed){
        const ticket = normalizeImportedTicket(item);
        if(!ticket || knownIds.has(ticket.id)){
            skipped++;
            continue;
        }
        knownIds.add(ticket.id);
        added.push(ticket);
    }

    return{
        tickets: [...added, ...existing],
        added: added.length,
        skipped
    };
}

export function addComment(tickets, ticketId, data){
    const comment = {
        text: data.text.trim(),
        author: (data.author || "").trim() || "Annonymous",
        date: new Date().toISOString()
    };
    return tickets.map((ticket) => {
        if(ticket.id !== ticketId){
            return ticket;
        }
        return {...ticket, comments: [...(ticket.comments || []), comment]};
    });
}