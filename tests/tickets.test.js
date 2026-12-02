import { describe, it, expect, afterEach, vi, test } from "vitest";
import { addTicket, updatedTicket, deleteTicket, filterTickets, sortTickets, importTickets, addComment } from "../js/tickets";

//pomocna f-ja za kreiranje tiketa
function makeTicket(overrides = {}){
    return{
        id: "t_1",
        title: "Login page returns 500",
        description: "Steps to reproduce: open/login",
        status: "open",
        priority: "high",
        assignee: "Marko",
        comments: [],
        createdAt: "2026-11-01T10:00:00.000Z",
        updatedAt: "2026-11-01T10:00:00.000Z",
        ...overrides
    };
}

describe("addTicket", () => {
    const data = {title: "  Printer broken  ", description: "", priority: "high", assignee: ""};

    it("puts the new ticket first", () => {
        const existing = [makeTicket()];
        const result = addTicket(existing, data);

        expect(result).toHaveLength(2);
        expect(result[0].title).toBe("Printer broken");
        expect(result[1].id).toBe("t_1");
    });

    it("starts with status open and no comments", () => {
        const result = addTicket([], data);

        expect(result[0].status).toBe("open");
        expect(result[0].comments).toEqual([]);
    });

    it("removes extra spaces from the title", () => {
        const result = addTicket([], data);
        
        expect(result[0].title).toBe("Printer broken");
    });

    it("does not change the original array", () => {
        const existing = [makeTicket()];
        addTicket(existing, data);
        
        expect(existing).toHaveLength(1);
    });
});

describe("updatedTicket", () => {
    const changes = {title: "   New title  ", description: "", status: "resolved", priority: "low", assignee: "Ana"};

    afterEach(() => {
        vi.useRealTimers();
    });

    it("changes the fields of the right ticket", () => {
        const result = updatedTicket([makeTicket()], "t_1", changes);

        expect(result[0].title).toBe("New title");
        expect(result[0].status).toBe("resolved");
        expect(result[0].priority).toBe("low");
        expect(result[0].assignee).toBe("Ana");
    });

    it("keeps id and createdAt, but changes updatedAt", () => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date("2026-12-01T12:00:00.000Z"));
        const result = updatedTicket([makeTicket()], "t_1", changes);

        expect(result[0].id).toBe("t_1");
        expect(result[0].createdAt).toBe("2026-11-01T10:00:00.000Z");
        expect(result[0].updatedAt).toBe("2026-12-01T12:00:00.000Z");
    });

    it("does not change the original ticket", () => {
        const original = makeTicket();
        updatedTicket([original], "t_1", changes);

        expect(original.title).toBe("Login page returns 500");
    });
})

describe("deleteTicket", () => {
    it("removes the ticket with that id", () => {
        const tickets = [makeTicket({id: "t_1"}), makeTicket({id: "t_2"})];
        const result = deleteTicket(tickets, "t_1");

        expect(result).toHaveLength(1);
        expect(result[0].id).toBe("t_2");
    });

    it("returns the same ticket when the id does not exist", () => {
        const tickets = [makeTicket()];
        const result = deleteTicket(tickets, "nonexistent");

        expect(result).toHaveLength(1);
    });

    it("does not change the original array", () => {
       const tickets = [makeTicket()];
       deleteTicket(tickets, "t_1");

       expect(tickets).toHaveLength(1);
    });
});

describe("filterTickets", () => {

    const tickets = [
        makeTicket({id: "t_1", title: "Login bug", description: "Cannot sign in", status: "open", priority: "high"}),
        makeTicket({id: "t_2", title: "Printer broken", description: "Queue is stuck", status: "in_progress", priority: "low"}),
        makeTicket({id: "t_3", title: "Login page slow", description: "Takes 10 seconds", status: "resolved", priority: "high"}),
    ];

    const all = {status: "all", priority: "all", search: ""};
    const ids = (list) => list.map((t) => t.id);

    it("returns everything when no filter is active", () => {
        const result = filterTickets(tickets, all);
        expect(result).toHaveLength(3);
    });

    it("filters by status", () => {
        const result = filterTickets(tickets, {...all, status: "open"});
        expect(ids(result)).toEqual(["t_1"]);
    });

    it("filters by priority", () => {
        const result = filterTickets(tickets, {...all, priority: "high"});
        expect(ids(result)).toEqual(["t_1", "t_3"]);
    });

    it("searching the title, ignoring upper and lower case", () => {
        const result = filterTickets(tickets, {...all, search: "LOGIN"});
        expect(ids(result)).toEqual(["t_1", "t_3"]);
    });

    it("searches the description too", () => {
        const result = filterTickets(tickets, {...all, search: "stuck"});
        expect(ids(result)).toEqual(["t_2"]);
    });

    it("combines status, priority and search", () => {
        const result = filterTickets(tickets, {status: "open", priority: "high", search: "login"});
        expect(ids(result)).toEqual(["t_1"]);
    });

    it("returns an empty array when nothing matches", () => {
        const result = filterTickets(tickets, {...all, search: "zzz"});
        expect(result).toEqual([]);
    });
});

