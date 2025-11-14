export const formatCurrency = (number) => {
    if (typeof number !== 'number') {
        return '0 VNĐ';
    }
    return number.toLocaleString('vi-VN') + ' VNĐ';
};

export const formatDate = (date) => {
    if (!(date instanceof Date)) {
        return '';
    }
    return date.toLocaleDateString('vi-VN');
};