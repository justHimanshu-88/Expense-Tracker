export function formatDate(isoDate) {

    if (!isoDate) return "";

    const date = new Date(isoDate);

    if (isNaN(date.getTime())) return isoDate;

    return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
    });

};