import { loadTickets, saveTickets } from "./storage.js";
import { renderTickets } from "./ui.js";

const sampleTickets = [
    {
        id: "t_1",
        title: "Login page returns 500",
        description: "Steps to reproduce: open /login and submit valid credentials.",
        status: "open",
        priority: "critical",
        assignee: "Marko",
        createdAt: "2026-11-26T09:00:00.000Z",
        updatedAt: "2026-11-26T09:00:00.000Z"
    },
    {
        id: "t_2",
        title: "Printer on floor 3 does not print",
        description: "Print jobs stay in the queue and never finish.",
        status: "in_progress",
        priority: "medium",
        assignee: "Ana",
        createdAt: "2026-11-25T09:00:00.000Z",
        updatedAt: "2026-11-25T09:00:00.000Z"
    },
    {
        id: "t_3",
        title: "Request access to shared drive",
        description: "New team member needs read access to the Finance folder.",
        status: "resolved",
        priority: "low",
        assignee: "Nikola",
        createdAt: "2026-11-24T09:00:00.000Z",
        updatedAt: "2026-11-24T09:00:00.000Z"
    },
    {
        id: "t_4",
        title: "Email signature shows wrong phone number",
        description: "Signature template updated by the IT team",
        status: "closed",
        priority: "low",
        assignee: "Jovana",
        createdAt: "2026-11-24T09:00:00.000Z",
        updatedAt: "2026-11-24T09:00:00.000Z"
    },
    {
        id: "t_5",
        title: "VPN disconnects every 10 minutes",
        description: "Happens only when working from home on Wi-Fi.",
        status: "open",
        priority: "high",
        assignee: "",
        createdAt: "2026-11-24T09:00:00.000Z",
        updatedAt: "2026-11-24T09:00:00.000Z"
    },
    {
        id: "t_6",
        title: "Database server is out of disk space",
        description: "Backups are failing and the application slows down during peak hours.",
        status: "in_progress",
        priority: "critical",
        assignee: "Milica",
        createdAt: "2026-11-21T09:00:00.000Z",
        updatedAt: "2026-11-21T09:00:00.000Z"
    },
    {
        id: "t_7",
        title: "Password reset email never arrives",
        description: "Emails were blocked by the spam filter. Sender address added to the allow list.",
        status: "resolved",
        priority: "medium",
        assignee: "Stefan",
        createdAt: "2026-11-18T09:00:00.000Z",
        updatedAt: "2026-11-18T09:00:00.000Z"
    },
    {
        id: "t_8",
        title: "Replace broken monitor in meeting room",
        description: "New monitor delivered and installed. Old one sent for recycling.",
        status: "closed",
        priority: "high",
        assignee: "Ivana",
        createdAt: "2026-11-17T09:00:00.000Z",
        updatedAt: "2026-11-17T09:00:00.000Z"
    },
    {
        id: "t_9",
        title: "Shared calendar does not sync with phone",
        description: "Meeting invites appear on the desktop app but are missing on mobile devices.",
        status: "in_progress",
        priority: "high",
        assignee: "Marija",
        createdAt: "2026-11-12T09:00:00.000Z",
        updatedAt: "2026-11-12T09:00:00.000Z"
    },
];

const listContainer = document.getElementById("ticket-list");

let tickets = loadTickets();
if(tickets.length === 0){
    tickets = sampleTickets;
    saveTickets(tickets);
}

renderTickets(tickets, listContainer);