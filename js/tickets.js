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