const KEY = "ticketTracker.tickets";

export function loadTickets(){
    try{    
        const raw = localStorage.getItem(KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
    }catch{
        return[];
    }
}

export function saveTickets(tickets){
    localStorage.setItem(KEY, JSON.stringify(tickets));
}