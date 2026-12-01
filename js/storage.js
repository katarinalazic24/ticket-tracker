const KEY = "ticketTracker.tickets";
const THEME_KEY = "ticketTracker.theme";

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

export function loadTheme(){
    try{
        const theme = localStorage.getItem(THEME_KEY);
        return theme === "dark" || theme === "light" ? theme : null;
    }catch{
        return null;
    }
}

export function saveTheme(theme){
    try{
        localStorage.setItem(THEME_KEY, theme);
    }catch{
    }
}