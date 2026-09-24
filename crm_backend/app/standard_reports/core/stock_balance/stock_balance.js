// Custom Frontend Logic for Stock Balance
export default {
    filters: [],
    onload: function (report) {
        // Logic to run when report loads
    },
    formatter: function (value, row, column, data, default_formatter) {
        // Custom cell formatting logic
        return default_formatter(value, row, column, data);
    }
};
