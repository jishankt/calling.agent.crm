// Custom Frontend Logic for Stock Ledger
export default {
    filters: [],
    onload: function (report) {
        // Logic to run when report loads
    },
    formatter: function (value, row, column, data, default_formatter) {
        // Custom cell formatting logic
        if (column.fieldname === 'actual_qty') {
            if (value > 0) {
                return `<span style="color: green; font-weight: bold;">+${value}</span>`;
            } else if (value < 0) {
                return `<span style="color: red; font-weight: bold;">${value}</span>`;
            }
        }
        return default_formatter(value, row, column, data);
    }
};
