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