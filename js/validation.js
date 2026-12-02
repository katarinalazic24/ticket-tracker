const TITLE_MIN = 3;
const TITLE_MAX = 100;
const DESCRIPTION_MAX = 1000;
export const PRIORITIES = ["low", "medium", "high", "critical"];
export const STATUSES = ["open", "in_progress", "resolved", "closed"];
const COMMENT_MAX = 500;

export function validateTicket(data){
    const errors = {};
    const title = (data.title || "").trim();
    const description = data.description || "";

    if(title.length === 0){
        errors.title = "Title is required";
    }else if(title.length < TITLE_MIN){
        errors.title = `Title needs to have at least ${TITLE_MIN} characters.`;
    }else if(title.length > TITLE_MAX){
        errors.title = `Title must be up to ${TITLE_MAX} characters.`;
    }

    if(description.length > DESCRIPTION_MAX){
        errors.description = `Description must be up to ${DESCRIPTION_MAX} characters.`;
    }

    if(!PRIORITIES.includes(data.priority)){
        errors.priority = "Choose a valid priority";
    }

    if(!STATUSES.includes(data.status)){
        errors.status = "Choose a valid status";
    }

    return errors;
}

export function validateComment(data){
    const errors = {};
    const text = (data.text || "").trim();

    if(text.length === 0){
        errors.text = "Comment is required";
    }else if(text.length > COMMENT_MAX){
        errors.text = `Comment must be up to ${COMMENT_MAX} characters.`;
    }
    return errors;
}