describe("sortTickets", () => {

    const a = makeTicket({id: "a", priority: "low", createdAt: "2026-11-01T10:00:00.000Z"});
    const b = makeTicket({id: "b", priority: "critical", createdAt: "2026-11-02T10:00:00.000Z"});
    const c = makeTicket({id: "c", priority: "medium", createdAt: "2026-11-03T10:00:00.000Z"});

    const ids = (list) => list.map((t) => t.id); 

    it("sorts newest first", () => {
        const result = sortTickets([a, b, c], "newest");
        expect(ids(result)).toEqual(["c", "b", "a"]);
    });
    it("sorts oldest first", () => {
        const result = sortTickets([a, b, c], "oldest");
        expect(ids(result)).toEqual(["a", "b", "c"]);
    });
    it("puts critical first when sorting by priority", () => {
        const result = sortTickets([a, b, c], "priority");
        expect(ids(result)).toEqual(["b", "c", "a"]);
    });
    it("puts the newer ticket first when priorities are equal", () => {
        const older = makeTicket({id: "older", priority: "high", createdAt: "2026-11-01T10:00:00.000Z"});
        const younger = makeTicket({id: "younger", priority: "high", createdAt: "2026-11-05T10:00:00.000Z"});
        const result = sortTickets([older, younger], "priority");
        expect(ids(result)).toEqual(["younger", "older"]);
    });
    it("does not change the original array", () => {
        const originalArray = [a, b, c];
        sortTickets(originalArray, "priority");
        expect(ids(originalArray)).toEqual(["a", "b", "c"]);
    });
});

describe("importTickets", () => {
    
    const validItem = {id: "t_new", title: "Imported ticket", status: "open", priority: "low"};

    it("returns an error for text that is not JSON", () => {
        const result = importTickets([], "abc");
        expect(result.error).toBeDefined();
    });
    it("returns an error when the JSON is not a list", () => {
        const result = importTickets([], JSON.stringify({a: 1}));
        expect(result.error).toBeDefined();
    });
    it("adds valid tickets in front of the existing ones", () => {
        const result = importTickets([makeTicket()], JSON.stringify([validItem]));
        expect(result.added).toBe(1);
        expect(result.skipped).toBe(0);
        expect(result.tickets.map((t) => t.id)).toEqual(["t_new", "t_1"]);
    });
    it("fills in missing optional fields", () => {
        const result = importTickets([], JSON.stringify([validItem]));
        const ticket = result.tickets[0];
        expect(ticket.description).toBe("");
        expect(ticket.assignee).toBe("");
        expect(ticket.comments).toEqual([]);
    });
    it("skips tickets whose ids already exist", () => {
        const result = importTickets([makeTicket()], JSON.stringify([makeTicket()]));
        expect(result.added).toBe(0);
        expect(result.skipped).toBe(1);
        expect(result.tickets).toHaveLength(1);
    });
    it("skips invalid tickets", () => {
        const items = [
            {...validItem, id: "x1", title: "ab"},
            {...validItem, id: "x2", status: "unknown"},
            {...validItem, id: "x3", priority: "urgent"},
            "not an object",
            validItem
        ];
        const result = importTickets([], JSON.stringify(items));
        expect(result.added).toBe(1);
        expect(result.skipped).toBe(4);
    });
    it("keeps valid comments and drops invalid ones", () => {
        const item = {
            ...validItem,
            comments: [
                {text: "Good comment", author: "Ana", date: "2026-11-02T10:00:00.000Z"},
                {text: "    "},
                {author: "No text"}
            ]
        };
        const result = importTickets([], JSON.stringify([item]));
        expect(result.tickets[0].comments).toHaveLength(1);
        expect(result.tickets[0].comments[0].text).toBe("Good comment");
    });
});

describe("addComment", () => {
    it("adds the comment to the right ticket only", () => {
        const tickets = [
            makeTicket({id: "t_1"}),
            makeTicket({id: "t_2"})
        ];
        const result = addComment(tickets, "t_1", {text: "   Fixed   ", author: "Ana"});

        expect(result[0].comments).toHaveLength(1);
        expect(result[0].comments[0].text).toBe("Fixed");
        expect(result[0].comments[0].author).toBe("Ana");
        expect(result[1].comments).toHaveLength(0);
    });
    it("works for old tickets that have no comments field", () => {
        const oldTicket = makeTicket();
        delete oldTicket.comments;
        const result = addComment([oldTicket], "t_1", {text: "Hello", author: "Ana"});

        expect(result[0].comments).toHaveLength(1);
    });
    it("does not change the original ticket", () => {
        const ticket = makeTicket();
        addComment([ticket], "t_1", {text: "Hello", author: "Ana"});
        expect(ticket.comments).toHaveLength(0);
    });
    it("uses anonymous when no author is given", () => {
        const result = addComment([makeTicket()], "t_1", {text: "Hello", author: ""});
        expect(result[0].comments[0].author).toBe("Anonymous");
    });
});