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